/* ============================================================
   environment.ts — 风格环境（§8）
   - Rock/Punk 与 Bebop 两个预设 StyleVector 连续插值；
   - 三种 environmentMode：fixed / user-driven / auto-breathe；
   - 禁止瞬间硬切换：stylePosition 每小节最多移动一小步；
   - 虫子个体语言按 (1-resistance) 被拉向环境向量（同化）。
   ============================================================ */

import type { EnvironmentMode, StyleVector } from "./types";

/** §8.1 Rock/Punk 规则倾向 */
export const ROCK_VECTOR: StyleVector = {
  repetition: 0.85,
  syncopation: 0.4,
  tripletBias: 0.1,
  harmonicMotion: 0.2,
  chromaticTension: 0.1,
  phraseDensity: 0.5,
  interruptionRate: 0.35,
  commonPulseStrength: 0.9,
};

/** §8.2 Bebop Drift 规则倾向 */
export const BEBOP_VECTOR: StyleVector = {
  repetition: 0.35,
  syncopation: 0.7,
  tripletBias: 0.75,
  harmonicMotion: 0.7,
  chromaticTension: 0.8,
  phraseDensity: 0.6,
  interruptionRate: 0.6,
  commonPulseStrength: 0.4,
};

/** 虫子原生语言向量（styleLanguage 决定起点） */
export function nativeVector(lang: "rock-punk" | "bebop"): StyleVector {
  return { ...(lang === "rock-punk" ? ROCK_VECTOR : BEBOP_VECTOR) };
}

export function lerpVector(a: StyleVector, b: StyleVector, t: number): StyleVector {
  const out = {} as Record<keyof StyleVector, number>;
  for (const k of Object.keys(a) as (keyof StyleVector)[]) {
    out[k] = a[k] + (b[k] - a[k]) * t;
  }
  return out;
}

/**
 * 同化：把 vec 拉向 target，步长 ∝ pressure × (1 - resistance)，
 * 有每小节上限（§8.4 / §23.1 不允许瞬间硬切换）。
 * 返回 true 表示该虫在明显抵抗（压力方向差大且抵抗力高）。
 */
export function assimilateVector(
  vec: StyleVector,
  target: StyleVector,
  pressure: number,
  resistance: number,
  maxStep: number
): boolean {
  const step = Math.min(maxStep, pressure * (1 - resistance) * 0.05);
  if (step <= 0.0005) return resistance > 0.55;
  let resisted = false;
  for (const k of Object.keys(vec) as (keyof StyleVector)[]) {
    const d = target[k] - vec[k];
    vec[k] += d * step;
    if (Math.abs(d) > 0.3 && resistance > 0.55) resisted = true;
  }
  return resisted;
}

/** 每小节 stylePosition 最大移动量（禁止瞬间硬切换，§8.4） */
export const STYLE_MAX_STEP_PER_BAR = 0.03;
/** 虫子语言向量每小节最大被同化步长 */
export const ASSIMILATE_MAX_STEP_PER_BAR = 0.03;
/** auto-breathe 周期（小节）：缓慢正弦漂移（§8.3） */
export const BREATHE_PERIOD_BARS = 48;

export interface EnvironmentController {
  mode: EnvironmentMode;
  /** 实际风格位置 0=Rock/Punk 1=Bebop（连续） */
  position: number;
  /** user-driven / 外部设定的目标位置 */
  userTarget: number;
}

export function createEnvironment(
  mode: EnvironmentMode,
  position: number
): EnvironmentController {
  return { mode, position, userTarget: position };
}

/**
 * 每小节调用一次，推进 stylePosition。
 * - fixed: 不动；
 * - user-driven: 向 userTarget 缓慢移动；
 * - auto-breathe: 0..1 缓慢正弦漂移；步长仍受限 => 无硬切。
 */
export function updateEnvironmentPosition(env: EnvironmentController, bar: number): void {
  let target = env.position;
  if (env.mode === "fixed") {
    return;
  } else if (env.mode === "user-driven") {
    target = env.userTarget;
  } else {
    target = 0.5 + 0.5 * Math.sin((2 * Math.PI * bar) / BREATHE_PERIOD_BARS);
  }
  const d = target - env.position;
  const step = Math.sign(d) * Math.min(Math.abs(d), STYLE_MAX_STEP_PER_BAR);
  env.position = Math.min(1, Math.max(0, env.position + step));
}

export function currentStyle(env: EnvironmentController): StyleVector {
  return lerpVector(ROCK_VECTOR, BEBOP_VECTOR, env.position);
}
