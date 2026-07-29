/* ============================================================
   INSECTRA — Tone.Transport 调度核心（方案 §16.3 / §19）
   - play 时启动 Transport；16 分音符 repeat 回调内调用
     engine.advance(beat) 取 JamFrame；
   - musicalEvents 以 transport tick 精度触发到对应物种 synth
     （tick 相对换算天然覆盖三连音网格位置，BPM 实时变化安全）；
   - velocity → 音量，durationBeats → 时值；
   - BPM / 拍号变化实时生效；
   - 绝不依赖 requestAnimationFrame / React setState 做调度；
     store 快照经 onSnapshot 钩子以 ~4Hz 节流回写。
   构建/SSR 安全：createScheduler() 在 boot() 后才被调用。
   ============================================================ */

import * as Tone from "tone";
import type {
  JamEngineAPI,
  JamFrame,
  JamSnapshot,
} from "@/engine/types";
import type { Heartbeat } from "./heartbeat";
import type { AudioBackendRouter } from "./AudioBackendRouter";
import { toPerformanceEvent as normalizePerformanceEvent } from "@/engine/types";

export interface SchedulerHooks {
  /** 每个 16 分帧（含 relationshipEvents，用于气泡）。不得在此 setState 高频数据。 */
  onFrame?(frame: JamFrame): void;
  /** ~4Hz 节流的引擎快照回写 */
  onSnapshot?(snapshot: JamSnapshot): void;
}

export interface JamScheduler {
  /** 启动/继续 Transport（pause 保留位置可继续） */
  start(): void;
  /** 暂停 Transport，保留当前位置 */
  stop(): void;
  setBpm(bpm: number): void;
  setTimeSignature(ts: [number, number]): void;
  /** 强制重发 mixer 状态（voice 重建后调用，防止新 voice 丢失音量/静音设置） */
  refreshMixer(): void;
  dispose(): void;
}

/** 每虫 mixer 视图（user mixer 以 store 为真源，arrangementGain 来自引擎快照） */
export interface MixerView {
  id: string;
  volumeDb?: number;
  muted?: boolean;
  soloed?: boolean;
  /** §21 编曲增益（快照 CreatureView.arrangementGain，缺失时 1） */
  arrangementGain?: number;
}

export interface SchedulerOptions {
  engine: JamEngineAPI;
  heartbeat: Heartbeat;
  audioRouter: AudioBackendRouter;
  /** 返回当前所有虫子的 mixer 状态（volumeDb/muted/soloed）；每帧调用 */
  getMixerViews?(): MixerView[];
  hooks: SchedulerHooks;
  bpm: number;
  timeSignature: [number, number];
}

/** 快照回写间隔（秒，audio clock）：4Hz */
const SNAPSHOT_INTERVAL_SEC = 0.25;

/** §21 safetyGain：按 activeVoiceCount 的全局软压（Limiter 之前的音乐性安全）。
    voices ≤4 → 1；4<n≤8 → 线性降到 0.85；>8 → 0.8。 */
export function safetyGainFor(activeVoiceCount: number): number {
  if (activeVoiceCount <= 4) return 1;
  if (activeVoiceCount <= 8) return 1 - (0.15 * (activeVoiceCount - 4)) / 4;
  return 0.8;
}

export function createScheduler(opts: SchedulerOptions): JamScheduler {
  const transport = Tone.getTransport();
  transport.bpm.value = opts.bpm;
  transport.timeSignature = opts.timeSignature;

  let repeatId: number | null = null;
  let lastSnapshotAudioTime = -Infinity;
  let lastMixerSig = "";
  let lastActiveVoiceCount = 0;

  /** mixer 下发（§20/§21）：仅在状态变化时写 voice，solo 时非 solo 声部全部静音；
      三层增益 user × arrangement × safety 经 voice mixer Gain 下发；
      心跳不走 mixer，不受影响。 */
  const applyMixer = (): void => {
    if (!opts.getMixerViews) return;
    const views = opts.getMixerViews();
    const safetyGain = safetyGainFor(lastActiveVoiceCount);
    const sig = JSON.stringify(
      views.map((v) => [
        v.id,
        v.volumeDb ?? 0,
        v.muted ?? false,
        v.soloed ?? false,
        v.arrangementGain ?? 1,
        safetyGain,
        opts.audioRouter.hasVoice(v.id),
      ])
    );
    if (sig === lastMixerSig) return;
    lastMixerSig = sig;
    const anySolo = views.some((v) => v.soloed ?? false);
    for (const v of views) {
      if (!opts.audioRouter.hasVoice(v.id)) continue;
      opts.audioRouter.setCreatureGain(v.id, v.volumeDb ?? 0);
      opts.audioRouter.setCreatureMuted(
        v.id,
        (v.muted ?? false) || (anySolo && !(v.soloed ?? false))
      );
      opts.audioRouter.setCreatureArrangementGain(v.id, v.arrangementGain ?? 1);
      opts.audioRouter.setCreatureSafetyGain(v.id, safetyGain);
    }
  };

  const step = (time: number): void => {
    // 以 transport tick 为唯一时间真源：pause/resume、BPM 变化都安全
    const ticks = transport.ticks;
    // beat 对齐到 16 分网格（repeat 触发点本就在网格上，取整仅防抖）
    const beat = Math.round((ticks / transport.PPQ) * 4) / 4;

    const frame = opts.engine.advance(beat);

    // 音乐事件 → 物种 synth（tick 精度；三连音位置 = 非 0.25 倍数的
    // startBeat 通过 tick 换算落到精确 transport 时间）
    if (frame.musicalEvents) {
      for (const ev of frame.musicalEvents) {
        if (!opts.audioRouter.hasVoice(ev.creatureId) || !ev.midiNotes || ev.midiNotes.length === 0) continue;
        const deltaBeats = ev.startBeat - beat;
        if (deltaBeats < -0.26) continue; // 已过期的事件不再补发
        const evTicks = Math.max(ticks, Math.round(ticks + deltaBeats * transport.PPQ));
        transport.scheduleOnce((t) => {
          opts.audioRouter.schedule(normalizePerformanceEvent(ev), {
            bpm: transport.bpm.value,
            timeSignature: opts.timeSignature,
            targetTime: t,
          });
        }, `${evTicks}i`);
      }
    }

    // 心跳可听度跟随环境（模式 / 强度 / 稳定度）
    if (frame.environmentState) {
      opts.heartbeat.update({
        heartbeatMode: frame.environmentState.heartbeatMode ?? "internal-only",
        heartbeatStrength: frame.environmentState.heartbeatStrength ?? 0.5,
        stability: frame.environmentState.stability ?? 0.8,
      });
    }

    // §21 safetyGain 输入：活跃声部数（来自本帧稳定度指标）
    if (frame.stabilityMetrics && typeof frame.stabilityMetrics.activeVoiceCount === "number") {
      lastActiveVoiceCount = frame.stabilityMetrics.activeVoiceCount;
    }

    // mixer 状态（音量 / mute / solo / 编曲增益 / 安全软压）下发到各声部 voice
    applyMixer();

    opts.hooks.onFrame?.(frame);

    // ~4Hz 节流快照（audio clock 驱动，不走 rAF/setInterval）
    if (time - lastSnapshotAudioTime >= SNAPSHOT_INTERVAL_SEC) {
      lastSnapshotAudioTime = time;
      opts.hooks.onSnapshot?.(opts.engine.getSnapshot());
    }
  };

  return {
    start() {
      if (repeatId === null) {
        repeatId = transport.scheduleRepeat(step, "16n");
      }
      if (transport.state !== "started") {
        transport.start();
      }
    },
    stop() {
      transport.pause(); // 保留位置，可继续
    },
    setBpm(bpm) {
      transport.bpm.rampTo(bpm, 0.1); // 实时平滑生效
    },
    setTimeSignature(ts) {
      transport.timeSignature = ts;
    },
    refreshMixer() {
      lastMixerSig = ""; // 使签名比对失效，立即全量重发
      applyMixer();
    },
    dispose() {
      if (repeatId !== null) {
        transport.clear(repeatId);
        repeatId = null;
      }
      transport.stop();
    },
  };
}
