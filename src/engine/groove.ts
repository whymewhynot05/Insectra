/* ============================================================
   groove.ts — GrooveBlueprint：全乐队共享的节奏协议（§7）
   不是 MIDI 轨，而是：重音 / kick 锚点 / backbeat / 空隙 /
   切分槽 / swing / 微时值 / Fill 区。所有声部读取同一份。
   ============================================================ */

import type { Rng } from "./prng";
import type { StyleProfile } from "./style";

export const STEPS_PER_BAR = 16; // 16 分分辨率

export interface GrooveBlueprint {
  lengthBars: number;
  resolution: 16;
  /** 每步是否强重音（lengthBars*16 步） */
  strongAccents: boolean[];
  /** 空隙：chord / lead 可进入的位置 */
  openSlots: boolean[];
  /** kick 锚点（step 索引） */
  kickAnchors: number[];
  /** backbeat 锚点（snare / stab 对应位） */
  backbeatAnchors: number[];
  /** 切分槽（bebop comping / 切分重音可用） */
  syncopationSlots: number[];
  swingAmount: number;
  /** 每步微时值偏移（单位：beat，±1/12） */
  timingOffsets: number[];
  /** 允许 Fill 的区域（循环末尾） */
  fillSlots: number[];
}

/**
 * 生成 Groove 蓝图。同一段落内保持稳定；
 * 段落变化时以 retention 保留大部分锚点（§10 70/20/10）。
 */
export function buildGrooveBlueprint(
  rng: Rng,
  style: StyleProfile,
  beatsPerBar: number,
  prev: GrooveBlueprint | null,
  retention: number
): GrooveBlueprint {
  const lengthBars = 2;
  const steps = lengthBars * STEPS_PER_BAR;
  const stepsPerBar = STEPS_PER_BAR;
  const beatStep = STEPS_PER_BAR / beatsPerBar; // 每拍多少 16 分步（4/4 = 4）

  const buildFresh = (): { kick: number[]; synco: number[] } => {
    const kick: number[] = [];
    const synco: number[] = [];
    for (let bar = 0; bar < lengthBars; bar++) {
      const base = bar * stepsPerBar;
      // 正拍锚点：1 拍必在，3 拍大概率在（风格锁定）
      kick.push(base);
      if (rng.chance(0.5 + style.grooveLock.commonAccent * 0.5)) {
        kick.push(base + Math.round(2 * beatStep));
      }
      // 切分 kick（3& / 4& 等弱位）
      if (rng.chance(style.grooveLock.commonAccent < 0.6 ? 0.5 : 0.35)) {
        const s = base + Math.round(rng.pick([2.5, 3.5]) * beatStep);
        kick.push(s);
        synco.push(s);
      }
    }
    return { kick, synco };
  };

  let kickAnchors: number[];
  let syncopationSlots: number[];
  if (prev && rng.chance(retention)) {
    // 保留 + 微变：最多移动一个锚点
    kickAnchors = [...prev.kickAnchors];
    syncopationSlots = [...prev.syncopationSlots];
    if (rng.chance(0.3) && kickAnchors.length > 2) {
      const i = 1 + rng.int(kickAnchors.length - 1);
      kickAnchors[i] = Math.max(1, kickAnchors[i] + rng.pick([-1, 1]));
    }
  } else {
    const fresh = buildFresh();
    kickAnchors = fresh.kick;
    syncopationSlots = fresh.synco;
  }

  // backbeat：每小节 2、4 拍
  const backbeatAnchors: number[] = [];
  for (let bar = 0; bar < lengthBars; bar++) {
    const base = bar * stepsPerBar;
    backbeatAnchors.push(base + Math.round(1 * beatStep));
    backbeatAnchors.push(base + Math.round(3 * beatStep));
  }

  // 强重音：kick 锚点 + backbeat
  const strongAccents = new Array(steps).fill(false);
  for (const s of kickAnchors) strongAccents[s % steps] = true;
  for (const s of backbeatAnchors) strongAccents[s % steps] = true;

  // 空隙：非强音、非 kick 的 8 分弱位（chord stab / lead 进入点）
  const openSlots = new Array(steps).fill(false);
  for (let s = 0; s < steps; s += 2) {
    if (!strongAccents[s]) openSlots[s] = true;
  }

  // bebop：更多切分槽（comping 用）
  if (style.comping > 0.4) {
    for (let bar = 0; bar < lengthBars; bar++) {
      const base = bar * stepsPerBar;
      const candidates = [2, 3, 6, 7, 10, 11, 14].map((x) =>
        Math.min(stepsPerBar - 1, Math.round((x * beatStep) / 4))
      );
      for (const c of candidates) {
        if (rng.chance(style.comping * 0.5)) syncopationSlots.push(base + (c % stepsPerBar));
      }
    }
  }

  // 微时值：swing 影响偶数 16 分（推迟）
  const timingOffsets = new Array(steps).fill(0);
  for (let s = 0; s < steps; s++) {
    if (s % 4 === 2) timingOffsets[s] = style.grooveLock.swing * (1 / 6); // swing 推迟 16 分弱位
  }

  // Fill 区：循环最后一拍
  const fillSlots: number[] = [];
  const lastBeatStart = steps - Math.round(beatStep);
  for (let s = lastBeatStart; s < steps; s++) fillSlots.push(s);

  return {
    lengthBars,
    resolution: 16,
    strongAccents,
    openSlots,
    kickAnchors: [...new Set(kickAnchors)].sort((a, b) => a - b),
    backbeatAnchors,
    syncopationSlots: [...new Set(syncopationSlots)].sort((a, b) => a - b),
    swingAmount: style.grooveLock.swing,
    timingOffsets,
    fillSlots,
  };
}

/** step → bar 内 beat 位置 */
export function stepToBeat(step: number, beatsPerBar: number): number {
  return (step / STEPS_PER_BAR) * beatsPerBar;
}

export function beatToStep(beat: number, beatsPerBar: number): number {
  return Math.round((beat / beatsPerBar) * STEPS_PER_BAR) % STEPS_PER_BAR;
}
