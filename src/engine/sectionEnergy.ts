/* ============================================================
   sectionEnergy.ts — 段落能量曲线（§14）
   每个段落给出 SectionEnergyPlan，统一作用于：活跃声部数量、
   Drum Layer、Bass Complexity、Harmony Bed Voicing、Lead Density、
   Fill Rate、Harmonic Motion、前景声部数量。
   目标：不看界面也能听出段落切换（Main vs Break 能量差 ≥20%）。
   ============================================================ */

import type { SectionType } from "./style";

export interface SectionEnergyPlan {
  /** 综合能量 0..1（§14 曲线与模板能量混合，保持既有编曲手感） */
  energy: number;
  /** 目标密度（驱动目标 onsets/bar 与休息门禁） */
  density: number;
  /** 张力（和声/装饰倾向） */
  tension: number;
  /** 亮度（音色/音区倾向，供音频层参考） */
  brightness: number;
  /** 前景声部数量（与 tempoProfile.maxForegroundCreatures 取小） */
  foregroundCount: number;
  /** 和声运动强度（bed voicing / comping 活跃） */
  harmonicMotion: number;
  /** 装饰层级（ghost / 趋近音 / comping 活跃度） */
  ornamentLevel: number;
}

/** §14 参考能量曲线 */
const BASE_ENERGY: Record<SectionType, number> = {
  intro: 0.25,
  main: 0.6,
  variation: 0.75,
  break: 0.35,
  solo: 0.8,
  return: 0.9,
};

const ORNAMENT: Record<SectionType, number> = {
  intro: 0.3,
  main: 0.6,
  variation: 0.8,
  break: 0.25,
  solo: 0.85,
  return: 0.9,
};

const HARMONIC_MOTION: Record<SectionType, number> = {
  intro: 0.3,
  main: 0.5,
  variation: 0.7,
  break: 0.3,
  solo: 0.7,
  return: 0.6,
};

function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

/**
 * 由段落类型 + 模板能量构建能量计划。
 * energy 取 §14 曲线与风格模板能量的 50/50 混合：
 * 既保留既有编曲手感，又保证段落间能量差异可测。
 */
export function buildSectionEnergyPlan(
  type: SectionType,
  templateEnergy: number
): SectionEnergyPlan {
  const energy = clamp01(0.5 * BASE_ENERGY[type] + 0.5 * templateEnergy);
  return {
    energy,
    density: energy,
    tension: clamp01(
      0.3 + 0.5 * energy + (type === "solo" || type === "return" ? 0.1 : 0)
    ),
    brightness: clamp01(0.25 + 0.75 * energy),
    foregroundCount: type === "solo" ? 1 : 2,
    harmonicMotion: HARMONIC_MOTION[type],
    ornamentLevel: ORNAMENT[type],
  };
}
