/* ============================================================
   harmonyPlan.ts — HarmonyPlan：统一调性与和声时间线（§9）
   所有声部共享当前和弦 / 下一和弦 / 稳定音 / 色彩音 / 趋近音。
   User-Control 支持 nextChord / lockChord（在合法边界生效）。
   ============================================================ */

import type { StyleProfile } from "./style";

export interface HarmonySlot {
  bar: number;
  rootPc: number;
  chordPcs: number[]; // 含延伸音
  scalePcs: number[];
  label: string;
}

const NOTE_PC: Record<string, number> = {
  C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5,
  "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11,
};

export function keyToPc(key: string): number {
  return NOTE_PC[key] ?? 0;
}

/** 和弦符号 → (相对调性根音的 rootPc 偏移, chordTones 相对和弦根音, scale) */
interface ChordDef {
  degreeOffset: number;
  tones: number[]; // 相对和弦根音的和弦音（含延伸）
  scale: number[]; // 相对和弦根音的音阶
  label: string;
}

const CHORD_DEFS: Record<string, ChordDef> = {
  // rock：power/triad
  I: { degreeOffset: 0, tones: [0, 7, 12], scale: [0, 2, 3, 5, 7, 9, 10], label: "I" },
  bVII: { degreeOffset: 10, tones: [0, 7, 12], scale: [0, 2, 3, 5, 7, 9, 10], label: "bVII" },
  IV: { degreeOffset: 5, tones: [0, 7, 12], scale: [0, 2, 3, 5, 7, 9, 10], label: "IV" },
  // bebop：七和弦 + 延伸
  IIm7: { degreeOffset: 2, tones: [0, 3, 7, 10, 14], scale: [0, 2, 3, 5, 7, 9, 10], label: "IIm7" },
  V7: { degreeOffset: 7, tones: [0, 4, 7, 10, 14], scale: [0, 2, 4, 5, 7, 9, 10], label: "V7" },
  Imaj7: { degreeOffset: 0, tones: [0, 4, 7, 11, 14], scale: [0, 2, 4, 5, 7, 9, 11], label: "Imaj7" },
};

export interface HarmonyPlan {
  key: string;
  keyPc: number;
  scaleName: string;
  /** 循环槽（未锁定时按小节推进） */
  cycle: ChordDef[];
  barsPerSlot: number;
}

export function buildHarmonyPlan(key: string, style: StyleProfile): HarmonyPlan {
  const cycle = style.chordVocabulary.map((id) => CHORD_DEFS[id] ?? CHORD_DEFS.I);
  return {
    key,
    keyPc: keyToPc(key),
    scaleName: style.id === "bebop" ? "major/bebop" : "dorian/rock",
    cycle,
    barsPerSlot: Math.max(1, Math.round(style.harmonicRhythm / 4)),
  };
}

/** 计算某小节的和声槽（锁定时 offset 固定） */
export function harmonySlotAt(
  plan: HarmonyPlan,
  bar: number,
  slotOffset: number
): HarmonySlot {
  const idx =
    (((Math.floor(bar / plan.barsPerSlot) + slotOffset) % plan.cycle.length) +
      plan.cycle.length) %
    plan.cycle.length;
  const def = plan.cycle[idx];
  const rootPc = (plan.keyPc + def.degreeOffset) % 12;
  return {
    bar,
    rootPc,
    chordPcs: def.tones.map((t) => (rootPc + t) % 12),
    scalePcs: def.scale.map((t) => (rootPc + t) % 12),
    label: `${plan.key} ${def.label}`,
  };
}

/** 下一和弦（趋近目标） */
export function nextSlot(plan: HarmonyPlan, bar: number, slotOffset: number): HarmonySlot {
  return harmonySlotAt(plan, bar + plan.barsPerSlot, slotOffset);
}
