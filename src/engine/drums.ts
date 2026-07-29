/* ============================================================
   drums.ts — DrumPattern：先成为完整节奏型（§8）
   生成顺序：风格模板 → Kick Anchor → Backbeat/Ride →
   Hat/Ride 推进 → Ghost → 段尾 Fill → Humanize。
   循环间保持 70/20/10 稳定度（相邻锚点重合率 ≥80%）。
   ============================================================ */

import type { Rng } from "./prng";
import { DRUM } from "./motifs";
import type { StyleProfile } from "./style";
import type { MusicalLayer } from "./types";
import { STEPS_PER_BAR, stepToBeat, type GrooveBlueprint } from "./groove";
import { drumPieceLayer, type TempoComplexityProfile } from "./tempo";

export interface DrumStep {
  step: number; // 相对 pattern 起点的 16 分步
  piece: number; // GM 鼓件
  velocity: number;
  accent: boolean;
  /** §4 事件职责分层 */
  layer?: MusicalLayer;
}

export interface DrumPattern {
  lengthBars: number;
  steps: DrumStep[]; // 全部层合并，按 step 排序
  kickSteps: number[]; // 锚点记录（稳定度对比用）
  backbeatSteps: number[];
  hasFill: boolean;
}

export interface DrumGenOptions {
  /** 本循环是否段尾（触发 Fill） */
  fillNow: boolean;
  /** 单小节段尾 pattern（Fill 必须落在本段最后一小节 §14） */
  oneShot: boolean;
  /** 能量 0..1（来自段落/编曲） */
  energy: number;
  /** 上一次 pattern（保留锚点） */
  prev: DrumPattern | null;
  beatsPerBar: number;
  /** 双鼓协调：true 时收敛为点缀（保留 bar-start kick/backbeat/少量 hat） */
  layOut?: boolean;
  /** §3 统一速度复杂度 Profile（Fill 长度 / Hat / Ghost 全部读取它） */
  tempo?: TempoComplexityProfile;
}

export function buildDrumPattern(
  rng: Rng,
  style: StyleProfile,
  grooveIn: GrooveBlueprint,
  opts: DrumGenOptions
): DrumPattern {
  // §3 统一 Profile：未注入时按 120 BPM 中性值（不改变旧行为）
  const tp: TempoComplexityProfile = opts.tempo ?? {
    supportScale: 1,
    ornamentScale: 1,
    fillScale: 1,
    interactionScale: 1,
    preferredSubdivision: 16,
    maxForegroundCreatures: 2,
    maxFastStreams: 2,
    maxFillBeats: opts.beatsPerBar,
    maxInteractionMutation: 0.25,
  };
  const beatStep = STEPS_PER_BAR / opts.beatsPerBar; // 每拍 16 分步数
  // §8 Fill 最大长度（拍）：>165 BPM 截断为 1/4—1/2 小节短 roll
  const fillBeatsMax = Math.max(1, Math.min(tp.maxFillBeats, opts.beatsPerBar));
  const fillSlotCount = Math.max(2, Math.round(fillBeatsMax * beatStep));
  const buildFillSlots = (totalSteps: number): number[] => {
    const out: number[] = [];
    for (let s = Math.max(0, totalSteps - fillSlotCount); s < totalSteps; s++) out.push(s);
    return out;
  };
  // oneShot：把 groove 裁成 1 小节，Fill 落在本小节末尾 fillBeatsMax 拍内（合法段尾）
  const groove: GrooveBlueprint = opts.oneShot
    ? {
        ...grooveIn,
        lengthBars: 1,
        strongAccents: grooveIn.strongAccents.slice(0, STEPS_PER_BAR),
        openSlots: grooveIn.openSlots.slice(0, STEPS_PER_BAR),
        kickAnchors: grooveIn.kickAnchors.filter((s) => s < STEPS_PER_BAR),
        backbeatAnchors: grooveIn.backbeatAnchors.filter((s) => s < STEPS_PER_BAR),
        syncopationSlots: grooveIn.syncopationSlots.filter((s) => s < STEPS_PER_BAR),
        timingOffsets: grooveIn.timingOffsets.slice(0, STEPS_PER_BAR),
        fillSlots: buildFillSlots(STEPS_PER_BAR),
      }
    : { ...grooveIn, fillSlots: buildFillSlots(grooveIn.lengthBars * STEPS_PER_BAR) };
  const lengthBars = groove.lengthBars;
  const totalSteps = lengthBars * STEPS_PER_BAR;
  const steps: DrumStep[] = [];
  const push = (step: number, piece: number, velocity: number, accent: boolean) =>
    steps.push({
      step,
      piece,
      velocity: Math.min(127, Math.max(1, velocity)),
      accent,
      layer: drumPieceLayer(piece, accent),
    });

  const retention = style.motifRetention;
  // 锚点沿用仅限等长 pattern：oneShot（1 小节）锚点全部落在第 1 小节，
  // 若直接沿用到 2 小节 pattern 会导致第 2 小节无 kick（底盘断档）。
  const keepAnchors =
    opts.prev && opts.prev.lengthBars === lengthBars && rng.chance(retention + 0.15);
  const layOut = opts.layOut === true;

  // 1+2. Kick Anchor（稳定，来自 groove；可沿用上次）
  let kickSteps = keepAnchors ? [...opts.prev!.kickSteps] : [...groove.kickAnchors];
  if (layOut) {
    // 点缀鼓：只保留小节头锚点（仍满足每小节有 kick）
    kickSteps = kickSteps.filter((s) => s % STEPS_PER_BAR === 0);
    if (kickSteps.length === 0) {
      for (let bar = 0; bar < lengthBars; bar++) kickSteps.push(bar * STEPS_PER_BAR);
    }
  }

  // §19 环境 Groove 身份层：house/techno 四踩（每拍 kick，全循环稳定）
  if (
    !layOut &&
    (style.drumTemplateId === "house-four" || style.drumTemplateId === "techno-pulse")
  ) {
    kickSteps = [];
    const beatSteps = STEPS_PER_BAR / 4;
    for (let bar = 0; bar < lengthBars; bar++) {
      for (let b = 0; b < opts.beatsPerBar; b++) {
        kickSteps.push(bar * STEPS_PER_BAR + b * beatSteps);
      }
    }
  }

  // §4 底盘保证：kick 锚点微变不得抽空小节——pattern 每小节至少保留 1 个 kick
  if (!layOut) {
    for (let bar = 0; bar < lengthBars; bar++) {
      const s0 = bar * STEPS_PER_BAR;
      if (!kickSteps.some((s) => s >= s0 && s < s0 + STEPS_PER_BAR)) {
        kickSteps.push(s0);
      }
    }
  }

  // 3. Backbeat（snare）
  const backbeatSteps = [...groove.backbeatAnchors];

  for (const s of kickSteps) push(s, DRUM.kick, 100 + rng.int(20), true);
  for (const s of backbeatSteps) push(s, DRUM.snare, 95 + rng.int(22), true);

  // 4. Hat / Ride 推进
  // §14 段落能量曲线：hat 概率随能量缩放（main 不变，break 明显变稀）
  const hatEnergy = Math.min(1, 0.45 + opts.energy * 0.8);
  const swing = style.grooveLock.swing;
  const isRide = style.drumTemplateId === "bebop-ride" || swing > 0.35;
  for (let bar = 0; bar < lengthBars; bar++) {
    const base = bar * STEPS_PER_BAR;
    if (style.drumTemplateId === "house-four") {
      // house：offbeat 开镲是身份层（"呲"在反拍）
      const beatSteps = STEPS_PER_BAR / 4;
      for (let b = 0; b < opts.beatsPerBar; b++) {
        if (rng.chance(0.9 * hatEnergy * tp.supportScale * (layOut ? 0.5 : 1))) {
          push(base + b * beatSteps + 2, DRUM.openHat, 68 + rng.int(16), false);
        }
        if (rng.chance(style.hatDensity * 0.5 * hatEnergy * tp.supportScale * (layOut ? 0.4 : 1))) {
          push(base + b * beatSteps, DRUM.closedHat, 56 + rng.int(14), b === 0);
        }
      }
    } else if (style.drumTemplateId === "techno-pulse") {
      // techno：稀疏 16 分闭镲脉冲 + 小节尾偶发开镲
      for (let st = base + 2; st < base + STEPS_PER_BAR; st += 4) {
        if (rng.chance(style.hatDensity * hatEnergy * tp.supportScale * (layOut ? 0.4 : 1))) {
          push(st, DRUM.closedHat, 48 + rng.int(14), false);
        }
      }
      if (rng.chance(0.35 * tp.supportScale)) {
        push(base + STEPS_PER_BAR - 2, DRUM.openHat, 60 + rng.int(12), false);
      }
    } else if (isRide) {
      // ride swing 模式：拍点 + 三连音第二 partial（"ding-ding-ga-ding"）
      for (let b = 0; b < 4; b++) {
        const beatStart = base + b * 4;
        push(beatStart, DRUM.closedHat, 78 + rng.int(18), b === 0);
        // swung offbeat：用三连音位置（step + 8/3 ≈ 2.67 → 网格化）
        // support 层：高 BPM 经 supportScale 适度收敛
        if (rng.chance(style.hatDensity * hatEnergy * tp.supportScale * (layOut ? 0.4 : 1))) {
          push(beatStart + 3, DRUM.closedHat, 60 + rng.int(15), false);
        }
      }
    } else {
      // rock：8 分 / 16 分 hat 推进（高 BPM 收敛到 preferredSubdivision 网格）
      const sub =
        tp.preferredSubdivision === 16
          ? rng.chance(style.hatDensity * 0.7)
            ? 2
            : 4
          : tp.preferredSubdivision === 12
            ? 2 // 三连感交给 swing/timingOffsets，hat 保持 8 分
            : 4; // ≥170 BPM：感知网格以八分为主，hat 用四分骨架
      for (let s = base; s < base + STEPS_PER_BAR; s += sub) {
        if (rng.chance((0.55 + style.hatDensity * 0.4) * hatEnergy * tp.supportScale * (layOut ? 0.4 : 1))) {
          const open = s % STEPS_PER_BAR === STEPS_PER_BAR - 2 && rng.chance(0.3);
          push(s, open ? DRUM.openHat : DRUM.closedHat, 52 + rng.int(28), false);
        }
      }
    }
  }

  // 5. Ghost Note（ornament：高 BPM 明显收敛；点缀鼓不打 ghost）
  const ghostCount = layOut
    ? 0
    : Math.round(style.ghostRate * 6 * opts.energy * tp.ornamentScale);
  for (let i = 0; i < ghostCount; i++) {
    const s = rng.int(totalSteps);
    if (s % 4 !== 0 && rng.chance(0.8)) {
      push(s, DRUM.snare, 35 + rng.int(18), false);
    }
  }

  // 6. 段尾 Fill（groove.fillSlots 内，合法边界；长度/概率按 tempo Profile 收敛）
  let hasFill = false;
  if (opts.fillNow && rng.chance((0.4 + style.fillRate) * (0.5 + tp.fillScale * 0.5))) {
    hasFill = true;
    // 高 BPM：短 Roll / 重音变化 / Crash（3-4 音）；低 BPM 允许多到 5 音
    const n = tp.fillScale < 0.8 ? 3 + rng.int(2) : 3 + rng.int(3);
    const slots = groove.fillSlots;
    for (let i = 0; i < n; i++) {
      const s = slots[Math.floor((i / n) * slots.length)] ?? slots[0];
      const tom = rng.chance(0.4);
      push(s, tom ? DRUM.lowTom : DRUM.snare, 88 + rng.int(28), i === n - 1);
    }
    // Fill 小节去掉该拍 hat，避免拥挤
    const fillStart = slots[0];
    for (let i = steps.length - 1; i >= 0; i--) {
      if (steps[i].step >= fillStart && steps[i].piece === DRUM.closedHat) steps.splice(i, 1);
    }
  }

  // 7. Humanize：力度抖动（时值微移由 groove.timingOffsets 统一施加）。
  // 重音骨架（kick/backbeat）力度永不低于 95：锚点对 verifier 与听者都稳定。
  for (const st of steps) {
    st.velocity = Math.min(127, Math.max(st.accent ? 95 : 1, st.velocity + rng.int(9) - 4));
  }

  steps.sort((a, b) => a.step - b.step);
  return { lengthBars, steps, kickSteps, backbeatSteps, hasFill };
}

/** 相邻循环 kick 锚点重合率（验收 #3：≥80%） */
export function anchorCoincidence(a: number[], b: number[]): number {
  if (a.length === 0 && b.length === 0) return 1;
  const setB = new Set(b);
  const inter = a.filter((x) => setB.has(x)).length;
  const union = new Set([...a, ...b]).size;
  return union === 0 ? 1 : inter / union;
}

export { stepToBeat };
