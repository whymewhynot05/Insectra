/* ============================================================
   interactions.ts — 互动人格 / 习惯学习 / 用户塑形
   （§7.5 主次性格 80/20、§10.2 Jam 内习惯更新、§10.3 六指令塑形）
   ============================================================ */

import type { InteractionType, ShapeCommand } from "./types";

/** §10.2 互动习惯权重（Jam 内更新，Jam 结束即弃） */
export interface InteractionHabits {
  respondAfterPhrase: number;
  leaveSpaceAfterDensity: number;
  interruptLongPhrase: number;
  imitateNearbyMotif: number;
  continueSharedPulse: number;
}

export function baseHabits(): InteractionHabits {
  return {
    respondAfterPhrase: 1,
    leaveSpaceAfterDensity: 1,
    interruptLongPhrase: 1,
    imitateNearbyMotif: 1,
    continueSharedPulse: 1,
  };
}

export function clampHabits(h: InteractionHabits): void {
  for (const k of Object.keys(h) as (keyof InteractionHabits)[]) {
    h[k] = Math.min(3, Math.max(0.15, h[k]));
  }
}

/** §10.3 六种定向塑形：不是改写音符，而是调整行为权重 */
export function applyShapeCommand(h: InteractionHabits, cmd: ShapeCommand): void {
  switch (cmd) {
    case "more-respond":
      h.respondAfterPhrase *= 1.5;
      break;
    case "more-space":
      h.leaveSpaceAfterDensity *= 1.6;
      break;
    case "less-interrupt":
      h.interruptLongPhrase *= 0.5;
      break;
    case "enter-later":
      h.leaveSpaceAfterDensity *= 1.25;
      h.continueSharedPulse *= 0.9;
      break;
    case "less-imitate":
      h.imitateNearbyMotif *= 0.5;
      break;
    case "more-persist":
      h.continueSharedPulse *= 1.5;
      h.imitateNearbyMotif *= 0.8;
      break;
  }
  clampHabits(h);
}

/** 行为候选（§9.4） */
export type Behavior =
  | "continue" // 继续当前动机（repeat）
  | "develop" // 变形当前动机
  | "new-motif" // 生成新动机
  | "respond" // 回应另一只虫子
  | "imitate" // 模仿 / 改写另一只虫子
  | "take-over" // 直接接过动机
  | "contradict" // 反驳
  | "interrupt" // 打断（抢入）
  | "leave-space" // 主动留白
  | "follow"; // 跟随共同脉冲

export const BEHAVIORS: readonly Behavior[] = [
  "continue",
  "develop",
  "new-motif",
  "respond",
  "imitate",
  "take-over",
  "contradict",
  "interrupt",
  "leave-space",
  "follow",
];

/** 主/次性格 → 行为偏置（§7.5） */
function personalityBias(t: InteractionType): Partial<Record<Behavior, number>> {
  switch (t) {
    case "respond":
      return { respond: 4, "take-over": 0.8 };
    case "imitate":
      return { imitate: 3.5, "take-over": 1.2 };
    case "interrupt":
      return { interrupt: 3.5, contradict: 1 };
    case "contradict":
      return { contradict: 3.5, interrupt: 0.8 };
    case "follow":
      return { follow: 3.5, continue: 1.5 };
    case "persist":
      return { continue: 3, develop: 1.5, follow: 1 };
    case "leave-space":
      return { "leave-space": 4 };
  }
}

/**
 * 合成行为权重向量（与 BEHAVIORS 对齐）。
 * 主性格按 0.8、次性格按 0.2 加权（§7.5）。
 */
export function personalityWeights(
  primary: InteractionType,
  secondary: InteractionType
): number[] {
  const w = BEHAVIORS.map(() => 0.25); // 底噪，保证任何行为都有可能
  const add = (bias: Partial<Record<Behavior, number>>, scale: number) => {
    for (const [b, v] of Object.entries(bias) as [Behavior, number][]) {
      w[BEHAVIORS.indexOf(b)] += v * scale;
    }
  };
  add(personalityBias(primary), 0.8); // 主性格 80%
  add(personalityBias(secondary), 0.2); // 次性格 20%
  return w;
}

/** 习惯 → 行为权重乘法调制（§10.2） */
export function habitModulation(h: InteractionHabits): number[] {
  const m = BEHAVIORS.map(() => 1);
  m[BEHAVIORS.indexOf("respond")] = h.respondAfterPhrase;
  m[BEHAVIORS.indexOf("take-over")] = h.respondAfterPhrase * 0.9;
  m[BEHAVIORS.indexOf("leave-space")] = h.leaveSpaceAfterDensity;
  m[BEHAVIORS.indexOf("interrupt")] = h.interruptLongPhrase;
  m[BEHAVIORS.indexOf("imitate")] = h.imitateNearbyMotif;
  m[BEHAVIORS.indexOf("follow")] = h.continueSharedPulse;
  m[BEHAVIORS.indexOf("continue")] = h.continueSharedPulse;
  return m;
}
