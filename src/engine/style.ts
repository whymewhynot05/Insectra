/* ============================================================
   style.ts — 统一 StyleProfile（§16）
   rock-punk 与 bebop 用同一份配置结构；环境 stylePosition
   在两个 profile 之间连续插值，虫子个体参数按抵抗力同化。
   ============================================================ */

import type { Species, StyleId, StyleVector } from "./types";
import { ROCK_VECTOR, BEBOP_VECTOR, lerpVector } from "./environment";

export type SectionType =
  | "intro"
  | "main"
  | "variation"
  | "break"
  | "solo"
  | "return";

export interface SectionTemplate {
  type: SectionType;
  lengthBars: number;
  /** 0..1 目标能量（密度/力度） */
  energy: number;
  /** 该段是否允许 lead 主导 / solo */
  soloist: boolean;
}

export interface GrooveLockProfile {
  /** bass 锁 kick 锚点的概率 */
  bassKickLock: number;
  /** chord 落在 backbeat / open slot 的概率 */
  chordSlotLock: number;
  /** 全体共享重音强度 */
  commonAccent: number;
  /** swing 量（0=直线，0.6≈爵士） */
  swing: number;
}

/** §16 统一风格配置（所有风格同一结构，不写两套算法） */
export interface StyleProfile {
  id: string;
  defaultTempoRange: [number, number];
  defaultLoopBars: number;
  phraseStabilityBars: Record<Species, number>;
  grooveLock: GrooveLockProfile;
  drumTemplateId: string;
  /** 和声节奏：每几拍换一个和弦 */
  harmonicRhythm: number;
  chordVocabulary: string[];
  /** 乐句保留率（70% 保留身份） */
  motifRetention: number;
  /** 小变奏率（20%） */
  variationRate: number;
  fillRate: number;
  sectionTemplates: SectionTemplate[];
  // —— 声部语言参数（bebop 表现为参数化差异）——
  /** bass walking 程度（0=riff/根音，1=walking+经过音） */
  walking: number;
  /** chord comping 切分程度（0=长和弦/backbeat，1=bebop comping） */
  comping: number;
  /** lead 半音趋近概率 */
  approachTone: number;
  /** lead 三连音倾向 */
  tripletBias: number;
  /** hat/ride 细分密度 */
  hatDensity: number;
  /** ghost note 概率 */
  ghostRate: number;
}

export const ROCK_PROFILE: StyleProfile = {
  id: "rock-punk",
  defaultTempoRange: [90, 150],
  defaultLoopBars: 4,
  phraseStabilityBars: { drum: 2, bass: 4, chord: 4, lead: 2 },
  grooveLock: { bassKickLock: 0.8, chordSlotLock: 0.75, commonAccent: 0.9, swing: 0 },
  drumTemplateId: "rock-backbeat",
  harmonicRhythm: 4,
  chordVocabulary: ["I", "I", "bVII", "IV"],
  motifRetention: 0.7,
  variationRate: 0.2,
  fillRate: 0.25,
  sectionTemplates: [
    { type: "intro", lengthBars: 2, energy: 0.5, soloist: false },
    { type: "main", lengthBars: 8, energy: 0.8, soloist: false },
    { type: "variation", lengthBars: 8, energy: 0.9, soloist: false },
    { type: "break", lengthBars: 2, energy: 0.3, soloist: false },
    { type: "main", lengthBars: 8, energy: 0.85, soloist: false },
    { type: "solo", lengthBars: 8, energy: 0.9, soloist: true },
    { type: "return", lengthBars: 4, energy: 1, soloist: false },
  ],
  walking: 0.1,
  comping: 0.15,
  approachTone: 0.1,
  tripletBias: 0.1,
  hatDensity: 0.55,
  ghostRate: 0.15,
};

export const BEBOP_PROFILE: StyleProfile = {
  id: "bebop",
  defaultTempoRange: [120, 220],
  defaultLoopBars: 4,
  phraseStabilityBars: { drum: 2, bass: 2, chord: 2, lead: 4 },
  grooveLock: { bassKickLock: 0.35, chordSlotLock: 0.55, commonAccent: 0.45, swing: 0.55 },
  drumTemplateId: "bebop-ride",
  harmonicRhythm: 4,
  chordVocabulary: ["IIm7", "V7", "Imaj7", "Imaj7"],
  motifRetention: 0.6,
  variationRate: 0.3,
  fillRate: 0.35,
  sectionTemplates: [
    { type: "intro", lengthBars: 4, energy: 0.5, soloist: false },
    { type: "main", lengthBars: 8, energy: 0.75, soloist: false },
    { type: "solo", lengthBars: 8, energy: 0.9, soloist: true },
    { type: "variation", lengthBars: 8, energy: 0.8, soloist: false },
    { type: "break", lengthBars: 2, energy: 0.3, soloist: false },
    { type: "solo", lengthBars: 8, energy: 0.9, soloist: true },
    { type: "return", lengthBars: 4, energy: 1, soloist: false },
  ],
  walking: 0.85,
  comping: 0.8,
  approachTone: 0.55,
  tripletBias: 0.7,
  hatDensity: 0.7,
  ghostRate: 0.4,
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * stylePosition 0=Rock/Punk 1=Bebop 的连续插值 Profile。
 * 枚举/模板字段取主导侧；数值字段线性插值。
 */
export function profileAt(stylePosition: number): StyleProfile {
  const t = stylePosition < 0 ? 0 : stylePosition > 1 ? 1 : stylePosition;
  const a = ROCK_PROFILE;
  const b = BEBOP_PROFILE;
  const dom = t < 0.5 ? a : b;
  return {
    id: dom.id,
    defaultTempoRange: dom.defaultTempoRange,
    defaultLoopBars: dom.defaultLoopBars,
    phraseStabilityBars: {
      drum: lerp(a.phraseStabilityBars.drum, b.phraseStabilityBars.drum, t),
      bass: lerp(a.phraseStabilityBars.bass, b.phraseStabilityBars.bass, t),
      chord: lerp(a.phraseStabilityBars.chord, b.phraseStabilityBars.chord, t),
      lead: lerp(a.phraseStabilityBars.lead, b.phraseStabilityBars.lead, t),
    },
    grooveLock: {
      bassKickLock: lerp(a.grooveLock.bassKickLock, b.grooveLock.bassKickLock, t),
      chordSlotLock: lerp(a.grooveLock.chordSlotLock, b.grooveLock.chordSlotLock, t),
      commonAccent: lerp(a.grooveLock.commonAccent, b.grooveLock.commonAccent, t),
      swing: lerp(a.grooveLock.swing, b.grooveLock.swing, t),
    },
    drumTemplateId: dom.drumTemplateId,
    harmonicRhythm: lerp(a.harmonicRhythm, b.harmonicRhythm, t),
    chordVocabulary: dom.chordVocabulary,
    motifRetention: lerp(a.motifRetention, b.motifRetention, t),
    variationRate: lerp(a.variationRate, b.variationRate, t),
    fillRate: lerp(a.fillRate, b.fillRate, t),
    sectionTemplates: dom.sectionTemplates,
    walking: lerp(a.walking, b.walking, t),
    comping: lerp(a.comping, b.comping, t),
    approachTone: lerp(a.approachTone, b.approachTone, t),
    tripletBias: lerp(a.tripletBias, b.tripletBias, t),
    hatDensity: lerp(a.hatDensity, b.hatDensity, t),
    ghostRate: lerp(a.ghostRate, b.ghostRate, t),
  };
}

/** 环境 StyleVector（契约里已存在）继续暴露给 EnvironmentState.style */
export function styleVectorAt(stylePosition: number): StyleVector {
  return lerpVector(ROCK_VECTOR, BEBOP_VECTOR, stylePosition);
}

// ==================== §19 多风格融合层（阶段 F） ====================

/** House：四踩 groove、offbeat 开镲、dorian 倾向、律动重复（数据化 profile） */
export const HOUSE_PROFILE: StyleProfile = {
  id: "house",
  defaultTempoRange: [118, 130],
  defaultLoopBars: 4,
  phraseStabilityBars: { drum: 2, bass: 4, chord: 4, lead: 4 },
  grooveLock: { bassKickLock: 0.55, chordSlotLock: 0.7, commonAccent: 0.85, swing: 0.1 },
  drumTemplateId: "house-four",
  harmonicRhythm: 8,
  chordVocabulary: ["I", "I", "IV", "bVII"],
  motifRetention: 0.78,
  variationRate: 0.22,
  fillRate: 0.3,
  sectionTemplates: [
    { type: "intro", lengthBars: 2, energy: 0.45, soloist: false },
    { type: "main", lengthBars: 8, energy: 0.7, soloist: false },
    { type: "variation", lengthBars: 8, energy: 0.78, soloist: false },
    { type: "break", lengthBars: 2, energy: 0.3, soloist: false },
    { type: "main", lengthBars: 8, energy: 0.75, soloist: false },
    { type: "return", lengthBars: 4, energy: 0.9, soloist: false },
  ],
  walking: 0.25,
  comping: 0.5,
  approachTone: 0.15,
  tripletBias: 0.12,
  hatDensity: 0.75,
  ghostRate: 0.2,
};

/** Techno：脉冲四踩、催眠式高保留、自然小调倾向 */
export const TECHNO_PROFILE: StyleProfile = {
  id: "techno",
  defaultTempoRange: [122, 145],
  defaultLoopBars: 4,
  phraseStabilityBars: { drum: 4, bass: 4, chord: 8, lead: 4 },
  grooveLock: { bassKickLock: 0.75, chordSlotLock: 0.6, commonAccent: 0.9, swing: 0.05 },
  drumTemplateId: "techno-pulse",
  harmonicRhythm: 8,
  chordVocabulary: ["I", "I", "I", "bVII"],
  motifRetention: 0.85,
  variationRate: 0.15,
  fillRate: 0.25,
  sectionTemplates: [
    { type: "intro", lengthBars: 2, energy: 0.5, soloist: false },
    { type: "main", lengthBars: 16, energy: 0.68, soloist: false },
    { type: "variation", lengthBars: 8, energy: 0.75, soloist: false },
    { type: "break", lengthBars: 2, energy: 0.3, soloist: false },
    { type: "main", lengthBars: 12, energy: 0.78, soloist: false },
    { type: "return", lengthBars: 4, energy: 0.9, soloist: false },
  ],
  walking: 0.1,
  comping: 0.35,
  approachTone: 0.1,
  tripletBias: 0.05,
  hatDensity: 0.6,
  ghostRate: 0.25,
};

/** Jazz（comping 原生层）：walking/comping 身份最强，swing 三连音 */
export const JAZZ_PROFILE: StyleProfile = {
  id: "jazz",
  defaultTempoRange: [120, 220],
  defaultLoopBars: 4,
  phraseStabilityBars: { drum: 2, bass: 2, chord: 2, lead: 4 },
  grooveLock: { bassKickLock: 0.2, chordSlotLock: 0.35, commonAccent: 0.45, swing: 0.6 },
  drumTemplateId: "bebop-ride",
  harmonicRhythm: 4,
  chordVocabulary: ["IIm7", "V7", "Imaj7", "Imaj7"],
  motifRetention: 0.6,
  variationRate: 0.3,
  fillRate: 0.55,
  sectionTemplates: BEBOP_PROFILE.sectionTemplates,
  walking: 0.9,
  comping: 0.9,
  approachTone: 0.55,
  tripletBias: 0.7,
  hatDensity: 0.5,
  ghostRate: 0.4,
};

/** §19 风格 id → profile（环境层与虫子原生层共用同一 id 空间） */
export function nativeProfileFor(id: StyleId): StyleProfile {
  switch (id) {
    case "rock-punk":
      return ROCK_PROFILE;
    case "bebop":
      return BEBOP_PROFILE;
    case "house":
      return HOUSE_PROFILE;
    case "techno":
      return TECHNO_PROFILE;
    case "jazz":
      return JAZZ_PROFILE;
  }
}

/** 风格 id → StyleVector 兼容位置（rock-punk=0 / bebop=1 一维空间近似） */
export function stylePositionFor(id: StyleId): number {
  switch (id) {
    case "rock-punk":
      return 0;
    case "techno":
      return 0.15;
    case "house":
      return 0.35;
    case "jazz":
      return 0.8;
    case "bebop":
      return 1;
  }
}

/**
 * §19 互动影响层（Interaction Influence Style）：把来源风格的「一个维度」
 * （节奏感 / 趋近音）借到目标下一乐句——临时身份借用，不是整体参数平均。
 */
export function influenceBlend(base: StyleProfile, influence: StyleProfile): StyleProfile {
  return {
    ...base,
    tripletBias: lerp(base.tripletBias, influence.tripletBias, 0.5),
    approachTone: lerp(base.approachTone, influence.approachTone, 0.5),
  };
}

/** §19 三个标杆组合（环境 Groove × 虫子原生身份） */
export interface BenchmarkCombo {
  id: string;
  label: string;
  environmentStyle: StyleId;
  nativeOverrides: Partial<Record<Species, StyleId>>;
}

export const BENCHMARK_COMBOS: BenchmarkCombo[] = [
  {
    id: "punk-x-bebop-lead",
    label: "Punk Groove × Bebop Lead",
    environmentStyle: "rock-punk",
    nativeOverrides: { lead: "bebop" },
  },
  {
    id: "house-x-jazz-comping",
    label: "House Groove × Jazz Comping",
    environmentStyle: "house",
    nativeOverrides: { chord: "jazz" },
  },
  {
    id: "techno-x-rock-riff",
    label: "Techno Groove × Rock Riff",
    environmentStyle: "techno",
    nativeOverrides: { bass: "rock-punk" },
  },
];
