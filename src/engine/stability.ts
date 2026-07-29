/* ============================================================
   stability.ts — 稳定度指标与回收策略（§11）
   八项 StabilityMetrics + 聚合 stability(0..1)；
   稳定度下降时按 §11.3 输出渐进回收调制量。
   ============================================================ */

import type { MusicalEvent, StabilityMetrics } from "./types";

export interface GroupWindowStats {
  /** 最近窗口内的音乐事件 */
  events: MusicalEvent[];
  /** 窗口长度（beat） */
  windowBeats: number;
  beatsPerBar: number;
  /** 窗口起始 beat（用于计算网格对齐） */
  windowStartBeat: number;
  /** 最近窗口内的打断次数 */
  interruptions: number;
  /** 最近窗口内的新动机数 */
  newMotifs: number;
}

function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

/** §11.2 八项指标 */
export function computeMetrics(s: GroupWindowStats): StabilityMetrics {
  const steps = Math.max(1, Math.round(s.windowBeats / 0.25));
  const onsets = s.events.length;
  const onsetSteps = new Set<number>();
  const voices = new Set<string>();
  let offGrid = 0;
  let offHeartbeat = 0;

  for (const e of s.events) {
    voices.add(e.creatureId);
    const rel = e.startBeat - s.windowStartBeat;
    onsetSteps.add(Math.round(rel / 0.25));
    // phaseDispersion：起点偏离 16 分网格（三连音 / 自由漂移会抬高）
    const sixteenthErr = Math.abs(rel / 0.25 - Math.round(rel / 0.25));
    if (sixteenthErr > 0.01) offGrid++;
    // heartbeatDeviation：重音事件是否落在共同脉冲（每小节节拍点，尤其 1、3 拍）
    const beatInBar = ((rel % s.beatsPerBar) + s.beatsPerBar) % s.beatsPerBar;
    const onPulse =
      Math.abs(beatInBar - Math.round(beatInBar)) < 0.01 && Math.round(beatInBar) % 2 === 0;
    if (e.velocity >= 95 && !onPulse) offHeartbeat++;
  }

  // harmonicTension：窗口内非打击音高使用的 pitch-class 数量（>6 视为张力升高）
  const pcs = new Set<number>();
  for (const e of s.events) {
    if (e.role === "percussion") continue;
    for (const n of e.midiNotes) pcs.add(((n % 12) + 12) % 12);
  }

  const silenceSteps = Math.max(0, steps - onsetSteps.size);

  return {
    activeVoiceCount: voices.size,
    rhythmicDensity: clamp01(onsets / (steps * 0.6)), // 每步 0.6 个 onset = 满密度
    phaseDispersion: onsets ? clamp01(offGrid / onsets) : 0,
    heartbeatDeviation: onsets ? clamp01(offHeartbeat / Math.max(1, onsets * 0.5)) : 0,
    interruptionStreak: clamp01(s.interruptions / 6),
    silenceRatio: clamp01(silenceSteps / steps),
    harmonicTension: clamp01((pcs.size - 6) / 6),
    noveltyRatio: clamp01(
      s.newMotifs / Math.max(1, s.windowBeats / s.beatsPerBar) / 2
    ),
  };
}

/**
 * 聚合稳定度 0..1（§11：大部分时间 Groove，偶尔到边缘再回来）。
 * 高密度、相位散乱、偏离心跳、连续打断、和声张力、过高新颖度、
 * 过度拥挤和完全没有留白都会压低稳定度。
 */
export function aggregateStability(m: StabilityMetrics): number {
  const densityHigh = clamp01((m.rhythmicDensity - 0.42) / 0.5);
  const noAir = clamp01((0.12 - m.silenceRatio) / 0.12);
  const crowd = clamp01((m.activeVoiceCount - 4) / 4);
  const instability =
    0.24 * densityHigh +
    0.12 * m.phaseDispersion +
    0.16 * m.heartbeatDeviation +
    0.14 * m.interruptionStreak +
    0.1 * m.harmonicTension +
    0.1 * m.noveltyRatio +
    0.1 * noAir +
    0.1 * crowd;
  return clamp01(1 - instability);
}

/** §11.3 回收调制量。stability < 0.6 开始介入，越低越强 */
export interface RecoveryMods {
  /** 心跳吸引力加成（拉回共同落点） */
  heartbeatPull: number;
  /** 背景虫发声概率缩放 */
  backgroundVoiceScale: number;
  /** 同时发声上限（最多收紧到 4） */
  maxVoices: number;
  /** 新动机生成率缩放 */
  newMotifScale: number;
  /** 重复/回应概率加成 */
  repeatBoost: number;
  /** 留白 / 乐句结束概率加成 */
  restBoost: number;
}

export function recoveryMods(stability: number): RecoveryMods {
  const s = clamp01((0.6 - stability) / 0.5);
  return {
    heartbeatPull: s,
    backgroundVoiceScale: 1 - 0.7 * s,
    maxVoices: Math.max(4, Math.round(8 - 4 * s)),
    newMotifScale: 1 - 0.75 * s,
    repeatBoost: 1 + 1.6 * s,
    restBoost: 1 + 2.2 * s,
  };
}

