/* ============================================================
   INSECTRA — zustand store（真实引擎实现）
   导出签名与 stub 契约逐字一致；内部由 audio 代理接管：
   Tone.start() 解锁 → createJamEngine → synth/scheduler/heartbeat。
   调度全部在 Tone.Transport 回调内；React 只接收 ~4Hz 快照。
   ============================================================ */

import { create } from "zustand";
import * as Tone from "tone";
import { createJamEngine } from "@/engine";
import type {
  BAND_PRESETS as BandPresetsType,
  CreatureMixerPatch,
  CreaturePreset,
  CreatureView,
  EnvironmentMode,
  HeartbeatMode,
  JamEngineAPI,
  JamFrame,
  JamMode,
  JamSnapshot,
  ShapeCommand,
  Species,
  StabilityMetrics,
  StyleVector,
  TrackMode,
} from "@/engine/types";
import { BAND_PRESETS, SPECIES_META } from "@/engine/types";
import type { Heartbeat } from "@/audio/heartbeat";
import { createHeartbeat } from "@/audio/heartbeat";
import type { JamScheduler } from "@/audio/scheduler";
import { createScheduler } from "@/audio/scheduler";
import type { SoundMode } from "@/audio/synths";
import { ToneAudioBackend } from "@/audio/ToneAudioBackend";
import { AudioBackendRouter } from "@/audio/AudioBackendRouter";
import { detectAudioEnvironment } from "@/audio/capabilities";
import { resolveVoice, STARTUP_SOUNDFONT_URLS } from "@/content/voices/registry";
import { CREATURE_DEFINITION_BY_ID } from "@/content/creatures/registry";
import { PRODUCT_BAND_PRESETS } from "@/content/bands/registry";
import { WebSoundFontBackend } from "@/audio/web-soundfont";
import type {
  AudioBackend,
  AudioBackendId,
  AudioVoicePreparation,
} from "@/audio/AudioBackend";
import { exportLastBarsMidi } from "@/audio/midiExport";
import { exportLastBarsWav } from "@/audio/audioExport";

// ---------- 公开类型 ----------

export interface Bubble {
  id: string;
  creatureId: string;
  label: string;
  createdAt: number;
}

export interface Marker {
  id: string;
  beat: number;
  timeLabel: string;
  note: string;
}

interface JamStoreState {
  booted: boolean;
  playing: boolean;
  bpm: number;
  timeSignature: [number, number];
  environmentMode: EnvironmentMode;
  stylePosition: number; // 0=Rock/Punk 1=Bebop
  complexity: number;
  tension: number;
  assimilationPressure: number;
  heartbeatMode: HeartbeatMode;
  mode: JamMode; // §13：loop / user-control
  key: string; // 调性中心（如 "C" / "A" / "F#"）
  seed: number; // Jam 种子（boot 时随机生成并记录；相同 seed + 相同乐队 = 完全相同的 Jam）
  sectionLocked: boolean; // §13/§19：锁定当前段落
  chordLocked: boolean; // §13/§19：锁定当前和弦
  snapshot: JamSnapshot; // 低频 2-4Hz 刷新
  creatures: CreatureView[];
  selectedCreatureId: string | null;
  bubbles: Bubble[]; // 互动气泡，~2.5s 过期
  markers: Marker[];
  captureCount: number;

  boot(): Promise<void>; // 解锁音频上下文 + 创建引擎/合成器/调度器
  play(): void;
  pause(): void;
  setBpm(n: number): void;
  setTimeSignature(ts: [number, number]): void;
  setEnvironmentMode(m: EnvironmentMode): void;
  setStylePosition(n: number): void;
  setComplexity(n: number): void;
  setTension(n: number): void;
  setAssimilationPressure(n: number): void;
  setHeartbeatMode(m: HeartbeatMode): void;
  addCreature(preset: Omit<CreaturePreset, "id" | "spriteSeed">): string | null; // 内部生成 id/seed；8 只上限；返回新虫 id（满员 null）
  addBandPreset(key: keyof typeof BandPresetsType): void;
  removeCreature(id: string): void;
  shapeCreature(id: string, cmd: ShapeCommand): void;
  selectCreature(id: string | null): void;
  captureBars(mode: TrackMode): void; // 导出最近 8 小节 MIDI + captureCount++
  /** 导出最近 8 小节 WAV（Tone.Offline 离线渲染）+ captureCount++ */
  captureWav(): Promise<void>;
  /** 切换某虫音色模式（8bit/real）：更新 view + 重建 voice，mixer 状态保留 */
  setSoundMode(id: string, mode: SoundMode): void;
  /** 选择某虫具体 Web voice；自动切换到 real，但不改变乐句与引擎状态。 */
  setVoice(id: string, requestedVoiceId: string): void;
  addMarker(note?: string): void;

  // ---------- 模式 / 调性 / Mixer（§13 §18 §20）----------
  setMode(mode: JamMode): void;
  setKey(key: string): void;
  /** 完整重置随机源但保持当前乐队配置（beat 归零、清 markers/气泡；幂等） */
  setSeed(n: number): void;
  /** 随机换一个新 seed（= setSeed(随机)） */
  rerollSeed(): void;
  /** 每虫 mixer：转发引擎 + 更新本地 view（mixer 状态以 store 为真源） */
  setCreatureMixer(id: string, patch: CreatureMixerPatch): void;

  // ---------- User-Control 指挥指令（§13/§19，引擎侧量化到合法边界）----------
  nextSection(): void;
  lockSection(locked: boolean): void;
  setLeadCreature(id: string): void;
  triggerFill(): void;
  triggerSolo(id: string): void;
  triggerBreak(): void;
  returnToGroove(): void;
  nextChord(): void;
  lockChord(locked: boolean): void;
}

// ---------- 内部工具 ----------

const MAX_CREATURES = 8;
const BUBBLE_TTL_MS = 2500;
const MAX_BUBBLES = 6;

let counter = 0;
function genId(prefix: string): string {
  counter += 1;
  return `${prefix}-${counter.toString(36)}-${Math.floor(Math.random() * 0xffff).toString(16)}`;
}

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

function legacyWebVoice(species: Species): string {
  return {
    drum: "web:gm:drums",
    bass: "web:gm:33",
    chord: "web:gm:0",
    lead: "web:gm:66",
  }[species];
}

function defaultStyleVector(): StyleVector {
  return {
    repetition: 0.6,
    syncopation: 0.4,
    tripletBias: 0.2,
    harmonicMotion: 0.3,
    chromaticTension: 0.2,
    phraseDensity: 0.5,
    interruptionRate: 0.25,
    commonPulseStrength: 0.7,
  };
}

function defaultMetrics(): StabilityMetrics {
  return {
    activeVoiceCount: 0,
    rhythmicDensity: 0.4,
    phaseDispersion: 0.1,
    heartbeatDeviation: 0.05,
    interruptionStreak: 0,
    silenceRatio: 0.1,
    harmonicTension: 0.3,
    noveltyRatio: 0.2,
  };
}

function makeEnvironment(s: {
  bpm: number;
  timeSignature: [number, number];
  stylePosition: number;
  environmentMode: EnvironmentMode;
  complexity: number;
  tension: number;
  assimilationPressure: number;
  heartbeatMode: HeartbeatMode;
}) {
  return {
    bpm: s.bpm,
    timeSignature: s.timeSignature,
    style: defaultStyleVector(),
    stylePosition: s.stylePosition,
    environmentMode: s.environmentMode,
    complexity: s.complexity,
    tension: s.tension,
    assimilationPressure: s.assimilationPressure,
    heartbeatMode: s.heartbeatMode,
    heartbeatStrength: 0.5,
    stability: 0.8,
  };
}

function formatClock(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const mm = String(Math.floor(total / 60)).padStart(2, "0");
  const ss = String(total % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

// ---------- 音频运行时单例（boot() 内创建，模块顶层不碰 Tone 对象） ----------

let engine: JamEngineAPI | null = null;
let scheduler: JamScheduler | null = null;
let heartbeat: Heartbeat | null = null;
const toneBackend = new ToneAudioBackend();
const webSoundFontBackend = new WebSoundFontBackend();
const audioRouter = new AudioBackendRouter(
  new Map<AudioBackendId, AudioBackend>([
    ["tone", toneBackend],
    ["web-soundfont", webSoundFontBackend],
  ]),
  "tone"
);
const speciesCounters: Record<Species, number> = { drum: 0, bass: 0, chord: 0, lead: 0 };

function nextCreatureId(species: Species): string {
  speciesCounters[species] += 1;
  return `${species.toUpperCase()}-${String(speciesCounters[species]).padStart(2, "0")}`;
}

function prepareAudioVoice(preparation: AudioVoicePreparation): void {
  void audioRouter
    .prepareVoice(preparation)
    .then(() => scheduler?.refreshMixer())
    .catch((error) =>
      console.error(
        `[INSECTRA-AUDIO] voice preparation exhausted all fallbacks`,
        {
          creatureId: preparation.creatureId,
          creatureDefinitionId: preparation.creatureDefinitionId,
          requestedVoice: preparation.voice?.requestedVoiceId,
          reason: error instanceof Error ? error.message : String(error),
        }
      )
    );
}

// ---------- store ----------

export const useJamStore = create<JamStoreState>((set, get) => {
  /** 每 16 分帧：relationshipEvents → 气泡（label 直接用事件 label） */
  const handleFrame = (frame: JamFrame): void => {
    const rel = frame.relationshipEvents;
    if (!rel || rel.length === 0) return;
    const now = Date.now();
    const alive = get().bubbles.filter((b) => now - b.createdAt < BUBBLE_TTL_MS);
    const fresh: Bubble[] = rel.map((ev) => ({
      id: ev.id || genId("bubble"),
      creatureId: ev.sourceCreatureId,
      label: ev.label,
      createdAt: now,
    }));
    set({ bubbles: [...alive, ...fresh].slice(-MAX_BUBBLES) });
  };

  /** ~4Hz 快照回写：snapshot/creatures + 气泡过期清理 + 离场 voice 释放。
      mixer 字段（volumeDb/muted/soloed）以 store 为真源，快照合并时保留本地值；
      isLead 等演奏状态来自快照。 */
  const handleSnapshot = (snap: JamSnapshot): void => {
    const now = Date.now();
    const bubbles = get().bubbles.filter((b) => now - b.createdAt < BUBBLE_TTL_MS);
    const engineCreatures = Array.isArray(snap?.creatures) ? snap.creatures : null;
    let mergedCreatures: CreatureView[] | null = null;
    if (engineCreatures) {
      // 引擎已不再报告的虫子 → 其 voice 优雅离场完毕，释放
      const aliveIds = new Set(engineCreatures.map((c) => c.id));
      for (const cid of get().creatures.map((creature) => creature.id)) {
        if (!aliveIds.has(cid)) {
          audioRouter.releaseVoice(cid);
        }
      }
      const localById = new Map(get().creatures.map((c) => [c.id, c]));
      mergedCreatures = engineCreatures.map((c) => {
        const local = localById.get(c.id);
        return {
          ...c, // isLead / state / layer 等来自快照
          volumeDb: local?.volumeDb ?? c.volumeDb ?? 0,
          muted: local?.muted ?? c.muted ?? false,
          soloed: local?.soloed ?? c.soloed ?? false,
          // soundMode 同属 audio 层本地真源，不被引擎快照覆盖
          soundMode: local?.soundMode ?? c.soundMode ?? "8bit",
          requestedVoiceId: local?.requestedVoiceId ?? c.requestedVoiceId,
          creatureDefinitionId:
            local?.creatureDefinitionId ?? c.creatureDefinitionId,
          instrumentRole: local?.instrumentRole ?? c.instrumentRole,
          phraseDialectId: local?.phraseDialectId ?? c.phraseDialectId,
          appearanceVariant:
            local?.appearanceVariant ?? c.appearanceVariant ?? 0,
        };
      });
    }
    set({
      snapshot: mergedCreatures ? { ...snap, creatures: mergedCreatures } : snap,
      creatures: mergedCreatures ?? get().creatures,
      bubbles,
    });
  };

  /** 统一加虫入口：生成 id/spriteSeed → engine → voice → state；返回新虫 id（满员返回 null） */
  const spawn = (preset: Omit<CreaturePreset, "id" | "spriteSeed">): string | null => {
    if (get().creatures.length >= MAX_CREATURES) return null;
    const id = nextCreatureId(preset.species);
    const full: CreaturePreset = {
      ...preset,
      id,
      name: preset.name || id,
      spriteSeed: Math.floor(Math.random() * 0x7fffffff),
    };
    engine?.addCreature(full);
    if (engine && !audioRouter.hasVoice(full.id)) {
      const requestedVoiceId =
        full.requestedVoiceId ??
        (full.soundMode === "real"
          ? legacyWebVoice(full.species)
          : "tone:role-fallback");
      prepareAudioVoice({
        creatureId: full.id,
        creatureDefinitionId: full.creatureDefinitionId,
        species: full.species,
        soundVariant: full.soundVariant,
        chipVoiceId: full.creatureDefinitionId,
        soundMode: full.soundMode ?? "8bit",
        voice: resolveVoice(requestedVoiceId, detectAudioEnvironment()),
      });
    }
    const view: CreatureView = {
      ...full,
      state: "entering",
      layer: "midground",
      soundMode: full.soundMode ?? "8bit", // audio 层本地真源
      volumeDb: 0, // mixer 本地真源默认值（§20）
      muted: false,
      soloed: false,
    };
    set({ creatures: [...get().creatures, view] });
    return id;
  };

  return {
    booted: false,
    playing: false,
    bpm: 96,
    timeSignature: [4, 4],
    environmentMode: "user-driven",
    stylePosition: 0.15,
    complexity: 0.4,
    tension: 0.3,
    assimilationPressure: 0.5,
    heartbeatMode: "audible-on-instability",
    mode: "loop",
    key: "C",
    seed: 0, // boot 时随机生成并记录（相同 seed + 相同乐队 = 完全相同的 Jam）
    sectionLocked: false,
    chordLocked: false,
    snapshot: {
      beat: 0,
      bar: 0,
      beatInBar: 0,
      creatures: [],
      environment: makeEnvironment({
        bpm: 96,
        timeSignature: [4, 4],
        stylePosition: 0.15,
        environmentMode: "user-driven",
        complexity: 0.4,
        tension: 0.3,
        assimilationPressure: 0.5,
        heartbeatMode: "audible-on-instability",
      }),
      metrics: defaultMetrics(),
      notices: [],
    },
    creatures: [],
    selectedCreatureId: null,
    bubbles: [],
    markers: [],
    captureCount: 0,

    async boot() {
      if (get().booted) return;
      await Tone.start(); // 用户手势内解锁 AudioContext（§16.3）
      await audioRouter.initialize();
      const s = get();

      const seed = s.seed || Math.floor(Math.random() * 0x100000000);
      engine = createJamEngine({
        bpm: s.bpm,
        timeSignature: s.timeSignature,
        seed,
        mode: s.mode, // §13：按 store 当前模式/调性初始化
        key: s.key,
      });
      set({ seed }); // 记录本次 Jam 种子（SEED 读数显示）

      const transport = Tone.getTransport();
      transport.bpm.value = s.bpm;
      transport.timeSignature = s.timeSignature;

      heartbeat = createHeartbeat();
      heartbeat.start();
      heartbeat.update({
        heartbeatMode: s.heartbeatMode,
        heartbeatStrength: 0.5,
        stability: 0.8,
      });

      scheduler = createScheduler({
        engine,
        heartbeat,
        bpm: s.bpm,
        timeSignature: s.timeSignature,
        audioRouter,
        // mixer 状态以 store 为真源，scheduler 每帧比对并下发到 voice（§20）
        getMixerViews: () =>
          get().creatures.map((c) => ({
            id: c.id,
            volumeDb: c.volumeDb,
            muted: c.muted,
            soloed: c.soloed,
            // §21 编曲增益来自引擎快照（~4Hz 合并进 creatures view）
            arrangementGain: c.arrangementGain,
          })),
        hooks: { onFrame: handleFrame, onSnapshot: handleSnapshot },
      });

      set({ booted: true });

      // Never make the first interaction wait for large binary parsing. Once
      // the stage is visible, prewarm real melodic voices in the background;
      // a switch that happens early shares the same loading promise.
      window.setTimeout(() => {
        void webSoundFontBackend
          .preloadSoundBanks(STARTUP_SOUNDFONT_URLS)
          .catch((error) =>
            console.warn("[audio] background SoundFont prewarm failed; voices stay lazy", error)
          );
      }, 0);

      // 初始乐队：新内容注册表中的鼓 + 贝斯，保持首屏有稳定地基。
      if (get().creatures.length === 0) {
        for (const creature of PRODUCT_BAND_PRESETS[0].creatures) {
          if (creature.species === "drum" || creature.species === "bass") {
            spawn({ ...creature, soundMode: "8bit", requestedVoiceId: "tone:role-fallback" });
          }
        }
      }
    },

    play() {
      if (get().playing) return;
      set({ playing: true });
      scheduler?.start(); // Transport 从暂停位置继续
    },

    pause() {
      set({ playing: false });
      scheduler?.stop(); // Transport.pause() 保留位置
    },

    setBpm(n) {
      const bpm = Math.min(180, Math.max(60, Math.round(n)));
      set({ bpm });
      scheduler?.setBpm(bpm);
      engine?.setTransport(bpm, get().timeSignature);
    },

    setTimeSignature(ts) {
      set({ timeSignature: ts });
      scheduler?.setTimeSignature(ts);
      engine?.setTransport(get().bpm, ts);
    },

    setEnvironmentMode(m) {
      set({ environmentMode: m });
      engine?.setEnvironment({ environmentMode: m });
    },

    setStylePosition(n) {
      const stylePosition = clamp01(n);
      set({ stylePosition });
      engine?.setEnvironment({ stylePosition });
    },

    setComplexity(n) {
      const complexity = clamp01(n);
      set({ complexity });
      engine?.setEnvironment({ complexity });
    },

    setTension(n) {
      const tension = clamp01(n);
      set({ tension });
      engine?.setEnvironment({ tension });
    },

    setAssimilationPressure(n) {
      const assimilationPressure = clamp01(n);
      set({ assimilationPressure });
      engine?.setEnvironment({ assimilationPressure });
    },

    setHeartbeatMode(m) {
      set({ heartbeatMode: m });
      engine?.setEnvironment({ heartbeatMode: m });
    },

    addCreature(preset) {
      return spawn(preset);
    },

    addBandPreset(key) {
      const preset = BAND_PRESETS[key];
      const room = MAX_CREATURES - get().creatures.length;
      for (const c of preset.creatures.slice(0, Math.max(0, room))) {
        spawn(c);
      }
    },

    removeCreature(id) {
      // 引擎优雅离场（奏完当前乐句）；voice 待快照确认离场后释放
      engine?.removeCreature(id);
      const patch: Partial<JamStoreState> = {
        selectedCreatureId: get().selectedCreatureId === id ? null : get().selectedCreatureId,
        bubbles: get().bubbles.filter((b) => b.creatureId !== id),
      };
      if (!engine) {
        patch.creatures = get().creatures.filter((c) => c.id !== id);
      }
      set(patch);
    },

    shapeCreature(id, cmd) {
      engine?.shapeCreature(id, cmd);
    },

    selectCreature(id) {
      set({ selectedCreatureId: id });
    },

    captureBars(mode) {
      const s = get();
      if (engine) {
        exportLastBarsMidi({
          engine,
          mode,
          bpm: s.bpm,
          timeSignature: s.timeSignature,
          currentBeat: s.snapshot?.beat ?? 0,
          creatures: s.creatures,
          bars: 8,
        });
      }
      set({ captureCount: s.captureCount + 1 });
    },

    async captureWav() {
      const s = get();
      if (engine) {
        await exportLastBarsWav({
          engine,
          bpm: s.bpm,
          timeSignature: s.timeSignature,
          currentBeat: s.snapshot?.beat ?? 0,
          creatures: s.creatures,
          bars: 8,
        });
      }
      set({ captureCount: s.captureCount + 1 });
    },

    setSoundMode(id, mode) {
      const target = get().creatures.find((c) => c.id === id);
      if (!target || target.soundMode === mode) return;
      const definition = target.creatureDefinitionId
        ? CREATURE_DEFINITION_BY_ID.get(target.creatureDefinitionId)
        : undefined;
      const realVoiceId =
        target.requestedVoiceId?.startsWith("web:")
          ? target.requestedVoiceId
          : definition?.defaultVoiceId ?? legacyWebVoice(target.species);
      // 本地 view 先更新（audio 层本地真源，快照不覆盖）
      set({
        creatures: get().creatures.map((c) =>
          c.id === id
            ? {
                ...c,
                soundMode: mode,
                requestedVoiceId:
                  mode === "real" ? realVoiceId : c.requestedVoiceId,
              }
            : c
        ),
      });
      // 重建 voice：只换音色实现，引擎与乐句数据不动；mixer 状态随后重发
      audioRouter.releaseVoice(id);
      prepareAudioVoice({
        creatureId: id,
        creatureDefinitionId: target.creatureDefinitionId,
        species: target.species,
        soundVariant: target.soundVariant,
        chipVoiceId: target.creatureDefinitionId,
        soundMode: mode,
        voice: resolveVoice(
          mode === "real" ? realVoiceId : "tone:role-fallback",
          detectAudioEnvironment()
        ),
      });
      scheduler?.refreshMixer();
    },

    setVoice(id, requestedVoiceId) {
      const target = get().creatures.find((creature) => creature.id === id);
      if (!target || target.requestedVoiceId === requestedVoiceId) return;
      set({
        creatures: get().creatures.map((creature) =>
          creature.id === id
            ? { ...creature, requestedVoiceId, soundMode: "real" }
            : creature
        ),
      });
      audioRouter.releaseVoice(id);
      prepareAudioVoice({
        creatureId: id,
        creatureDefinitionId: target.creatureDefinitionId,
        species: target.species,
        soundVariant: target.soundVariant,
        chipVoiceId: target.creatureDefinitionId,
        soundMode: "real",
        voice: resolveVoice(requestedVoiceId, detectAudioEnvironment()),
      });
      scheduler?.refreshMixer();
    },

    addMarker(note = "") {
      const { snapshot, bpm, markers, booted } = get();
      const beat = snapshot?.beat ?? 0;
      // 时间标签 mm:ss：booted 后用 Transport 真实秒数，否则按 bpm 估算
      const seconds = booted ? Tone.getTransport().seconds : (beat * 60) / bpm;
      set({
        markers: [
          ...markers,
          {
            id: genId("marker"),
            beat,
            timeLabel: formatClock(seconds),
            note,
          },
        ],
      });
    },

    // ---------- 模式 / 调性 / Mixer（§13 §18 §20）----------

    setMode(mode) {
      set({ mode });
      engine?.setMode(mode);
    },

    setKey(key) {
      set({ key });
      engine?.setKey(key); // 引擎侧下一小节边界生效
    },

    setSeed(n) {
      const seed = Math.floor(Math.abs(n)) % 0x100000000;
      set({ seed });
      if (!engine) return;

      /* 保持当前乐队配置：preset（含 soundMode）+ mixer（store 为真源） */
      const band = get().creatures.map((c) => ({
        preset: {
          id: c.id,
          name: c.name,
          species: c.species,
          soundVariant: c.soundVariant,
          spriteSeed: c.spriteSeed,
          styleLanguage: c.styleLanguage,
          timeFeel: c.timeFeel,
          rhythmStructure: c.rhythmStructure,
          phraseShape: c.phraseShape,
          primaryInteraction: c.primaryInteraction,
          secondaryInteraction: c.secondaryInteraction,
          environmentResistance: c.environmentResistance,
          baseInfluence: c.baseInfluence,
          soundMode: c.soundMode,
          creatureDefinitionId: c.creatureDefinitionId,
          instrumentRole: c.instrumentRole,
          phraseDialectId: c.phraseDialectId,
          requestedVoiceId: c.requestedVoiceId,
          appearanceVariant: c.appearanceVariant ?? 0,
        },
        mixer: { volumeDb: c.volumeDb, muted: c.muted, soloed: c.soloed },
      }));

      const wasPlaying = get().playing;
      if (wasPlaying) scheduler?.stop();
      engine.setSeed(seed); // 引擎完整重置（清 creatures/memory/pending、重建 director/harmonyPlan）
      /* scheduler 的 beat 推导自 transport.ticks → Transport 基准同步归零 */
      Tone.getTransport().stop();
      for (const { preset, mixer } of band) {
        engine.addCreature(preset);
        engine.setCreatureMixer(preset.id, mixer);
      }
      set({
        markers: [],
        bubbles: [],
        snapshot: { ...get().snapshot, beat: 0, bar: 0, beatInBar: 0 },
      });
      if (wasPlaying) scheduler?.start();
    },

    rerollSeed() {
      get().setSeed(Math.floor(Math.random() * 0x100000000));
    },

    setCreatureMixer(id, patch) {
      engine?.setCreatureMixer(id, patch);
      // 本地 view 同步更新（store 为 mixer 真源，快照刷新不覆盖）
      set({
        creatures: get().creatures.map((c) =>
          c.id === id
            ? {
                ...c,
                volumeDb: patch.volumeDb ?? c.volumeDb ?? 0,
                muted: patch.muted ?? c.muted ?? false,
                soloed: patch.soloed ?? c.soloed ?? false,
              }
            : c
        ),
      });
    },

    // ---------- User-Control 指挥指令（§13/§19）----------

    nextSection() {
      engine?.nextSection();
    },

    lockSection(locked) {
      set({ sectionLocked: locked });
      engine?.lockSection(locked);
    },

    setLeadCreature(id) {
      engine?.setLeadCreature(id); // isLead 由后续快照回写
    },

    triggerFill() {
      engine?.triggerFill();
    },

    triggerSolo(id) {
      engine?.triggerSolo(id);
    },

    triggerBreak() {
      engine?.triggerBreak();
    },

    returnToGroove() {
      engine?.returnToGroove();
    },

    nextChord() {
      engine?.nextChord();
    },

    lockChord(locked) {
      set({ chordLocked: locked });
      engine?.lockChord(locked);
    },
  };
});

// 供 Dock / 舞台代理复用的常量
export { MAX_CREATURES, SPECIES_META };
