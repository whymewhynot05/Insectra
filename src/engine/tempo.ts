/* ============================================================
   tempo.ts — 高 BPM 自适应复杂度（§3）+ 事件职责分层（§4）
   + 模板复杂度降级（§5）+ 快速声部并发限制（§7）
   + 单音规整（§9）。

   唯一速度复杂度控制器：所有声部 / Fill / 互动必须读取同一个
   TempoComplexityProfile，禁止各自维护分散的 BPM 阈值。
   ============================================================ */

import type { MusicalEvent, MusicalLayer } from "./types";

/** §3 统一速度复杂度 Profile */
export interface TempoComplexityProfile {
  /** support 层密度缩放（适度减少） */
  supportScale: number;
  /** ornament 层密度缩放（明显减少） */
  ornamentScale: number;
  /** Fill 概率 / 规模缩放 */
  fillScale: number;
  /** 互动强度缩放 */
  interactionScale: number;
  /** 高 BPM 全局感知网格（8=八分为主 / 12=三连 / 16=十六分） */
  preferredSubdivision: 8 | 12 | 16;
  /** 同时快速前景虫子上限 */
  maxForegroundCreatures: number;
  /** 同时快速声部（FastStream）上限 */
  maxFastStreams: number;
  /** Fill 最大长度（拍） */
  maxFillBeats: number;
  /** 互动修改比例上限（替代旧的固定 0.3） */
  maxInteractionMutation: number;
}

/** §3 参考实现：referenceBpm=120，ratio 随 sqrt(120/bpm) 收缩 */
export function buildTempoComplexityProfile(
  bpm: number,
  beatsPerBar: number
): TempoComplexityProfile {
  const referenceBpm = 120;
  const ratio = Math.max(0.55, Math.min(1.15, Math.sqrt(referenceBpm / bpm)));

  return {
    supportScale: ratio,
    ornamentScale: ratio * ratio,

    fillScale: ratio * ratio,
    interactionScale: ratio,

    preferredSubdivision: bpm >= 170 ? 8 : bpm >= 145 ? 12 : 16,

    maxForegroundCreatures: bpm >= 170 ? 1 : 2,

    maxFastStreams: bpm >= 160 ? 1 : 2,

    maxFillBeats:
      bpm >= 170
        ? Math.min(2, beatsPerBar)
        : bpm >= 145
          ? Math.min(3, beatsPerBar)
          : beatsPerBar,

    maxInteractionMutation: bpm >= 180 ? 0.12 : bpm >= 155 ? 0.18 : 0.25,
  };
}

// ---------- §5 生成前完整模板复杂度（禁止逐音 rng 抽稀） ----------

export type PhraseComplexity = "minimal" | "normal" | "dense";

/**
 * §5 模板降级：按事件职责整层取舍，确定性、不使用 rng。
 * - dense：完整 Pattern；
 * - normal：去掉 ornament（Ghost / 装饰趋近 / 额外切分）；
 * - minimal：只保留 foundation + 落在整拍/重音上的 support
 *   （Bass=完整短 Riff 保根音；Drum=Kick+Snare 骨架；
 *     Chord=完整持续和弦或成对 Stab；Lead=一个完整动机片段）。
 * leadFragment=true 时 minimal 退化为「首小节完整动机片段」。
 */
export function applyPhraseComplexity<T extends { offsetBeats: number; accent: boolean; layer?: MusicalLayer }>(
  notes: T[],
  complexity: PhraseComplexity,
  beatsPerBar: number,
  leadFragment = false
): T[] {
  if (complexity === "dense") return notes;
  const keep = notes.filter((n) => {
    const layer = n.layer ?? "support";
    if (layer === "foundation") return true;
    if (complexity === "normal") return layer === "support";
    // minimal
    if (leadFragment) return n.offsetBeats < beatsPerBar - 1e-9; // 一个完整动机片段
    const onBeat = Math.abs(n.offsetBeats - Math.round(n.offsetBeats)) < 1e-9;
    return layer === "support" && (n.accent || onBeat);
  });
  return keep;
}

// ---------- §7 快速声部检测与并发限制 ----------

export interface FastStreamInfo {
  creatureId: string;
  role: MusicalEvent["role"];
  startBeat: number;
  endBeat: number;
  subdivision: 8 | 12 | 16 | 24;
  /** 平均每小节 onset 数 */
  eventRate: number;
}

/** 快速声部阈值：≥8 音/小节（持续整个乐句即视为快速流） */
export const FAST_STREAM_NOTES_PER_BAR = 8;

/**
 * 检测乐句音符是否构成快速流（≥8 音/小节）。
 * 输入为相对乐句音符（offsetBeats 相对乐句起点）。
 */
export function isFastStreamNotes(
  notes: readonly { offsetBeats: number }[],
  lengthBars: number
): boolean {
  if (lengthBars <= 0) return false;
  return notes.length / lengthBars >= FAST_STREAM_NOTES_PER_BAR;
}

// ---------- §9 单音事件规整（Bass / Lead / 单音 Synth） ----------

/**
 * 单声部重叠治理：前一音截止于下一音开始前 minimumGapBeats。
 * 只用于单音乐器（bass / lead）；Pad / Harmony Bed 禁止应用。
 */
export function normalizeMonophonicEvents(
  events: MusicalEvent[],
  minimumGapBeats = 0.03
): MusicalEvent[] {
  const sorted = [...events].sort((a, b) => a.startBeat - b.startBeat);

  for (let i = 0; i < sorted.length - 1; i++) {
    const current = sorted[i];
    const next = sorted[i + 1];

    const maxEnd = next.startBeat - minimumGapBeats;

    current.durationBeats = Math.max(
      0.05,
      Math.min(current.durationBeats, maxEnd - current.startBeat)
    );
  }

  return sorted;
}

// ---------- §4 事件职责推断（鼓件 / 通用） ----------

/** 鼓件职责：Kick/Snare 骨架=foundation；Hat/Ride=support；Ghost/Fill/Tom/Crash=ornament */
export function drumPieceLayer(piece: number, accent: boolean): MusicalLayer {
  if (piece === 36) return "foundation"; // kick
  if (piece === 38 || piece === 39) return accent ? "foundation" : "ornament"; // snare 骨架 / ghost
  if (piece === 42 || piece === 46 || piece === 44) return "support"; // hats / ride 类
  return "ornament"; // tom / crash / fill
}
