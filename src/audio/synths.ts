/* ============================================================
   INSECTRA — 四物种合成器工厂（方案 §6 / §7.1 / §14）
   每个声音亚型 = 完整效果链预设，参数全部封装在此文件内，
   不对外暴露（§14.4）。
   SSR/构建安全：模块顶层不实例化任何 Tone 对象，
   全部在 boot() 之后经 createSpeciesVoice() 惰性创建。
   ============================================================ */

import * as Tone from "tone";
import type { Species } from "@/engine/types";
import { SOUND_VARIANTS } from "@/engine/types";
import { computeMixerGain } from "@/audio/mixerMath";

// ---------- 对外接口 ----------

/** 双模式音色："8bit"（chip/街机，默认）| "real"（真实乐器质感，纯 Tone.js 合成，无采样） */
export type SoundMode = "8bit" | "real";

export interface SpeciesVoice {
  readonly creatureId: string;
  readonly species: Species;
  readonly soundVariant: string;
  readonly soundMode: SoundMode;
  /** 在 transport 精确时间触发一个音乐事件（velocity→音量，durationBeats→时值） */
  trigger(notes: number[], durationBeats: number, velocity: number, time: number): void;
  /** mixer 音量（dB，§20），短 Ramp 平滑生效 */
  setVolumeDb(db: number): void;
  /** mixer 静音 / solo 静音（§20），淡出防爆音 */
  setMuted(muted: boolean): void;
  /** 编曲增益（§21，来自引擎快照 CreatureView.arrangementGain，缺失时 1） */
  setArrangementGain?(gain: number): void;
  /** 安全增益（§21，按 activeVoiceCount 的全局软压，≤1） */
  setSafetyGain?(gain: number): void;
  dispose(): void;
}

// ---------- 内部工具 ----------

const beatsToSeconds = (beats: number): number =>
  Tone.Time({ "4n": Math.max(beats, 0.05) }).toSeconds();

const midiToFreq = (midi: number): number => Tone.Frequency(midi, "midi").toFrequency();

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

type Node = Tone.ToneAudioNode;

// ---------- 主输出总线（§20：Master Limiter 峰值保护，防多声部削波）----------
// 惰性创建（模块顶层不实例化 Tone 对象，boot() 后首只 voice 创建时生效）。
let masterLimiter: Tone.Limiter | null = null;
function getMasterOut(): Node {
  if (!masterLimiter) {
    masterLimiter = new Tone.Limiter(-1).toDestination();
  }
  return masterLimiter;
}

/** 收集链上所有节点，dispose 时统一释放。
    destination 缺省接全局 Master Limiter；Tone.Offline 离线渲染时
    传入离线上下文的 Limiter，避免跨 AudioContext 连接。 */
class VoiceBus {
  readonly out: Tone.Volume;
  private readonly nodes: Node[] = [];
  constructor(destination?: Node) {
    this.out = new Tone.Volume(0).connect(destination ?? getMasterOut());
    this.nodes.push(this.out);
  }
  track<T extends Node>(node: T): T {
    this.nodes.push(node);
    return node;
  }
  dispose(): void {
    for (const n of this.nodes) n.dispose();
  }
}

// ---------- 每虫 mixer 末级（§20/§21：独立 Gain，三层增益在此生效）----------
// §21 CreatureGainState = userGain × arrangementGain × safetyGain × (muted ? 0 : 1)
//   userGain        = 10^(volumeDb/20)   用户 mixer（store 本地真源）
//   arrangementGain = 编曲增益（引擎快照，bed/lead/solo/fill/background/resting）
//   safetyGain      = activeVoiceCount 全局软压（Limiter 之前的音乐性安全）

interface MixerStage {
  readonly node: Tone.Gain;
  setVolumeDb(db: number): void;
  setMuted(muted: boolean): void;
  setArrangementGain(gain: number): void;
  setSafetyGain(gain: number): void;
}

/** 增益切换的短 Ramp（秒），避免爆音 */
const MIXER_RAMP_SEC = 0.05;

function createMixerStage(bus: VoiceBus): MixerStage {
  const node = bus.track(new Tone.Gain(1));
  let volumeDb = 0;
  let muted = false;
  let arrangementGain = 1;
  let safetyGain = 1;
  const apply = (): void => {
    const gain = computeMixerGain({
      volumeDb,
      muted,
      arrangementGain,
      safetyGain,
    });
    node.gain.rampTo(gain, MIXER_RAMP_SEC);
  };
  return {
    node,
    setVolumeDb(db) {
      volumeDb = Math.max(-60, Math.min(12, db));
      apply();
    },
    setMuted(m) {
      muted = m;
      apply();
    },
    setArrangementGain(g) {
      arrangementGain = Math.max(0, Math.min(2, g));
      apply();
    },
    setSafetyGain(g) {
      safetyGain = Math.max(0, Math.min(1, g));
      apply();
    },
  };
}

// ============================================================
// DRUM — Broken Drum Bug（§6.1）
// MembraneSynth(kick) + NoiseSynth(snare/hat) + MetalSynth(tick)
// Bitcrush / 降采样感 / 短房间混响；MIDI 音高路由：
// 36=kick, 38=snare, 42=closed hat, 46=open hat, 其他=tick/perc
// ============================================================

interface DrumVariantParams {
  crushBits: number;
  distortion: number;
  roomSize: number;
  reverbWet: number;
  filterFreq: number;
  kickPitchDecay: number;
  kickOctaves: number;
  hatDecay: number;
  openHatDecay: number;
  snareDecay: number;
  tickResonance: number;
  tickHarmonicity: number;
  outputDb: number;
}

const DRUM_VARIANTS: Record<string, DrumVariantParams> = {
  // 重度 bitcrush 的标准碎鼓组
  "Crushed Kit": {
    crushBits: 4, distortion: 0.35, roomSize: 0.25, reverbWet: 0.18,
    filterFreq: 9000, kickPitchDecay: 0.06, kickOctaves: 7,
    hatDecay: 0.05, openHatDecay: 0.3, snareDecay: 0.16,
    tickResonance: 2400, tickHarmonicity: 5.1, outputDb: -4,
  },
  // 8-bit 底鼓主导，更狠的降采样
  "Pixel Kick": {
    crushBits: 3, distortion: 0.2, roomSize: 0.15, reverbWet: 0.1,
    filterFreq: 7000, kickPitchDecay: 0.09, kickOctaves: 9,
    hatDecay: 0.04, openHatDecay: 0.22, snareDecay: 0.12,
    tickResonance: 1800, tickHarmonicity: 3.4, outputDb: -3,
  },
  // 松软尘土感 break：低滤波 + 大一点的房间 + 长军鼓
  "Dusty Break": {
    crushBits: 6, distortion: 0.15, roomSize: 0.45, reverbWet: 0.3,
    filterFreq: 4200, kickPitchDecay: 0.12, kickOctaves: 6,
    hatDecay: 0.07, openHatDecay: 0.4, snareDecay: 0.24,
    tickResonance: 1600, tickHarmonicity: 2.8, outputDb: -5,
  },
  // 金属 tick 打击主导，高通亮感
  "Metallic Tick": {
    crushBits: 5, distortion: 0.4, roomSize: 0.2, reverbWet: 0.22,
    filterFreq: 11000, kickPitchDecay: 0.04, kickOctaves: 6,
    hatDecay: 0.03, openHatDecay: 0.18, snareDecay: 0.12,
    tickResonance: 3600, tickHarmonicity: 8.2, outputDb: -6,
  },
};

function createDrumVoice(creatureId: string, variant: string, out?: Node): SpeciesVoice {
  const p = DRUM_VARIANTS[variant] ?? DRUM_VARIANTS[SOUND_VARIANTS.drum[0]];
  const bus = new VoiceBus(out);
  bus.out.volume.value = p.outputDb;

  const input = bus.track(new Tone.Gain(1));
  const crusher = bus.track(new Tone.BitCrusher(p.crushBits));
  const filter = bus.track(new Tone.Filter(p.filterFreq, "lowpass"));
  const dist = bus.track(new Tone.Distortion(p.distortion));
  const verb = bus.track(new Tone.Freeverb(p.roomSize, 2600));
  verb.wet.value = p.reverbWet;
  const mixer = createMixerStage(bus);
  input.chain(crusher, dist, filter, verb, mixer.node, bus.out);

  const kick = bus.track(
    new Tone.MembraneSynth({
      pitchDecay: p.kickPitchDecay,
      octaves: p.kickOctaves,
      envelope: { attack: 0.001, decay: 0.4, sustain: 0.01, release: 0.4 },
    })
  ).connect(input);

  const snare = bus.track(
    new Tone.NoiseSynth({
      noise: { type: "white" },
      envelope: { attack: 0.001, decay: p.snareDecay, sustain: 0 },
    })
  ).connect(input);

  const hat = bus.track(
    new Tone.NoiseSynth({
      noise: { type: "pink" },
      envelope: { attack: 0.001, decay: p.hatDecay, sustain: 0 },
    })
  );
  const hatFilter = bus.track(new Tone.Filter(7500, "highpass"));
  hat.chain(hatFilter, input);

  const tick = bus.track(
    new Tone.MetalSynth({
      envelope: { attack: 0.001, decay: 0.09, release: 0.05 },
      harmonicity: p.tickHarmonicity,
      modulationIndex: 18,
      resonance: p.tickResonance,
      octaves: 1.2,
    })
  ).connect(input);

  return {
    creatureId,
    species: "drum",
    soundVariant: variant,
    soundMode: "8bit",
    setVolumeDb: mixer.setVolumeDb,
    setMuted: mixer.setMuted,
    setArrangementGain: mixer.setArrangementGain,
    setSafetyGain: mixer.setSafetyGain,
    trigger(notes, durationBeats, velocity, time) {
      const vel = clamp01(velocity);
      const dur = beatsToSeconds(durationBeats);
      for (const n of notes) {
        if (n === 36) {
          kick.triggerAttackRelease("C1", Math.max(dur, 0.1), time, vel);
        } else if (n === 38) {
          snare.triggerAttackRelease(Math.max(dur, p.snareDecay), time, vel);
        } else if (n === 42) {
          hat.triggerAttackRelease(p.hatDecay, time, vel * 0.8);
        } else if (n === 46) {
          hat.triggerAttackRelease(p.openHatDecay, time, vel * 0.9);
        } else {
          // 其他音高 → 金属 tick / 打击装饰
          tick.triggerAttackRelease(
            midiToFreq(Math.max(n, 67)),
            Math.min(Math.max(dur, 0.05), 0.3),
            time,
            vel * 0.85
          );
        }
      }
    },
    dispose() {
      bus.dispose();
    },
  };
}

// ============================================================
// BASS — Acid Bass Bug（§6.2）
// MonoSynth 方波/锯齿 + 共振滤波 + 短包络 + 轻失真 + 酸性滑音
// ============================================================

interface BassVariantParams {
  waveform: "square" | "sawtooth" | "triangle";
  filterFreq: number;
  filterQ: number;
  filterEnvOctaves: number;
  distortion: number;
  portamento: number; // 酸性滑音秒数
  attack: number;
  decay: number;
  sustain: number;
  release: number;
  crushBits: number; // 0 = 不启用
  outputDb: number;
}

const BASS_VARIANTS: Record<string, BassVariantParams> = {
  // 经典酸性：锯齿 + 高共振 + 滑音 + 失真
  "Acid Pulse": {
    waveform: "sawtooth", filterFreq: 320, filterQ: 9, filterEnvOctaves: 3.5,
    distortion: 0.45, portamento: 0.08,
    attack: 0.004, decay: 0.22, sustain: 0.35, release: 0.12,
    crushBits: 0, outputDb: -6,
  },
  // 方波爬行：中共振、稳重
  "Square Crawl": {
    waveform: "square", filterFreq: 420, filterQ: 4, filterEnvOctaves: 2,
    distortion: 0.18, portamento: 0.04,
    attack: 0.006, decay: 0.28, sustain: 0.5, release: 0.15,
    crushBits: 0, outputDb: -7,
  },
  // bitcrush 数字贝斯
  "Bit Bass": {
    waveform: "square", filterFreq: 500, filterQ: 2, filterEnvOctaves: 1.5,
    distortion: 0.3, portamento: 0.02,
    attack: 0.003, decay: 0.18, sustain: 0.4, release: 0.1,
    crushBits: 5, outputDb: -7,
  },
  // 柔和三角波 mono（Bebop walking 友好）
  "Soft Mono": {
    waveform: "triangle", filterFreq: 600, filterQ: 1.5, filterEnvOctaves: 1,
    distortion: 0.05, portamento: 0.05,
    attack: 0.01, decay: 0.35, sustain: 0.65, release: 0.25,
    crushBits: 0, outputDb: -6,
  },
};

function createBassVoice(creatureId: string, variant: string, out?: Node): SpeciesVoice {
  const p = BASS_VARIANTS[variant] ?? BASS_VARIANTS[SOUND_VARIANTS.bass[0]];
  const bus = new VoiceBus(out);
  bus.out.volume.value = p.outputDb;

  const synth = bus.track(
    new Tone.MonoSynth({
      oscillator: { type: p.waveform },
      filter: { Q: p.filterQ, type: "lowpass", rolloff: -24 },
      envelope: {
        attack: p.attack,
        decay: p.decay,
        sustain: p.sustain,
        release: p.release,
      },
      filterEnvelope: {
        attack: 0.005,
        decay: 0.15,
        sustain: 0.3,
        release: 0.1,
        baseFrequency: p.filterFreq,
        octaves: p.filterEnvOctaves,
      },
      portamento: p.portamento,
    })
  );

  const filter = bus.track(new Tone.Filter(p.filterFreq * 4, "lowpass"));
  const dist = bus.track(new Tone.Distortion(p.distortion));
  const mixer = createMixerStage(bus);
  if (p.crushBits > 0) {
    const crusher = bus.track(new Tone.BitCrusher(p.crushBits));
    synth.chain(crusher, dist, filter, mixer.node, bus.out);
  } else {
    synth.chain(dist, filter, mixer.node, bus.out);
  }

  return {
    creatureId,
    species: "bass",
    soundVariant: variant,
    soundMode: "8bit",
    setVolumeDb: mixer.setVolumeDb,
    setMuted: mixer.setMuted,
    setArrangementGain: mixer.setArrangementGain,
    setSafetyGain: mixer.setSafetyGain,
    trigger(notes, durationBeats, velocity, time) {
      const dur = beatsToSeconds(durationBeats);
      const vel = clamp01(velocity);
      // MonoSynth：贝斯单音，取最低音
      const note = Math.min(...notes);
      synth.triggerAttackRelease(midiToFreq(note), dur, time, vel);
    },
    dispose() {
      bus.dispose();
    },
  };
}

// ============================================================
// CHORD — Lo-fi Chord Bug（§6.3）
// PolySynth 低保真滤波 + Chorus + 短延迟 + 轻 pitch wobble
// ============================================================

interface ChordVariantParams {
  voice: "synth" | "fm";
  oscType: "triangle" | "sine" | "square" | "sawtooth";
  harmonicity: number; // fm 用
  attack: number;
  decay: number;
  sustain: number;
  release: number;
  filterFreq: number;
  chorusDepth: number;
  chorusFreq: number;
  delayTime: string;
  delayFeedback: number;
  delayWet: number;
  wobbleDepth: number; // pitch wobble（Vibrato）
  wobbleFreq: number;
  reverbWet: number;
  crushBits: number; // 0 = 不启用
  outputDb: number;
}

const CHORD_VARIANTS: Record<string, ChordVariantParams> = {
  // 尘土电钢：三角波 + chorus + 短延迟 + 轻 wobble
  "Dust Keys": {
    voice: "synth", oscType: "triangle", harmonicity: 1,
    attack: 0.01, decay: 0.4, sustain: 0.5, release: 0.8,
    filterFreq: 2400, chorusDepth: 0.35, chorusFreq: 1.2,
    delayTime: "8n", delayFeedback: 0.25, delayWet: 0.18,
    wobbleDepth: 0.08, wobbleFreq: 4.5, reverbWet: 0.2,
    crushBits: 6, outputDb: -10,
  },
  // 像素吉他：方波短拨弦 + 轻 crush
  "Pixel Guitar": {
    voice: "synth", oscType: "square", harmonicity: 1,
    attack: 0.004, decay: 0.25, sustain: 0.15, release: 0.3,
    filterFreq: 3200, chorusDepth: 0.15, chorusFreq: 2,
    delayTime: "16n", delayFeedback: 0.2, delayWet: 0.12,
    wobbleDepth: 0.03, wobbleFreq: 5, reverbWet: 0.12,
    crushBits: 5, outputDb: -11,
  },
  // 磁带 pad：慢起音 + 重 wobble + 大混响
  "Tape Pad": {
    voice: "synth", oscType: "sawtooth", harmonicity: 1,
    attack: 0.4, decay: 0.8, sustain: 0.7, release: 1.6,
    filterFreq: 1600, chorusDepth: 0.5, chorusFreq: 0.6,
    delayTime: "4n", delayFeedback: 0.35, delayWet: 0.25,
    wobbleDepth: 0.25, wobbleFreq: 3.2, reverbWet: 0.4,
    crushBits: 0, outputDb: -12,
  },
  // 空洞和弦：FM sine 系 + 高通体感
  "Hollow Chord": {
    voice: "fm", oscType: "sine", harmonicity: 2.01,
    attack: 0.02, decay: 0.6, sustain: 0.4, release: 1.0,
    filterFreq: 2000, chorusDepth: 0.3, chorusFreq: 0.9,
    delayTime: "8n.", delayFeedback: 0.3, delayWet: 0.2,
    wobbleDepth: 0.06, wobbleFreq: 4, reverbWet: 0.3,
    crushBits: 0, outputDb: -11,
  },
};

function createChordVoice(creatureId: string, variant: string, out?: Node): SpeciesVoice {
  const p = CHORD_VARIANTS[variant] ?? CHORD_VARIANTS[SOUND_VARIANTS.chord[0]];
  const bus = new VoiceBus(out);
  bus.out.volume.value = p.outputDb;

  const envelope = { attack: p.attack, decay: p.decay, sustain: p.sustain, release: p.release };
  const poly =
    p.voice === "fm"
      ? bus.track(
          new Tone.PolySynth(Tone.FMSynth, {
            harmonicity: p.harmonicity,
            modulationIndex: 8,
            envelope,
            modulationEnvelope: { attack: 0.02, decay: 0.3, sustain: 0.4, release: 0.6 },
          })
        )
      : bus.track(
          new Tone.PolySynth(Tone.Synth, {
            oscillator: { type: p.oscType },
            envelope,
          })
        );
  poly.maxPolyphony = 12;

  const filter = bus.track(new Tone.Filter(p.filterFreq, "lowpass"));
  const chorus = bus.track(new Tone.Chorus(p.chorusFreq, 6, p.chorusDepth)).start();
  const delay = bus.track(new Tone.FeedbackDelay(p.delayTime, p.delayFeedback));
  delay.wet.value = p.delayWet;
  const vibrato = bus.track(new Tone.Vibrato(p.wobbleFreq, p.wobbleDepth));
  const verb = bus.track(new Tone.Freeverb(0.5, 2200));
  verb.wet.value = p.reverbWet;
  const mixer = createMixerStage(bus);

  if (p.crushBits > 0) {
    const crusher = bus.track(new Tone.BitCrusher(p.crushBits));
    poly.chain(crusher, filter, vibrato, chorus, delay, verb, mixer.node, bus.out);
  } else {
    poly.chain(filter, vibrato, chorus, delay, verb, mixer.node, bus.out);
  }

  return {
    creatureId,
    species: "chord",
    soundVariant: variant,
    soundMode: "8bit",
    setVolumeDb: mixer.setVolumeDb,
    setMuted: mixer.setMuted,
    setArrangementGain: mixer.setArrangementGain,
    setSafetyGain: mixer.setSafetyGain,
    trigger(notes, durationBeats, velocity, time) {
      const freqs = notes.slice(0, 6).map(midiToFreq);
      if (freqs.length === 0) return;
      poly.triggerAttackRelease(freqs, beatsToSeconds(durationBeats), time, clamp01(velocity));
    },
    dispose() {
      bus.dispose();
    },
  };
}

// ============================================================
// LEAD — FM Lead Bug（§6.4）
// FMSynth 为主，滑音，短延迟
// ============================================================

interface LeadVariantParams {
  harmonicity: number;
  modulationIndex: number;
  modDecay: number;
  portamento: number;
  attack: number;
  decay: number;
  sustain: number;
  release: number;
  delayTime: string;
  delayFeedback: number;
  delayWet: number;
  crushBits: number; // 0 = 不启用
  wobbleDepth: number;
  outputDb: number;
}

const LEAD_VARIANTS: Record<string, LeadVariantParams> = {
  // 玻璃质感 FM：高 harmonicity，清脆
  "Glass FM": {
    harmonicity: 3.01, modulationIndex: 12, modDecay: 0.35,
    portamento: 0.03,
    attack: 0.005, decay: 0.3, sustain: 0.3, release: 0.4,
    delayTime: "8n", delayFeedback: 0.3, delayWet: 0.22,
    crushBits: 0, wobbleDepth: 0.05, outputDb: -9,
  },
  // 街机 lead：方波感 FM + 轻 crush，干脆
  "Arcade Lead": {
    harmonicity: 1.0, modulationIndex: 6, modDecay: 0.15,
    portamento: 0.02,
    attack: 0.003, decay: 0.18, sustain: 0.35, release: 0.2,
    delayTime: "16n", delayFeedback: 0.2, delayWet: 0.15,
    crushBits: 5, wobbleDepth: 0.02, outputDb: -10,
  },
  // 破铃：长释放 + wobble，走音边缘的铃
  "Broken Bell": {
    harmonicity: 5.07, modulationIndex: 16, modDecay: 0.8,
    portamento: 0.05,
    attack: 0.008, decay: 0.6, sustain: 0.15, release: 0.9,
    delayTime: "8n.", delayFeedback: 0.35, delayWet: 0.28,
    crushBits: 0, wobbleDepth: 0.15, outputDb: -10,
  },
  // 细激光：高 harmonicity + 长滑音 + 紧延迟
  "Thin Laser": {
    harmonicity: 7.02, modulationIndex: 9, modDecay: 0.1,
    portamento: 0.12,
    attack: 0.002, decay: 0.12, sustain: 0.25, release: 0.15,
    delayTime: "32n", delayFeedback: 0.3, delayWet: 0.2,
    crushBits: 0, wobbleDepth: 0.08, outputDb: -11,
  },
};

function createLeadVoice(creatureId: string, variant: string, out?: Node): SpeciesVoice {
  const p = LEAD_VARIANTS[variant] ?? LEAD_VARIANTS[SOUND_VARIANTS.lead[0]];
  const bus = new VoiceBus(out);
  bus.out.volume.value = p.outputDb;

  const synth = bus.track(
    new Tone.FMSynth({
      harmonicity: p.harmonicity,
      modulationIndex: p.modulationIndex,
      oscillator: { type: "sine" },
      modulation: { type: "square" },
      envelope: {
        attack: p.attack,
        decay: p.decay,
        sustain: p.sustain,
        release: p.release,
      },
      modulationEnvelope: {
        attack: 0.005,
        decay: p.modDecay,
        sustain: 0.2,
        release: 0.3,
      },
      portamento: p.portamento,
    })
  );

  const vibrato = bus.track(new Tone.Vibrato(5.5, p.wobbleDepth));
  const delay = bus.track(new Tone.FeedbackDelay(p.delayTime, p.delayFeedback));
  delay.wet.value = p.delayWet;
  const verb = bus.track(new Tone.Freeverb(0.3, 3000));
  verb.wet.value = 0.15;
  const mixer = createMixerStage(bus);

  if (p.crushBits > 0) {
    const crusher = bus.track(new Tone.BitCrusher(p.crushBits));
    synth.chain(crusher, vibrato, delay, verb, mixer.node, bus.out);
  } else {
    synth.chain(vibrato, delay, verb, mixer.node, bus.out);
  }

  return {
    creatureId,
    species: "lead",
    soundVariant: variant,
    soundMode: "8bit",
    setVolumeDb: mixer.setVolumeDb,
    setMuted: mixer.setMuted,
    setArrangementGain: mixer.setArrangementGain,
    setSafetyGain: mixer.setSafetyGain,
    trigger(notes, durationBeats, velocity, time) {
      // 单音 lead：取最高音，滑音交给 portamento
      const note = Math.max(...notes);
      synth.triggerAttackRelease(
        midiToFreq(note),
        beatsToSeconds(durationBeats),
        time,
        clamp01(velocity)
      );
    },
    dispose() {
      bus.dispose();
    },
  };
}

// ============================================================
// REAL 模式 — 真实乐器质感（纯 Tone.js 合成，不引入外部采样）
// 每个 8bit 亚型一一对应一套 real 调校；输出电平校准到与
// 8bit 版接近，链路同样收敛到 mixer Gain → Master Limiter。
// ============================================================

// ---------- REAL DRUM：自然鼓组（无 Bitcrush / 无失真）----------
// 圆润 MembraneSynth kick + 带通 NoiseSynth snare + 高通短噪声 hat

interface RealDrumParams {
  roomSize: number;
  reverbWet: number;
  kickDecay: number;
  snareDecay: number;
  hatDecay: number;
  openHatDecay: number;
  outputDb: number;
}

const REAL_DRUM_VARIANTS: Record<string, RealDrumParams> = {
  // 对应 Crushed Kit → 标准录音室鼓组
  "Crushed Kit": {
    roomSize: 0.3, reverbWet: 0.22, kickDecay: 0.5, snareDecay: 0.2,
    hatDecay: 0.05, openHatDecay: 0.35, outputDb: -5,
  },
  // 对应 Pixel Kick → 底鼓更厚、房间更小
  "Pixel Kick": {
    roomSize: 0.2, reverbWet: 0.15, kickDecay: 0.6, snareDecay: 0.16,
    hatDecay: 0.04, openHatDecay: 0.28, outputDb: -5,
  },
  // 对应 Dusty Break → 松软大房间 break
  "Dusty Break": {
    roomSize: 0.5, reverbWet: 0.35, kickDecay: 0.55, snareDecay: 0.28,
    hatDecay: 0.08, openHatDecay: 0.45, outputDb: -6,
  },
  // 对应 Metallic Tick → 干、紧凑的 tick 感
  "Metallic Tick": {
    roomSize: 0.25, reverbWet: 0.25, kickDecay: 0.4, snareDecay: 0.15,
    hatDecay: 0.03, openHatDecay: 0.22, outputDb: -6,
  },
};

function createRealDrumVoice(creatureId: string, variant: string, out?: Node): SpeciesVoice {
  const p = REAL_DRUM_VARIANTS[variant] ?? REAL_DRUM_VARIANTS[SOUND_VARIANTS.drum[0]];
  const bus = new VoiceBus(out);
  bus.out.volume.value = p.outputDb;

  const input = bus.track(new Tone.Gain(1));
  const filter = bus.track(new Tone.Filter(11000, "lowpass"));
  const verb = bus.track(new Tone.Freeverb(p.roomSize, 3000));
  verb.wet.value = p.reverbWet;
  const mixer = createMixerStage(bus);
  input.chain(filter, verb, mixer.node, bus.out);

  // 圆润 kick：sine 膜，缓慢 pitch 滑落，自然衰减
  const kick = bus.track(
    new Tone.MembraneSynth({
      pitchDecay: 0.02,
      octaves: 5,
      oscillator: { type: "sine" },
      envelope: { attack: 0.001, decay: p.kickDecay, sustain: 0.01, release: 0.3 },
    })
  ).connect(input);

  // 自然 snare：白噪声 + 带通形体（鼓腔感）
  const snare = bus.track(
    new Tone.NoiseSynth({
      noise: { type: "white" },
      envelope: { attack: 0.001, decay: p.snareDecay, sustain: 0 },
    })
  );
  const snareBand = bus.track(new Tone.Filter(1800, "bandpass"));
  snare.chain(snareBand, input);

  // hat：高通短噪声（闭合干脆 / 开帽长尾）
  const hat = bus.track(
    new Tone.NoiseSynth({
      noise: { type: "white" },
      envelope: { attack: 0.001, decay: p.hatDecay, sustain: 0 },
    })
  );
  const hatFilter = bus.track(new Tone.Filter(8000, "highpass"));
  hat.chain(hatFilter, input);

  // 其他音高 → tom：膜合成按音高定调
  const tom = bus.track(
    new Tone.MembraneSynth({
      pitchDecay: 0.01,
      octaves: 2,
      envelope: { attack: 0.001, decay: 0.3, sustain: 0.01, release: 0.2 },
    })
  ).connect(input);

  return {
    creatureId,
    species: "drum",
    soundVariant: variant,
    soundMode: "real",
    setVolumeDb: mixer.setVolumeDb,
    setMuted: mixer.setMuted,
    setArrangementGain: mixer.setArrangementGain,
    setSafetyGain: mixer.setSafetyGain,
    trigger(notes, durationBeats, velocity, time) {
      const vel = clamp01(velocity);
      const dur = beatsToSeconds(durationBeats);
      for (const n of notes) {
        if (n === 36) {
          kick.triggerAttackRelease("C1", Math.max(dur, 0.15), time, vel);
        } else if (n === 38) {
          snare.triggerAttackRelease(Math.max(dur, p.snareDecay), time, vel);
        } else if (n === 42) {
          hat.triggerAttackRelease(p.hatDecay, time, vel * 0.7);
        } else if (n === 46) {
          hat.triggerAttackRelease(p.openHatDecay, time, vel * 0.8);
        } else {
          tom.triggerAttackRelease(
            midiToFreq(Math.max(n, 45)),
            Math.min(Math.max(dur, 0.1), 0.5),
            time,
            vel * 0.9
          );
        }
      }
    },
    dispose() {
      bus.dispose();
    },
  };
}

// ---------- REAL BASS：温润指弹贝斯 ----------
// triangle MonoSynth + 柔和低通 + 自然包络，无酸性失真/无 crush

interface RealBassParams {
  filterFreq: number;
  attack: number;
  decay: number;
  sustain: number;
  release: number;
  portamento: number;
  reverbWet: number;
  outputDb: number;
}

const REAL_BASS_VARIANTS: Record<string, RealBassParams> = {
  // 对应 Acid Pulse → 圆润指弹，轻滑音
  "Acid Pulse": {
    filterFreq: 500, attack: 0.008, decay: 0.3, sustain: 0.5, release: 0.2,
    portamento: 0.02, reverbWet: 0.1, outputDb: -7,
  },
  // 对应 Square Crawl → 更闷更稳
  "Square Crawl": {
    filterFreq: 420, attack: 0.01, decay: 0.35, sustain: 0.6, release: 0.25,
    portamento: 0.01, reverbWet: 0.08, outputDb: -8,
  },
  // 对应 Bit Bass → 紧致短音
  "Bit Bass": {
    filterFreq: 560, attack: 0.006, decay: 0.25, sustain: 0.55, release: 0.18,
    portamento: 0.02, reverbWet: 0.1, outputDb: -8,
  },
  // 对应 Soft Mono → upright 感 walking
  "Soft Mono": {
    filterFreq: 650, attack: 0.015, decay: 0.4, sustain: 0.7, release: 0.3,
    portamento: 0.04, reverbWet: 0.12, outputDb: -7,
  },
};

function createRealBassVoice(creatureId: string, variant: string, out?: Node): SpeciesVoice {
  const p = REAL_BASS_VARIANTS[variant] ?? REAL_BASS_VARIANTS[SOUND_VARIANTS.bass[0]];
  const bus = new VoiceBus(out);
  bus.out.volume.value = p.outputDb;

  const synth = bus.track(
    new Tone.MonoSynth({
      oscillator: { type: "triangle" }, // 温润基波，近指弹贝斯
      filter: { Q: 0.7, type: "lowpass", rolloff: -12 },
      envelope: {
        attack: p.attack,
        decay: p.decay,
        sustain: p.sustain,
        release: p.release,
      },
      filterEnvelope: {
        attack: 0.01,
        decay: 0.2,
        sustain: 0.4,
        release: 0.2,
        baseFrequency: p.filterFreq,
        octaves: 1.5,
      },
      portamento: p.portamento,
    })
  );

  const filter = bus.track(new Tone.Filter(p.filterFreq * 3, "lowpass"));
  const verb = bus.track(new Tone.Freeverb(0.2, 2800));
  verb.wet.value = p.reverbWet;
  const mixer = createMixerStage(bus);
  synth.chain(filter, verb, mixer.node, bus.out);

  return {
    creatureId,
    species: "bass",
    soundVariant: variant,
    soundMode: "real",
    setVolumeDb: mixer.setVolumeDb,
    setMuted: mixer.setMuted,
    setArrangementGain: mixer.setArrangementGain,
    setSafetyGain: mixer.setSafetyGain,
    trigger(notes, durationBeats, velocity, time) {
      const dur = beatsToSeconds(durationBeats);
      const vel = clamp01(velocity);
      // 单音贝斯，取最低音
      const note = Math.min(...notes);
      synth.triggerAttackRelease(midiToFreq(note), dur, time, vel);
    },
    dispose() {
      bus.dispose();
    },
  };
}

// ---------- REAL CHORD：电钢琴 / 暖风琴质感 ----------
// FMSynth EP（sine 载波 + 衰减调制）或暖 PolySynth + 轻 tremolo，
// 无 Bitcrush、无重滤波

interface RealChordParams {
  voice: "ep" | "warm";
  harmonicity: number;
  attack: number;
  decay: number;
  sustain: number;
  release: number;
  filterFreq: number;
  tremoloDepth: number;
  tremoloFreq: number;
  chorusDepth: number;
  reverbWet: number;
  outputDb: number;
}

const REAL_CHORD_VARIANTS: Record<string, RealChordParams> = {
  // 对应 Dust Keys → Rhodes 风 EP
  "Dust Keys": {
    voice: "ep", harmonicity: 1.0,
    attack: 0.004, decay: 0.6, sustain: 0.3, release: 1.2,
    filterFreq: 3800, tremoloDepth: 0.25, tremoloFreq: 4.5,
    chorusDepth: 0.15, reverbWet: 0.25, outputDb: -11,
  },
  // 对应 Pixel Guitar → 暖拨弦和声
  "Pixel Guitar": {
    voice: "warm", harmonicity: 1,
    attack: 0.005, decay: 0.4, sustain: 0.35, release: 0.6,
    filterFreq: 2600, tremoloDepth: 0.1, tremoloFreq: 5,
    chorusDepth: 0.2, reverbWet: 0.18, outputDb: -12,
  },
  // 对应 Tape Pad → 慢起音暖 pad
  "Tape Pad": {
    voice: "warm", harmonicity: 1,
    attack: 0.5, decay: 0.9, sustain: 0.75, release: 2.0,
    filterFreq: 1800, tremoloDepth: 0.15, tremoloFreq: 3,
    chorusDepth: 0.35, reverbWet: 0.45, outputDb: -13,
  },
  // 对应 Hollow Chord → 八度感 EP / 钟琴
  "Hollow Chord": {
    voice: "ep", harmonicity: 2.0,
    attack: 0.01, decay: 0.8, sustain: 0.35, release: 1.4,
    filterFreq: 3200, tremoloDepth: 0.2, tremoloFreq: 4,
    chorusDepth: 0.2, reverbWet: 0.35, outputDb: -12,
  },
};

function createRealChordVoice(creatureId: string, variant: string, out?: Node): SpeciesVoice {
  const p = REAL_CHORD_VARIANTS[variant] ?? REAL_CHORD_VARIANTS[SOUND_VARIANTS.chord[0]];
  const bus = new VoiceBus(out);
  bus.out.volume.value = p.outputDb;

  const envelope = { attack: p.attack, decay: p.decay, sustain: p.sustain, release: p.release };
  const poly =
    p.voice === "ep"
      ? bus.track(
          new Tone.PolySynth(Tone.FMSynth, {
            harmonicity: p.harmonicity,
            modulationIndex: 5,
            oscillator: { type: "sine" },
            modulation: { type: "sine" },
            envelope,
            // tine 感：调制量随包络快速衰减，起音亮、尾音纯
            modulationEnvelope: { attack: 0.002, decay: 0.4, sustain: 0.2, release: 0.8 },
          })
        )
      : bus.track(
          new Tone.PolySynth(Tone.Synth, {
            oscillator: { type: "triangle" },
            envelope,
          })
        );
  poly.maxPolyphony = 12;

  const filter = bus.track(new Tone.Filter(p.filterFreq, "lowpass"));
  const tremolo = bus.track(new Tone.Tremolo(p.tremoloFreq, p.tremoloDepth)).start();
  const chorus = bus.track(new Tone.Chorus(p.chorusDepth * 8, 8, p.chorusDepth)).start();
  const verb = bus.track(new Tone.Freeverb(0.45, 2400));
  verb.wet.value = p.reverbWet;
  const mixer = createMixerStage(bus);
  poly.chain(filter, tremolo, chorus, verb, mixer.node, bus.out);

  return {
    creatureId,
    species: "chord",
    soundVariant: variant,
    soundMode: "real",
    setVolumeDb: mixer.setVolumeDb,
    setMuted: mixer.setMuted,
    setArrangementGain: mixer.setArrangementGain,
    setSafetyGain: mixer.setSafetyGain,
    trigger(notes, durationBeats, velocity, time) {
      const freqs = notes.slice(0, 6).map(midiToFreq);
      if (freqs.length === 0) return;
      poly.triggerAttackRelease(freqs, beatsToSeconds(durationBeats), time, clamp01(velocity));
    },
    dispose() {
      bus.dispose();
    },
  };
}

// ---------- REAL LEAD：柔和独奏乐器 ----------
// 圆润 FM（sine/sine）+ 软低通 + 长 release + 轻延迟混响

interface RealLeadParams {
  harmonicity: number;
  modulationIndex: number;
  modDecay: number;
  portamento: number;
  attack: number;
  decay: number;
  sustain: number;
  release: number;
  filterFreq: number;
  delayTime: string;
  delayFeedback: number;
  delayWet: number;
  reverbWet: number;
  outputDb: number;
}

const REAL_LEAD_VARIANTS: Record<string, RealLeadParams> = {
  // 对应 Glass FM → 圆润八度 FM，长笛感
  "Glass FM": {
    harmonicity: 2.0, modulationIndex: 4, modDecay: 0.5,
    portamento: 0.04, attack: 0.01, decay: 0.4, sustain: 0.4, release: 0.7,
    filterFreq: 5000, delayTime: "8n", delayFeedback: 0.25, delayWet: 0.18,
    reverbWet: 0.25, outputDb: -10,
  },
  // 对应 Arcade Lead → 同度纯音 lead，干脆但柔和
  "Arcade Lead": {
    harmonicity: 1.0, modulationIndex: 3, modDecay: 0.3,
    portamento: 0.03, attack: 0.008, decay: 0.3, sustain: 0.45, release: 0.5,
    filterFreq: 4500, delayTime: "16n", delayFeedback: 0.2, delayWet: 0.15,
    reverbWet: 0.2, outputDb: -11,
  },
  // 对应 Broken Bell → 五度柔铃，长尾巴
  "Broken Bell": {
    harmonicity: 3.0, modulationIndex: 5, modDecay: 0.9,
    portamento: 0.05, attack: 0.015, decay: 0.7, sustain: 0.3, release: 1.2,
    filterFreq: 5500, delayTime: "8n.", delayFeedback: 0.3, delayWet: 0.22,
    reverbWet: 0.3, outputDb: -11,
  },
  // 对应 Thin Laser → 滑音口哨感
  "Thin Laser": {
    harmonicity: 2.01, modulationIndex: 3.5, modDecay: 0.2,
    portamento: 0.08, attack: 0.005, decay: 0.25, sustain: 0.35, release: 0.4,
    filterFreq: 6000, delayTime: "32n", delayFeedback: 0.25, delayWet: 0.18,
    reverbWet: 0.2, outputDb: -12,
  },
};

function createRealLeadVoice(creatureId: string, variant: string, out?: Node): SpeciesVoice {
  const p = REAL_LEAD_VARIANTS[variant] ?? REAL_LEAD_VARIANTS[SOUND_VARIANTS.lead[0]];
  const bus = new VoiceBus(out);
  bus.out.volume.value = p.outputDb;

  const synth = bus.track(
    new Tone.FMSynth({
      harmonicity: p.harmonicity,
      modulationIndex: p.modulationIndex,
      oscillator: { type: "sine" },
      modulation: { type: "sine" },
      envelope: {
        attack: p.attack,
        decay: p.decay,
        sustain: p.sustain,
        release: p.release,
      },
      modulationEnvelope: {
        attack: 0.01,
        decay: p.modDecay,
        sustain: 0.3,
        release: 0.4,
      },
      portamento: p.portamento,
    })
  );

  const filter = bus.track(new Tone.Filter(p.filterFreq, "lowpass"));
  const delay = bus.track(new Tone.FeedbackDelay(p.delayTime, p.delayFeedback));
  delay.wet.value = p.delayWet;
  const verb = bus.track(new Tone.Freeverb(0.35, 3000));
  verb.wet.value = p.reverbWet;
  const mixer = createMixerStage(bus);
  synth.chain(filter, delay, verb, mixer.node, bus.out);

  return {
    creatureId,
    species: "lead",
    soundVariant: variant,
    soundMode: "real",
    setVolumeDb: mixer.setVolumeDb,
    setMuted: mixer.setMuted,
    setArrangementGain: mixer.setArrangementGain,
    setSafetyGain: mixer.setSafetyGain,
    trigger(notes, durationBeats, velocity, time) {
      // 单音 lead：取最高音，滑音交给 portamento
      const note = Math.max(...notes);
      synth.triggerAttackRelease(
        midiToFreq(note),
        beatsToSeconds(durationBeats),
        time,
        clamp01(velocity)
      );
    },
    dispose() {
      bus.dispose();
    },
  };
}

// ============================================================
// OFFICIAL INSECT CHIP VOICES
// These profiles retain the instrument's onset, harmonic weight and envelope
// inside the same restrained 7–8 bit signal chain. They intentionally sit on
// top of the four small synth families instead of becoming one-off engines.
// ============================================================

type ChipInstrumentId =
  | "guitar-mantis"
  | "organ-cicada"
  | "piano-spider"
  | "sax-beetle"
  | "trumpet-firebug"
  | "trombone-stag"
  | "clarinet-weevil"
  | "flute-moth"
  | "mallet-firefly"
  | "string-moth";

type ChipLeadProfile = {
  waveform: "sine" | "triangle" | "square" | "sawtooth";
  filter: "lowpass" | "bandpass" | "highpass";
  filterHz: number;
  attack: number;
  decay: number;
  sustain: number;
  release: number;
  portamento: number;
  vibrato: number;
  noise?: { level: number; duration: number; type: "white" | "pink" };
  bits: number;
  outputDb: number;
};

const CHIP_LEAD_PROFILES: Partial<Record<ChipInstrumentId, ChipLeadProfile>> = {
  "clarinet-weevil": {
    waveform: "square", filter: "lowpass", filterHz: 3200,
    attack: 0.025, decay: 0.08, sustain: 0.72, release: 0.12,
    portamento: 0.015, vibrato: 0.08,
    noise: { level: 0.025, duration: 0.025, type: "white" }, bits: 7, outputDb: -11,
  },
  "sax-beetle": {
    waveform: "sawtooth", filter: "bandpass", filterHz: 1700,
    attack: 0.018, decay: 0.09, sustain: 0.78, release: 0.13,
    portamento: 0.03, vibrato: 0.15,
    noise: { level: 0.055, duration: 0.045, type: "pink" }, bits: 7, outputDb: -11,
  },
  "trumpet-firebug": {
    waveform: "sawtooth", filter: "highpass", filterHz: 1100,
    attack: 0.006, decay: 0.08, sustain: 0.72, release: 0.08,
    portamento: 0.008, vibrato: 0.09, bits: 7, outputDb: -12,
  },
  "trombone-stag": {
    waveform: "sawtooth", filter: "lowpass", filterHz: 3100,
    attack: 0.018, decay: 0.1, sustain: 0.76, release: 0.16,
    portamento: 0.09, vibrato: 0.07, bits: 7, outputDb: -12,
  },
  "flute-moth": {
    waveform: "sine", filter: "highpass", filterHz: 550,
    attack: 0.045, decay: 0.1, sustain: 0.7, release: 0.18,
    portamento: 0.025, vibrato: 0.16,
    noise: { level: 0.075, duration: 0.06, type: "white" }, bits: 8, outputDb: -13,
  },
};

type ChipChordProfile = {
  waveform: "sine" | "triangle" | "square" | "sawtooth";
  filter: "lowpass" | "bandpass";
  filterHz: number;
  attack: number;
  decay: number;
  sustain: number;
  release: number;
  bits: number;
  polyphony: number;
  outputDb: number;
  noise?: number;
  tremolo?: number;
  fm?: boolean;
  chorus?: number;
};

const CHIP_CHORD_PROFILES: Partial<Record<ChipInstrumentId, ChipChordProfile>> = {
  "piano-spider": {
    waveform: "triangle", filter: "lowpass", filterHz: 6200,
    attack: 0.002, decay: 0.42, sustain: 0.12, release: 0.22,
    bits: 8, polyphony: 8, outputDb: -12, noise: 0.06,
  },
  "guitar-mantis": {
    waveform: "triangle", filter: "bandpass", filterHz: 1500,
    attack: 0.002, decay: 0.28, sustain: 0.18, release: 0.15,
    bits: 7, polyphony: 6, outputDb: -13, noise: 0.11,
  },
  "organ-cicada": {
    waveform: "sine", filter: "lowpass", filterHz: 5200,
    attack: 0.012, decay: 0, sustain: 1, release: 0.1,
    bits: 8, polyphony: 8, outputDb: -14, tremolo: 0.12, chorus: 0.1,
  },
  "mallet-firefly": {
    waveform: "sine", filter: "lowpass", filterHz: 6800,
    attack: 0.002, decay: 0.8, sustain: 0.08, release: 0.45,
    bits: 8, polyphony: 8, outputDb: -13, fm: true, tremolo: 0.2,
  },
  "string-moth": {
    waveform: "sawtooth", filter: "lowpass", filterHz: 3600,
    attack: 0.18, decay: 0.15, sustain: 0.78, release: 0.5,
    bits: 8, polyphony: 8, outputDb: -15, chorus: 0.35,
  },
};

function createOfficialChipVoice(
  creatureId: string,
  instrumentId: string | undefined,
  out?: Node
): SpeciesVoice | undefined {
  const lead = CHIP_LEAD_PROFILES[instrumentId as ChipInstrumentId];
  if (lead) {
    const bus = new VoiceBus(out);
    bus.out.volume.value = lead.outputDb;
    const synth = bus.track(new Tone.MonoSynth({
      oscillator: { type: lead.waveform },
      filter: { type: lead.filter, Q: lead.filter === "bandpass" ? 2.2 : 0.8, rolloff: -24 },
      envelope: { attack: lead.attack, decay: lead.decay, sustain: lead.sustain, release: lead.release },
      filterEnvelope: { attack: 0.008, decay: 0.12, sustain: 0.55, release: 0.1, baseFrequency: lead.filterHz, octaves: 1.2 },
      portamento: lead.portamento,
    }));
    const crusher = bus.track(new Tone.BitCrusher(lead.bits));
    const vibrato = bus.track(new Tone.Vibrato(5.5, lead.vibrato));
    const mixer = createMixerStage(bus);
    synth.chain(crusher, vibrato, mixer.node, bus.out);
    let breath: Tone.NoiseSynth | undefined;
    if (lead.noise) {
      breath = bus.track(new Tone.NoiseSynth({
        noise: { type: lead.noise.type },
        envelope: { attack: 0.001, decay: lead.noise.duration, sustain: 0 },
      }));
      breath.chain(crusher);
    }
    return {
      creatureId, species: "lead", soundVariant: instrumentId ?? "chip-lead", soundMode: "8bit",
      setVolumeDb: mixer.setVolumeDb, setMuted: mixer.setMuted,
      setArrangementGain: mixer.setArrangementGain, setSafetyGain: mixer.setSafetyGain,
      trigger(notes, durationBeats, velocity, time) {
        const velocity01 = clamp01(velocity);
        synth.triggerAttackRelease(midiToFreq(Math.max(...notes)), beatsToSeconds(durationBeats), time, velocity01);
        if (breath && lead.noise) breath.triggerAttackRelease(lead.noise.duration, time, velocity01 * lead.noise.level);
      },
      dispose() { bus.dispose(); },
    };
  }

  const chord = CHIP_CHORD_PROFILES[instrumentId as ChipInstrumentId];
  if (!chord) return undefined;
  const bus = new VoiceBus(out);
  bus.out.volume.value = chord.outputDb;
  const envelope = { attack: chord.attack, decay: chord.decay, sustain: chord.sustain, release: chord.release };
  const poly = chord.fm
    ? bus.track(new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 3, modulationIndex: 1.4, oscillator: { type: "sine" }, modulation: { type: "sine" }, envelope,
        modulationEnvelope: { attack: 0.002, decay: 0.35, sustain: 0.1, release: 0.35 },
      }))
    : bus.track(new Tone.PolySynth(Tone.Synth, { oscillator: { type: chord.waveform }, envelope }));
  poly.maxPolyphony = chord.polyphony;
  const crusher = bus.track(new Tone.BitCrusher(chord.bits));
  const filter = bus.track(new Tone.Filter(chord.filterHz, chord.filter));
  const tremolo = chord.tremolo ? bus.track(new Tone.Tremolo(5.6, chord.tremolo)).start() : undefined;
  const chorus = chord.chorus ? bus.track(new Tone.Chorus(1.2, 6, chord.chorus)).start() : undefined;
  const mixer = createMixerStage(bus);
  const nodes: Node[] = [crusher, filter];
  if (tremolo) nodes.push(tremolo);
  if (chorus) nodes.push(chorus);
  poly.chain(...nodes, mixer.node, bus.out);
  let pick: Tone.NoiseSynth | undefined;
  if (chord.noise) {
    pick = bus.track(new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.018, sustain: 0 } }));
    pick.chain(crusher);
  }
  return {
    creatureId, species: "chord", soundVariant: instrumentId ?? "chip-chord", soundMode: "8bit",
    setVolumeDb: mixer.setVolumeDb, setMuted: mixer.setMuted,
    setArrangementGain: mixer.setArrangementGain, setSafetyGain: mixer.setSafetyGain,
    trigger(notes, durationBeats, velocity, time) {
      const velocity01 = clamp01(velocity);
      const freqs = notes.slice(0, chord.polyphony).map(midiToFreq);
      if (freqs.length === 0) return;
      poly.triggerAttackRelease(freqs, beatsToSeconds(durationBeats), time, velocity01);
      if (pick && chord.noise) pick.triggerAttackRelease(0.018, time, velocity01 * chord.noise);
    },
    dispose() { bus.dispose(); },
  };
}

// ---------- 工厂入口 ----------

export function createSpeciesVoice(
  species: Species,
  soundVariant: string,
  creatureId: string,
  mode: SoundMode = "8bit",
  out?: Node,
  chipVoiceId?: string
): SpeciesVoice {
  let voice: SpeciesVoice;
  if (mode === "real") {
    switch (species) {
      case "drum":
        voice = createRealDrumVoice(creatureId, soundVariant, out);
        break;
      case "bass":
        voice = createRealBassVoice(creatureId, soundVariant, out);
        break;
      case "chord":
        voice = createRealChordVoice(creatureId, soundVariant, out);
        break;
      case "lead":
        voice = createRealLeadVoice(creatureId, soundVariant, out);
        break;
    }
  } else {
    const officialVoice = createOfficialChipVoice(creatureId, chipVoiceId, out);
    if (officialVoice) {
      voice = officialVoice;
    } else {
    switch (species) {
      case "drum":
        voice = createDrumVoice(creatureId, soundVariant, out);
        break;
      case "bass":
        voice = createBassVoice(creatureId, soundVariant, out);
        break;
      case "chord":
        voice = createChordVoice(creatureId, soundVariant, out);
        break;
      case "lead":
        voice = createLeadVoice(creatureId, soundVariant, out);
        break;
    }
    }
  }
  // 单调时间守卫：MonoSynth 系要求触发时间严格递增，
  // 引擎偶发的同刻/重叠事件在此收敛（偏移 1ms，听觉无感），
  // 防止 "Start time must be strictly greater than previous start time"
  // 异常打断 Transport 调度。
  let lastT = -Infinity;
  return {
    creatureId: voice.creatureId,
    species: voice.species,
    soundVariant: voice.soundVariant,
    soundMode: voice.soundMode,
    trigger(notes, durationBeats, velocity, time) {
      const t = time <= lastT ? lastT + 0.001 : time;
      lastT = t;
      voice.trigger(notes, durationBeats, velocity, t);
    },
    setVolumeDb(db) {
      voice.setVolumeDb(db);
    },
    setMuted(muted) {
      voice.setMuted(muted);
    },
    setArrangementGain(g) {
      voice.setArrangementGain?.(g);
    },
    setSafetyGain(g) {
      voice.setSafetyGain?.(g);
    },
    dispose() {
      voice.dispose();
    },
  };
}
