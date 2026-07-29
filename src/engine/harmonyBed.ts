/* ============================================================
   harmonyBed.ts — Harmony Bed 持续和弦铺底（§10—§13）
   - Chord 虫新职责：harmonic-bed / comping / rhythmic-stab / color；
   - 直接从 Harmony Plan 的 Slot 生成持续和弦（duration = slot×0.92 留缝）；
   - ≥3 个不同音高；Bass 承担根音时可省略低根音；
   - chooseClosestVoicing 最小声部移动（跨 slot 平滑）；
   - Bed 属于 foundation：不被密度治理/整小节休息删除；
     Break/Drop 只能由 Section Plan 显式降级（Drone/减音数/降音量）。
   音域：契约（verifier v1 C9）chord 音域为 MIDI 48—72，
   落子 §12 建议区间 48—76 之内，取交集 48—72。
   ============================================================ */

import type { ChordFunction } from "./types";
import type { HarmonySlot } from "./harmonyPlan";

export type { ChordFunction };

/** §11 ArrangementDirector 每段分配 */
export interface HarmonyBedAssignment {
  ownerCreatureId?: string;
  secondaryChordCreatureIds: string[];
}

/** §10 Bed 事件（渲染为 MusicalEvent 前的中间形态） */
export interface HarmonyBedEvent {
  startBeat: number;
  durationBeats: number;
  pitches: number[];
  velocity: number;
}

/** §12 建议音域 48—76 与契约 chord 音域 48—72 的交集 */
export const BED_RANGE = { lo: 48, hi: 72 } as const;

/** voicing 距离：对齐逐音求和（短列以末音延伸） */
export function voicingDistance(a: number[], b: number[]): number {
  if (a.length === 0 || b.length === 0) return 96;
  const n = Math.max(a.length, b.length);
  let d = 0;
  for (let i = 0; i < n; i++) {
    d += Math.abs(a[Math.min(i, a.length - 1)] - b[Math.min(i, b.length - 1)]);
  }
  return d;
}

/** §12 从多个转位候选中选择移动最小者 */
export function chooseClosestVoicing(
  previous: number[] | undefined,
  candidates: number[][]
): number[] {
  if (candidates.length === 0) return [];
  if (!previous || previous.length === 0) return candidates[0];
  return candidates.reduce((best, candidate) =>
    voicingDistance(previous, candidate) < voicingDistance(previous, best)
      ? candidate
      : best
  );
}

function pcOf(midi: number): number {
  return ((midi % 12) + 12) % 12;
}

/** 把 pc 放置到 ≥from 的最近音高 */
function placePc(pc: number, from: number): number {
  let v = from;
  while (pcOf(v) !== pc) v++;
  return v;
}

export interface VoicingCandidateOptions {
  /** Bass 已承担根音：附加「省略低根音」候选 */
  bassCoversRoot: boolean;
  /** Return / 高能量段：完整 4 音 voicing */
  fullVoicing: boolean;
  /** Break/Drop 显式降级：root+fifth Drone（Section Plan 决定） */
  drone: boolean;
}

/**
 * 候选 voicing 生成：转位 × 起始高度；保证 ≥3 个不同音高
 * （power chord 用高八度 doubling 补足）；全部落在 BED_RANGE 内。
 */
export function buildVoicingCandidates(
  slot: HarmonySlot,
  opts: VoicingCandidateOptions
): number[][] {
  const { lo, hi } = BED_RANGE;
  if (opts.drone) {
    // Break Drone：root + fifth 双音（显式降级，非随机删除）
    const out: number[][] = [];
    for (const base of [lo, lo + 7]) {
      const r = placePc(slot.rootPc, base);
      let f = placePc((slot.rootPc + 7) % 12, r);
      while (f <= r) f += 12;
      if (r >= lo && f <= hi) out.push([r, f]);
    }
    return out;
  }

  // 有序 chord pcs：root 优先，其余按相对根音距离
  const uniq: number[] = [];
  for (const pc of slot.chordPcs) if (!uniq.includes(pc)) uniq.push(pc);
  if (!uniq.includes(slot.rootPc)) uniq.unshift(slot.rootPc);
  const ordered = [
    slot.rootPc,
    ...uniq
      .filter((p) => p !== slot.rootPc)
      .sort(
        (a, b) =>
          (((a - slot.rootPc) % 12) + 12) % 12 - (((b - slot.rootPc) % 12) + 12) % 12
      ),
  ];
  const want = opts.fullVoicing ? 4 : 3;

  const candidates: number[][] = [];
  const seen = new Set<string>();
  const pushCand = (notes: number[]) => {
    if (notes.length < 3) return;
    if (!notes.every((n) => n >= lo && n <= hi)) return;
    const key = notes.join(",");
    if (seen.has(key)) return;
    seen.add(key);
    candidates.push(notes);
  };

  for (let inv = 0; inv < ordered.length; inv++) {
    const order = [...ordered.slice(inv), ...ordered.slice(0, inv)];
    for (const base of [lo, lo + 6, lo + 12]) {
      const notes: number[] = [];
      let prev = -1;
      let ok = true;
      for (const pc of order) {
        let v = placePc(pc, base);
        while (v <= prev) v += 12;
        if (v > hi) {
          ok = false;
          break;
        }
        notes.push(v);
        prev = v;
      }
      if (!ok || notes.length === 0) continue;
      // 补足到 want 个不同音高：高八度 doubling（根音/五音优先）
      for (let k = 0; notes.length < want && k < 8; k++) {
        const src = notes[k % notes.length];
        const up = src + 12 * (Math.floor(k / notes.length) + 1);
        if (up > hi) continue;
        if (!notes.includes(up)) {
          notes.push(up);
          notes.sort((a, b) => a - b);
        }
      }
      pushCand(notes);
      // §12：Bass 承担根音时，Pad 可省略低根音（保持 ≥3 音）
      if (opts.bassCoversRoot && notes.length >= 3 && pcOf(notes[0]) === slot.rootPc) {
        const rest = notes.slice(1);
        if (rest.length >= 3) {
          pushCand(rest);
        } else {
          const top = rest[rest.length - 1] + 12;
          if (top <= hi && !rest.includes(top)) pushCand([...rest, top]);
        }
      }
    }
  }
  return candidates;
}

export interface HarmonyBedGenOptions {
  slot: HarmonySlot;
  /** slot 起始 beat（事件从 slot 边界发声） */
  startBeat: number;
  /** slot 时长（拍）：durationBeats = slot × 0.92 留缝 */
  slotDurationBeats: number;
  previousVoicing?: number[];
  bassCoversRoot: boolean;
  drone: boolean;
  fullVoicing: boolean;
  velocity: number;
}

/** §10 每个 Harmony Slot 生成一个持续和弦事件 */
export function generateHarmonyBed(opts: HarmonyBedGenOptions): {
  event: HarmonyBedEvent;
  voicing: number[];
} {
  let candidates = buildVoicingCandidates(opts.slot, opts);
  if (candidates.length === 0) {
    // 兜底：根音 + 五音 + 高八度（必在音域内）
    const r = placePc(opts.slot.rootPc, BED_RANGE.lo + 4);
    candidates = [[r, r + 7, r + 12].filter((n) => n <= BED_RANGE.hi)];
  }
  const voicing = chooseClosestVoicing(opts.previousVoicing, candidates);
  return {
    event: {
      startBeat: opts.startBeat,
      durationBeats: Math.max(0.25, opts.slotDurationBeats * 0.92),
      pitches: voicing,
      velocity: opts.velocity,
    },
    voicing,
  };
}
