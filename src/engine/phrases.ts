/* ============================================================
   phrases.ts — PhraseEngine：每声部在乐句边界生成完整 Phrase（§10）
   70% 保留基础乐句身份 / 20% 小变奏 / 10% 新内容（§10）。
   声部关系（§11）：
   - Bass：当前和弦根音 → Kick Anchor → 自身 Riff → 下一和弦趋近
   - Chord：当前和弦 + Backbeat + Open Slot 互补
   - Lead：持续 Motif Phrase，有呼吸的留白
   ============================================================ */

import type { CreaturePreset, MusicalLayer, Species } from "./types";
import type { Rng } from "./prng";
import type { StyleProfile } from "./style";
import type { TempoComplexityProfile } from "./tempo";
import {
  STEPS_PER_BAR,
  stepToBeat,
  type GrooveBlueprint,
} from "./groove";
import type { HarmonySlot } from "./harmonyPlan";
import { clamp, pcInRange } from "./harmony";
import { quantizeBeats } from "./timeline";

/** 相对乐句音符（pitchOffset 相对和弦根音；drum 用 piece） */
export interface RelNote {
  offsetBeats: number;
  durationBeats: number;
  pitchOffset: number;
  velocity: number;
  accent: boolean;
  piece?: number; // drum 专用：GM 鼓件
  /** §4 事件职责：foundation / support / ornament（模板降级依据） */
  layer?: MusicalLayer;
}

export interface PhraseGenContext {
  rng: Rng;
  style: StyleProfile;
  groove: GrooveBlueprint;
  slot: HarmonySlot;
  nextSlot: HarmonySlot;
  lengthBars: number;
  beatsPerBar: number;
  energy: number; // 段落能量
  complexity: number;
  tension: number;
  densityScale: number; // 编曲目标密度（背景层 / Break 时降低）
  /** §3 统一速度复杂度 Profile（所有声部共享同一份） */
  tempo: TempoComplexityProfile;
  creature: CreaturePreset;
}

export const ROLE_REF: Record<Species, { lo: number; hi: number; ref: number }> = {
  drum: { lo: 36, hi: 49, ref: 36 },
  bass: { lo: 28, hi: 52, ref: 36 },
  chord: { lo: 48, hi: 72, ref: 52 },
  lead: { lo: 60, hi: 84, ref: 67 },
};

function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

/** 乐句长度（小节）：风格稳定度 × 乐句形态 */
export function phraseLengthFor(
  creature: CreaturePreset,
  style: StyleProfile,
  rng: Rng
): number {
  const base = style.phraseStabilityBars[creature.species];
  let len: number;
  switch (creature.phraseShape) {
    case "short-fragments":
      len = Math.max(1, base / 2);
      break;
    case "long-lines":
      len = base * 2;
      break;
    case "burst":
      len = 1;
      break;
    case "gradual":
      len = base * 1.5;
      break;
    case "sparse":
    case "dense":
      len = base;
      break;
  }
  if (creature.rhythmStructure === "cross-bar" && rng.chance(0.4)) len += 1;
  return Math.max(1, Math.min(8, Math.round(len)));
}

/** 当前和声下的音阶偏移（相对根音，升序） */
function scaleOffsets(slot: HarmonySlot): number[] {
  return slot.scalePcs
    .map((pc) => (((pc - slot.rootPc) % 12) + 12) % 12)
    .sort((a, b) => a - b);
}

function chordOffsets(slot: HarmonySlot): number[] {
  return slot.chordPcs
    .map((pc) => (((pc - slot.rootPc) % 12) + 12) % 12)
    .sort((a, b) => a - b);
}

// ==================== Bass（§11：根音 → Kick 锚 → Riff → 趋近） ====================

export function genBassPhrase(ctx: PhraseGenContext): RelNote[] {
  const { rng, style, groove, slot, nextSlot, lengthBars, beatsPerBar } = ctx;
  const notes: RelNote[] = [];
  const walking = style.walking > 0.5;
  const push = (
    o: number,
    p: number,
    vel: number,
    accent: boolean,
    dur: number,
    layer: MusicalLayer = "support"
  ) =>
    notes.push({
      offsetBeats: quantizeBeats(o),
      durationBeats: quantizeBeats(Math.max(1 / 12, dur)),
      pitchOffset: p,
      velocity: Math.min(127, vel),
      accent,
      layer,
    });

  const grooveBarLen = groove.lengthBars;
  if (walking) {
    // walking：每拍一个音，和弦音 + 音阶经过音 + 换和弦前半音趋近
    const chord = chordOffsets(slot);
    const scale = scaleOffsets(slot);
    for (let bar = 0; bar < lengthBars; bar++) {
      const barStart = bar * beatsPerBar;
      const slotChange = (bar + 1) % 1 === 0; // 每小节末可能趋近下一和弦
      for (let b = 0; b < beatsPerBar; b++) {
        const accent = b === 0;
        let p: number;
        let layer: MusicalLayer = "support";
        if (accent) {
          p = 0;
          layer = "foundation"; // 小节头根音 = 和声底盘
        } else if (b === beatsPerBar - 1 && slotChange && rng.chance(style.approachTone)) {
          // 趋近下一和弦根音（半音下方）
          p = (((nextSlot.rootPc - slot.rootPc + 12) % 12) - 1 + 12) % 12;
          if (p > 6) p -= 12; // 走低半音
          layer = "ornament";
        } else if (rng.chance(0.55)) {
          p = rng.pick(chord);
          if (p === 0) layer = "foundation"; // 根音功能
        } else {
          p = rng.pick(scale);
        }
        push(barStart + b, p, accent ? 100 + rng.int(15) : 80 + rng.int(18), accent, 0.9, layer);
      }
    }
  } else {
    // rock riff：锁 kick 锚点 + 8 分根音推进
    const lock = style.grooveLock.bassKickLock;
    const anchorsPerBar: number[] = groove.kickAnchors
      .map((s) => s % STEPS_PER_BAR)
      .filter((v, i, a) => a.indexOf(v) === i);
    for (let bar = 0; bar < lengthBars; bar++) {
      const barStart = bar * beatsPerBar;
      const grooveBar = bar % grooveBarLen;
      // 1. kick 锚点根音（锁定）= foundation
      for (const s of anchorsPerBar) {
        const gStep = grooveBar * STEPS_PER_BAR + s;
        if (!groove.kickAnchors.includes(gStep)) continue;
        if (rng.chance(lock)) {
          push(barStart + stepToBeat(s, beatsPerBar), 0, 100 + rng.int(18), true, 0.45, "foundation");
        }
      }
      // 2. 8 分根音/五音推进（Riff 身份）：高 BPM 经 tempo.supportScale 收敛
      for (let b = 0; b < beatsPerBar; b += 0.5) {
        const onBeat = Math.abs(b - Math.round(b)) < 0.01;
        if (!onBeat && !rng.chance((0.35 + ctx.energy * 0.3) * ctx.tempo.supportScale)) continue;
        if (onBeat && rng.chance(0.25)) continue; // 已有锚点，避免过密
        const p = onBeat ? 0 : rng.chance(0.7) ? 0 : rng.pick([7, 12, 10]);
        push(
          barStart + b,
          p,
          onBeat ? 92 + rng.int(16) : 76 + rng.int(16),
          onBeat,
          0.4,
          onBeat ? "foundation" : "support" // 正拍根音 = Riff 底盘
        );
      }
      // 3. 换和弦前趋近 = ornament（高 BPM 明显收敛）
      if (bar === lengthBars - 1 && rng.chance((style.approachTone + 0.2) * ctx.tempo.ornamentScale)) {
        const target = (((nextSlot.rootPc - slot.rootPc + 12) % 12) - 1 + 12) % 12;
        push(
          barStart + beatsPerBar - 0.25,
          target > 6 ? target - 12 : target,
          85 + rng.int(15),
          false,
          0.22,
          "ornament"
        );
      }
    }
  }
  return dedupRel(notes);
}

// ==================== Chord（§11：和弦 + Backbeat/OpenSlot 互补） ====================

export function genChordPhrase(ctx: PhraseGenContext): RelNote[] {
  const { rng, style, groove, lengthBars, beatsPerBar } = ctx;
  const notes: RelNote[] = [];
  const comping = style.comping;
  const push = (o: number, dur: number, tension: boolean, accent: boolean, layer: MusicalLayer = "support") =>
    notes.push({
      offsetBeats: quantizeBeats(o),
      durationBeats: quantizeBeats(Math.max(0.25, dur)),
      pitchOffset: tension ? 99 : 0, // 99 = 渲染时加张力延伸音
      velocity: accent ? 86 + rng.int(18) : 62 + rng.int(18),
      accent,
      layer,
    });

  for (let bar = 0; bar < lengthBars; bar++) {
    const barStart = bar * beatsPerBar;
    const grooveBar = bar % groove.lengthBars;
    // 长和弦底：小节头（低 comping 时为主）= foundation 持续和声
    if (rng.chance(0.75 - comping * 0.45)) {
      push(barStart, beatsPerBar * rng.range(0.6, 1), rng.chance(ctx.tension * 0.4), true, "foundation");
    }
    // backbeat stab（与 snare 互补）= support comping
    for (const s of groove.backbeatAnchors) {
      if (Math.floor(s / STEPS_PER_BAR) !== grooveBar) continue;
      if (rng.chance(style.grooveLock.chordSlotLock * 0.75 * ctx.tempo.supportScale)) {
        push(barStart + stepToBeat(s % STEPS_PER_BAR, beatsPerBar), 0.3, false, false, "support");
      }
    }
    // open slot / 切分 stab（comping 主体）= ornament 额外切分，高 BPM 明显收敛
    const slots = comping > 0.4 ? groove.syncopationSlots : [];
    for (const s of slots) {
      if (Math.floor(s / STEPS_PER_BAR) !== grooveBar) continue;
      if (rng.chance(comping * 0.55 * ctx.tempo.ornamentScale)) {
        push(
          barStart + stepToBeat(s % STEPS_PER_BAR, beatsPerBar),
          rng.range(0.25, 0.6),
          rng.chance(ctx.tension * 0.5 + comping * 0.2),
          false,
          "ornament"
        );
      }
    }
    // rock 时也加一点 open slot stab = ornament
    if (comping <= 0.4 && rng.chance(0.3 * ctx.tempo.ornamentScale)) {
      const openSteps: number[] = [];
      for (let s = 0; s < STEPS_PER_BAR; s += 2) {
        if (groove.openSlots[(grooveBar * STEPS_PER_BAR + s) % groove.openSlots.length]) {
          openSteps.push(s);
        }
      }
      if (openSteps.length > 0) {
        push(
          barStart + stepToBeat(rng.pick(openSteps), beatsPerBar),
          0.35,
          false,
          false,
          "ornament"
        );
      }
    }
  }
  return dedupRel(notes);
}

// ==================== Lead（§11：持续 Motif Phrase + 呼吸留白） ====================

export function genLeadPhrase(ctx: PhraseGenContext): RelNote[] {
  const { rng, style, slot, lengthBars, beatsPerBar, creature } = ctx;
  const notes: RelNote[] = [];
  const scale = scaleOffsets(slot);
  const chord = chordOffsets(slot);
  const tri =
    creature.rhythmStructure === "triplet" || rng.chance(style.tripletBias * 0.7);
  // §3/§6：高 BPM 全局感知网格收敛（preferredSubdivision 8/12/16）
  const subdiv = tri
    ? 1 / 3 // 八分三连（≈ 八分网格密度）
    : ctx.tempo.preferredSubdivision === 16
      ? 0.25
      : ctx.tempo.preferredSubdivision === 12
        ? 1 / 3
        : 0.5;

  const shapeDensity =
    creature.phraseShape === "dense"
      ? 0.62
      : creature.phraseShape === "sparse"
        ? 0.3
        : creature.phraseShape === "burst"
          ? 0.55
          : 0.45;
  const density = clamp01(
    shapeDensity * (0.6 + ctx.energy * 0.5) * (0.6 + ctx.complexity * 0.6)
  );

  let cur = rng.pick(chord.length > 0 ? chord : scale);
  const totalBeats = lengthBars * beatsPerBar;
  let o = 0;
  let gapLeft = 0;
  while (o < totalBeats - 1e-9) {
    if (gapLeft > 0) {
      gapLeft -= subdiv;
      o += subdiv;
      continue;
    }
    if (rng.chance(density)) {
      const onBeat = Math.abs(o - Math.round(o)) < 0.05;
      const accent = onBeat && rng.chance(0.5);
      // 半音趋近：目标音前低半音 = ornament（高 BPM 经 ornamentScale 收敛）
      if (rng.chance(style.approachTone * 0.5 * ctx.tempo.ornamentScale) && o >= 1 / 6) {
        notes.push({
          offsetBeats: quantizeBeats(o - 1 / 12),
          durationBeats: 1 / 12,
          pitchOffset: cur - 1,
          velocity: 58 + rng.int(18),
          accent: false,
          layer: "ornament",
        });
      }
      notes.push({
        offsetBeats: quantizeBeats(o),
        durationBeats: quantizeBeats(subdiv * 0.95),
        pitchOffset: cur,
        velocity: accent ? 100 + rng.int(20) : 76 + rng.int(20),
        accent,
        layer: "support", // lead 前景乐句主体 = support
      });
      cur = stepInScale(cur, scale, rng);
      // 乐句呼吸：小句后留白（Lead 留白比例 20%—70%）
      if (rng.chance(0.3)) gapLeft = subdiv * (2 + rng.int(7));
    }
    o += subdiv;
  }
  return dedupRel(notes);
}

function stepInScale(cur: number, scale: readonly number[], rng: Rng): number {
  let idx = 0;
  let best = Infinity;
  for (let i = 0; i < scale.length; i++) {
    const d = Math.abs(scale[i] - (((cur % 12) + 12) % 12));
    if (d < best) {
      best = d;
      idx = i;
    }
  }
  const step = rng.pick([-2, -1, -1, 1, 1, 2]);
  idx = (idx + step + scale.length * 2) % scale.length;
  return scale[idx] + (cur >= 12 && rng.chance(0.25) ? 12 : 0);
}

function dedupRel(notes: RelNote[]): RelNote[] {
  const seen = new Set<string>();
  const out: RelNote[] = [];
  for (const n of notes.sort((a, b) => a.offsetBeats - b.offsetBeats)) {
    const key = `${n.offsetBeats.toFixed(4)}|${n.pitchOffset}|${n.piece ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(n);
  }
  return out;
}

/** 小变奏：在保留身份的前提下改 10%—20%（§10） */
export function varyRelNotes(
  prev: RelNote[],
  ctx: PhraseGenContext,
  lengthBeats: number
): RelNote[] {
  const { rng } = ctx;
  const notes = prev.map((n) => ({ ...n }));
  const edits = Math.max(1, Math.round(notes.length * 0.15));
  for (let i = 0; i < edits && notes.length > 1; i++) {
    const kind = rng.pick(["drop", "add", "move", "accent"] as const);
    if (kind === "drop") {
      notes.splice(rng.int(notes.length), 1);
    } else if (kind === "move") {
      const n = notes[rng.int(notes.length)];
      n.offsetBeats = quantizeBeats(
        Math.min(lengthBeats - 1 / 12, Math.max(0, n.offsetBeats + rng.pick([-0.25, 0.25])))
      );
    } else if (kind === "accent") {
      const n = notes[rng.int(notes.length)];
      n.accent = !n.accent;
      n.velocity = Math.min(127, n.velocity + (n.accent ? 15 : -10));
    } else {
      const n = notes[rng.int(notes.length)];
      notes.push({
        ...n,
        offsetBeats: quantizeBeats(n.offsetBeats + 0.25),
        velocity: Math.max(40, n.velocity - 20),
        accent: false,
      });
    }
  }
  return dedupRel(notes);
}

/** 把 RelNote 渲染为绝对音高（音域内，吸附当前和声） */
export function realizePitch(
  species: Species,
  slot: HarmonySlot,
  pitchOffset: number,
  snapToKey = false
): number {
  const r = ROLE_REF[species];
  const base = pcInRange(slot.rootPc, r.ref, r.lo, r.hi);
  let pitch = clamp(base + pitchOffset, r.lo, r.hi);
  if (snapToKey) {
    // 吸附到当前和弦音/音阶内最近的合法 pitch class
    const legal = new Set([...slot.chordPcs, ...slot.scalePcs]);
    const pc = ((pitch % 12) + 12) % 12;
    if (!legal.has(pc)) {
      let best = pitch;
      let bestDist = 99;
      for (const lp of legal) {
        const d = Math.min((lp - pc + 12) % 12, (pc - lp + 12) % 12);
        if (d < bestDist) {
          bestDist = d;
          best = pitch + (((lp - pc + 6) % 12) + 12) % 12 - 6;
        }
      }
      pitch = clamp(best, r.lo, r.hi);
    }
  }
  return pitch;
}

// ==================== §18.8 Phrase Grammar ====================

export type { PhraseStage } from "./tonal";
import type { PhraseStage } from "./tonal";

/** 乐句阶段：Opening / Development / Climax / Ending（所有旋律声部统一，§18.8） */
export function phraseStageAt(offsetBeats: number, totalBeats: number): PhraseStage {
  const t = offsetBeats / Math.max(1e-9, totalBeats);
  return t < 0.25 ? "opening" : t < 0.6 ? "development" : t < 0.85 ? "climax" : "ending";
}

/**
 * §18.8 各角色用自己的 Phrase Grammar 解释四个阶段：
 * - Bass：Ending 落向当前或下一和弦根音；
 * - Chord：Ending 减少张力并准备下一和弦；
 * - Lead：Opening 落和弦音，Ending 解决到和弦音 / 下一目标。
 * 只向调内/和弦音收敛，确定性走 rng 流。
 */
export function applyPhraseGrammar(
  notes: RelNote[],
  species: Species,
  slot: HarmonySlot,
  nextSlot: HarmonySlot,
  rng: Rng
): RelNote[] {
  if (notes.length === 0) return notes;
  const sorted = [...notes].sort((a, b) => a.offsetBeats - b.offsetBeats);
  const total =
    sorted[sorted.length - 1].offsetBeats + sorted[sorted.length - 1].durationBeats;
  const chord = chordOffsets(slot);
  const snapToChord = (p: number): number => {
    let best = 0;
    let bd = Infinity;
    for (const cp of chord) {
      for (const cand of [cp, cp + 12, cp - 12]) {
        const d = Math.abs(cand - p);
        if (d < bd) {
          bd = d;
          best = cand;
        }
      }
    }
    return best;
  };

  switch (species) {
    case "lead": {
      const first = sorted[0];
      if (phraseStageAt(first.offsetBeats, total) === "opening" && rng.chance(0.7)) {
        first.pitchOffset = snapToChord(first.pitchOffset);
      }
      const last = sorted[sorted.length - 1];
      if (phraseStageAt(last.offsetBeats, total) === "ending" && rng.chance(0.75)) {
        last.pitchOffset = snapToChord(last.pitchOffset);
      }
      break;
    }
    case "bass": {
      const last = sorted[sorted.length - 1];
      if (phraseStageAt(last.offsetBeats, total) === "ending" && rng.chance(0.7)) {
        const nextRootRel = (((nextSlot.rootPc - slot.rootPc) % 12) + 12) % 12;
        last.pitchOffset =
          rng.chance(0.5) ? 0 : nextRootRel > 6 ? nextRootRel - 12 : nextRootRel;
      }
      break;
    }
    case "chord": {
      for (const n of sorted) {
        if (
          phraseStageAt(n.offsetBeats, total) === "ending" &&
          n.pitchOffset === 99 &&
          rng.chance(0.7)
        ) {
          n.pitchOffset = 0; // Ending 减少张力延伸，准备下一和弦
        }
      }
      break;
    }
    default:
      break;
  }
  return sorted;
}
