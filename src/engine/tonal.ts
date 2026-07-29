/* ============================================================
   tonal.ts — Global Tonal Context 与自动和声探索（§18）

   全体虫子共享同一个 Tonal Context；虫子只能提交 Harmony Intent，
   Harmony Director（本模块）统一结算：候选生成 → 规则评分 →
   硬约束过滤 → seed RNG 选择 → 生成 Resolution Path → 边界提交。

   第一阶段范围（§18.1/§18.2）：
   - 调式：Major / Natural Minor / Dorian / Mixolydian（数据化 ModeProfile）
   - 和声功能：Tonic / Predominant / Dominant / Modal Color
   - 探索：借用和弦 / 临时 Modal Color，短期、可解决、可回归
   ============================================================ */

import type { StyleId } from "./types";
import type { Rng } from "./prng";

// ---------- §18.1 调式 ----------

export type SupportedMode = "major" | "natural-minor" | "dorian" | "mixolydian";

export type HarmonyFunction = "tonic" | "predominant" | "dominant" | "modal-color";

/** §18.8 乐句阶段（所有旋律声部统一） */
export type PhraseStage = "opening" | "development" | "climax" | "ending";

export interface ResolutionRule {
  fromDegree: number;
  toDegree: number;
  strength: number;
}

/** §18.12 数据化 Mode Profile（新增调式 = 新增数据，不是复制算法） */
export interface ModeProfile {
  id: SupportedMode;
  degrees: number[]; // 相对根音半音
  brightness: number;
  tension: number;
  stableDegrees: number[];
  characteristicDegrees: number[];
  resolutionRules: ResolutionRule[];
}

export const MODE_PROFILES: Record<SupportedMode, ModeProfile> = {
  major: {
    id: "major",
    degrees: [0, 2, 4, 5, 7, 9, 11],
    brightness: 0.9,
    tension: 0.2,
    stableDegrees: [0, 4, 7],
    characteristicDegrees: [11],
    resolutionRules: [
      { fromDegree: 11, toDegree: 0, strength: 0.9 },
      { fromDegree: 4, toDegree: 0, strength: 0.4 },
    ],
  },
  "natural-minor": {
    id: "natural-minor",
    degrees: [0, 2, 3, 5, 7, 8, 10],
    brightness: 0.25,
    tension: 0.4,
    stableDegrees: [0, 3, 7],
    characteristicDegrees: [8],
    resolutionRules: [
      { fromDegree: 10, toDegree: 0, strength: 0.7 },
      { fromDegree: 8, toDegree: 7, strength: 0.5 },
    ],
  },
  dorian: {
    id: "dorian",
    degrees: [0, 2, 3, 5, 7, 9, 10],
    brightness: 0.55,
    tension: 0.35,
    stableDegrees: [0, 3, 7],
    characteristicDegrees: [9],
    resolutionRules: [
      { fromDegree: 10, toDegree: 0, strength: 0.8 },
      { fromDegree: 9, toDegree: 7, strength: 0.6 },
    ],
  },
  mixolydian: {
    id: "mixolydian",
    degrees: [0, 2, 4, 5, 7, 9, 10],
    brightness: 0.75,
    tension: 0.3,
    stableDegrees: [0, 4, 7],
    characteristicDegrees: [10],
    resolutionRules: [
      { fromDegree: 10, toDegree: 0, strength: 0.8 },
      { fromDegree: 5, toDegree: 4, strength: 0.5 },
    ],
  },
};

// ---------- §18.5 Tonal Palette ----------

export interface TonalPalette {
  rootPitchClass: number;
  mode: SupportedMode;
  /** 调内音（pc 绝对值） */
  scalePcs: number[];
  stableDegrees: number[];
  colorDegrees: number[];
  tensionDegrees: number[];
  avoidDegrees: number[];
  preferredResolutions: ResolutionRule[];
}

export function buildTonalPalette(rootPitchClass: number, mode: SupportedMode): TonalPalette {
  const mp = MODE_PROFILES[mode];
  const abs = (d: number) => (rootPitchClass + d) % 12;
  const scalePcs = mp.degrees.map(abs);
  const avoid: number[] = [];
  for (let pc = 0; pc < 12; pc++) if (!scalePcs.includes(pc)) avoid.push(pc);
  return {
    rootPitchClass,
    mode,
    scalePcs,
    stableDegrees: mp.stableDegrees.map(abs),
    colorDegrees: mp.characteristicDegrees.map(abs),
    // 张力级：调内但非稳定/色彩级（经过音、趋近音合法落点）
    tensionDegrees: mp.degrees
      .filter((d) => !mp.stableDegrees.includes(d) && !mp.characteristicDegrees.includes(d))
      .map(abs),
    avoidDegrees: avoid,
    preferredResolutions: mp.resolutionRules,
  };
}

/** §18.12 风格只提供 Mode 权重 */
export interface StyleModeWeights {
  major: number;
  naturalMinor: number;
  dorian: number;
  mixolydian: number;
}

export const STYLE_MODE_WEIGHTS: Record<StyleId, StyleModeWeights> = {
  "rock-punk": { major: 0.15, naturalMinor: 0.25, dorian: 0.4, mixolydian: 0.2 },
  bebop: { major: 0.45, naturalMinor: 0.05, dorian: 0.3, mixolydian: 0.2 },
  house: { major: 0.1, naturalMinor: 0.2, dorian: 0.55, mixolydian: 0.15 },
  techno: { major: 0.05, naturalMinor: 0.55, dorian: 0.3, mixolydian: 0.1 },
  jazz: { major: 0.4, naturalMinor: 0.05, dorian: 0.35, mixolydian: 0.2 },
};

// ---------- §18.6 Harmony State Graph ----------

export interface HarmonyState {
  function: HarmonyFunction;
  chordLabel: string;
  rootPc: number;
  tension: number;
  ageBars: number;
  previousFunction?: HarmonyFunction;
}

/** §18.6 第一阶段允许的主要跳转 */
export const ALLOWED_TRANSITIONS: Record<HarmonyFunction, HarmonyFunction[]> = {
  tonic: ["tonic", "predominant", "modal-color"],
  predominant: ["dominant", "tonic"],
  dominant: ["tonic"],
  "modal-color": ["tonic", "dominant"],
};

/** 和声功能的基础张力（§18.11 探索硬限制参考） */
export const FUNCTION_TENSION: Record<HarmonyFunction, number> = {
  tonic: 0.15,
  predominant: 0.35,
  dominant: 0.55,
  "modal-color": 0.6,
};

// ---------- §18.7 Resolution Path ----------

export interface ResolutionStep {
  targetFunction: HarmonyFunction;
  targetChordLabel: string;
  afterBars: number;
}

// ---------- §18.4 Global Tonal Context ----------

export interface GlobalTonalContext {
  rootPitchClass: number;
  mode: SupportedMode;
  palette: TonalPalette;
  harmonyState: HarmonyState;
  resolutionPath: ResolutionStep[];
  ageBars: number;
  lastExplorationBar: number;
}

// ---------- §18.9 Harmony Intent ----------

export interface HarmonyIntent {
  creatureId: string;
  type:
    | "stabilize"
    | "brighten"
    | "darken"
    | "increase-tension"
    | "modal-color"
    | "return-home";
  strength: number;
  expiresAfterBars: number;
}

// ---------- §18.10 候选生成与评分 ----------

export interface HarmonyCandidateScore {
  styleCompatibility: number;
  voiceLeadingQuality: number;
  grooveCompatibility: number;
  novelty: number;
  tensionFit: number;
  resolutionSafety: number;
}

export function scoreHarmonyCandidate(score: HarmonyCandidateScore): number {
  return (
    score.styleCompatibility * 0.25 +
    score.voiceLeadingQuality * 0.2 +
    score.grooveCompatibility * 0.15 +
    score.novelty * 0.1 +
    score.tensionFit * 0.15 +
    score.resolutionSafety * 0.15
  );
}

/** §18.11 探索硬限制 */
export interface TonalExplorationLimits {
  minBarsBetweenExplorations: number;
  maxModalColorBars: number;
  maxTension: number;
  requireResolutionPath: boolean;
}

/** 探索候选（借用和弦 / 临时 Modal Color，数据化） */
export interface ExcursionDef {
  fn: HarmonyFunction;
  /** 相对调性根音的和弦根音偏移 */
  degreeOffset: number;
  /** 相对和弦根音的和弦音（含延伸） */
  tones: number[];
  label: string;
  tension: number;
}

const MAJ = [0, 4, 7, 12];
const MIN = [0, 3, 7, 12];
const DOM7 = [0, 4, 7, 10];

/** 每个调式的短期探索候选（全部存在回归路径，§18.6 图合法） */
const EXCURSIONS: Record<SupportedMode, ExcursionDef[]> = {
  major: [
    { fn: "modal-color", degreeOffset: 10, tones: MAJ, label: "bVII", tension: 0.5 },
    { fn: "modal-color", degreeOffset: 8, tones: MAJ, label: "bVI", tension: 0.65 },
    { fn: "predominant", degreeOffset: 2, tones: MIN, label: "IIm", tension: 0.4 },
    { fn: "predominant", degreeOffset: 5, tones: MAJ, label: "IV", tension: 0.35 },
  ],
  "natural-minor": [
    { fn: "modal-color", degreeOffset: 8, tones: MAJ, label: "bVI", tension: 0.55 },
    { fn: "modal-color", degreeOffset: 3, tones: MAJ, label: "bIII", tension: 0.5 },
    { fn: "dominant", degreeOffset: 7, tones: DOM7, label: "V7", tension: 0.6 },
    { fn: "predominant", degreeOffset: 5, tones: MIN, label: "IVm", tension: 0.35 },
  ],
  dorian: [
    // Dorian 特征：大四度（含自然 6 级色彩音）
    { fn: "modal-color", degreeOffset: 5, tones: MAJ, label: "IV", tension: 0.45 },
    { fn: "modal-color", degreeOffset: 10, tones: MAJ, label: "bVII", tension: 0.4 },
    { fn: "modal-color", degreeOffset: 3, tones: MAJ, label: "bIII", tension: 0.55 },
    { fn: "dominant", degreeOffset: 7, tones: DOM7, label: "V7", tension: 0.6 },
  ],
  mixolydian: [
    { fn: "modal-color", degreeOffset: 10, tones: MAJ, label: "bVII", tension: 0.4 },
    { fn: "modal-color", degreeOffset: 8, tones: MAJ, label: "bVI", tension: 0.65 },
    { fn: "predominant", degreeOffset: 2, tones: MIN, label: "IIm", tension: 0.4 },
    { fn: "predominant", degreeOffset: 5, tones: MAJ, label: "IV", tension: 0.35 },
  ],
};

/** 探索槽覆盖（HarmonySlot 兼容形状） */
export interface TonalSlotOverride {
  rootPc: number;
  chordPcs: number[];
  scalePcs: number[];
  label: string;
  fn: HarmonyFunction;
}

export interface TonalUpdateEvent {
  type: "explore" | "return-home" | "resolve";
  label: string;
  labelEn: string;
}

export interface TonalUpdateOpts {
  /** 当前（计划内）和声槽功能/根音/标签 */
  slotFn: HarmonyFunction;
  slotRootPc: number;
  slotLabel: string;
  /** 段落类型（break/intro 保持简单和声，§18.11） */
  sectionType: string;
  energy: number;
  sectionTension: number;
  bpm: number;
  rng: Rng;
}

/**
 * Harmony Director：唯一能提交全局和声变化的模块（§18.3/§23）。
 * 虫子只能经 submitIntent 提建议；探索只在小节边界提交。
 */
export class TonalDirector {
  readonly context: GlobalTonalContext;
  private styleId: StyleId;
  private intents: (HarmonyIntent & { submittedBar: number })[] = [];
  private activeExcursion: {
    startBar: number;
    bars: number;
    override: TonalSlotOverride;
  } | null = null;
  private recentExcursionLabels: { bar: number; label: string }[] = [];
  private pendingResolutionDeadline = -1;
  /** 验证统计：探索次数 / 按期回归 Tonic 次数 */
  explorationCount = 0;
  resolutionSuccessCount = 0;

  constructor(rootPitchClass: number, styleId: StyleId, rng: Rng) {
    this.styleId = styleId;
    const mode = pickMode(styleId, rng);
    this.context = {
      rootPitchClass,
      mode,
      palette: buildTonalPalette(rootPitchClass, mode),
      harmonyState: {
        function: "tonic",
        chordLabel: "I",
        rootPc: rootPitchClass,
        tension: FUNCTION_TENSION.tonic,
        ageBars: 0,
      },
      resolutionPath: [],
      ageBars: 0,
      lastExplorationBar: -999,
    };
  }

  /** 调性切换（合法小节边界）：重建语境，保留 mode 与探索节律 */
  setRoot(rootPitchClass: number): void {
    const c = this.context;
    c.rootPitchClass = rootPitchClass;
    c.palette = buildTonalPalette(rootPitchClass, c.mode);
    c.harmonyState = {
      function: "tonic",
      chordLabel: "I",
      rootPc: rootPitchClass,
      tension: FUNCTION_TENSION.tonic,
      ageBars: 0,
    };
    c.resolutionPath = [];
    this.activeExcursion = null;
    this.pendingResolutionDeadline = -1;
  }

  /** 环境风格切换：按新风格权重重新选择调式（边界提交，§18.13） */
  setStyle(styleId: StyleId, rng: Rng): void {
    if (styleId === this.styleId) return;
    this.styleId = styleId;
    const mode = pickMode(styleId, rng);
    const c = this.context;
    if (mode !== c.mode) {
      c.mode = mode;
      c.palette = buildTonalPalette(c.rootPitchClass, mode);
      c.ageBars = 0;
    }
  }

  /** §18.9 虫子提交和声建议（不能直接修改全局调式） */
  submitIntent(intent: HarmonyIntent, bar: number): void {
    this.intents.push({ ...intent, submittedBar: bar });
    if (this.intents.length > 32) this.intents.splice(0, this.intents.length - 32);
  }

  /** 聚合未过期建议（确定性，无 rng） */
  private intentBias(bar: number): { tension: number; color: number; home: number } {
    let tension = 0;
    let color = 0;
    let home = 0;
    for (const it of this.intents) {
      if (bar - it.submittedBar > it.expiresAfterBars) continue;
      switch (it.type) {
        case "increase-tension":
          tension += it.strength;
          break;
        case "brighten":
        case "darken":
        case "modal-color":
          color += it.strength;
          break;
        case "stabilize":
        case "return-home":
          home += it.strength;
          break;
      }
    }
    return { tension, color, home };
  }

  /** 当前小节探索槽覆盖（仅探索窗口内有效） */
  slotOverride(bar: number): TonalSlotOverride | null {
    const ex = this.activeExcursion;
    if (!ex) return null;
    return bar >= ex.startBar && bar < ex.startBar + ex.bars ? ex.override : null;
  }

  get exploring(): boolean {
    return this.activeExcursion !== null;
  }

  /** §18.11 探索硬限制（高 BPM 减少探索频率） */
  private limits(bpm: number): TonalExplorationLimits {
    return {
      minBarsBetweenExplorations: bpm >= 160 ? 8 : 4,
      maxModalColorBars: 2,
      maxTension: 0.8,
      requireResolutionPath: true,
    };
  }

  /** 为候选构建回归路径（§18.7：任何探索候选必须存在回归路径） */
  private buildResolutionPath(fn: HarmonyFunction, afterBars: number): ResolutionStep[] {
    switch (fn) {
      case "modal-color":
        return [{ targetFunction: "tonic", targetChordLabel: "I", afterBars }];
      case "predominant":
        return [
          { targetFunction: "dominant", targetChordLabel: "V7", afterBars },
          { targetFunction: "tonic", targetChordLabel: "I", afterBars: afterBars + 2 },
        ];
      case "dominant":
        return [{ targetFunction: "tonic", targetChordLabel: "I", afterBars }];
      default:
        return [];
    }
  }

  /** 小节边界更新：结算建议 → 候选 → 评分 → 选择 → 提交（§18.10 管线） */
  update(bar: number, opts: TonalUpdateOpts): TonalUpdateEvent[] {
    const c = this.context;
    const events: TonalUpdateEvent[] = [];
    const { rng } = opts;
    c.ageBars++;

    // 清理过期建议
    this.intents = this.intents.filter((it) => bar - it.submittedBar <= it.expiresAfterBars);

    // ---- 探索窗口结束：回到计划和声，跟踪 Resolution Path 兑现 ----
    if (this.activeExcursion && bar >= this.activeExcursion.startBar + this.activeExcursion.bars) {
      this.activeExcursion = null;
    }

    const override = this.slotOverride(bar);
    const fn = override ? override.fn : opts.slotFn;
    const rootPc = override ? override.rootPc : opts.slotRootPc;
    const label = override ? override.label : opts.slotLabel;

    // Resolution 跟踪：探索后 4 小节内回到 Tonic 记为成功
    if (this.pendingResolutionDeadline >= 0 && !override) {
      if (fn === "tonic") {
        this.resolutionSuccessCount++;
        this.pendingResolutionDeadline = -1;
        c.resolutionPath = [];
        events.push({ type: "return-home", label: "回到 Tonic", labelEn: "back to tonic" });
      } else if (bar > this.pendingResolutionDeadline) {
        this.pendingResolutionDeadline = -1; // 超期未归（验证器统计）
      }
    }

    const prevFn = c.harmonyState.function;
    c.harmonyState = {
      function: fn,
      chordLabel: label,
      rootPc,
      tension: override ? override.fn === "modal-color" ? 0.6 : FUNCTION_TENSION[override.fn] : FUNCTION_TENSION[fn],
      ageBars: prevFn === fn ? c.harmonyState.ageBars + 1 : 0,
      previousFunction: prevFn,
    };

    // ---- 探索决策（§18.10/§18.11 硬约束过滤）----
    const lim = this.limits(opts.bpm);
    const bias = this.intentBias(bar);
    const eligibleSection = opts.sectionType !== "intro" && opts.sectionType !== "break";
    const cooledDown = bar - c.lastExplorationBar >= lim.minBarsBetweenExplorations;
    const stateMature = c.harmonyState.ageBars >= 1;
    if (!override && eligibleSection && cooledDown && stateMature) {
      const drive =
        0.22 +
        opts.energy * 0.12 +
        Math.min(0.25, bias.color * 0.12 + bias.tension * 0.08) -
        Math.min(0.15, bias.home * 0.1);
      if (rng.chance(Math.max(0.05, drive))) {
        const committed = this.commitExploration(bar, opts, bias, lim);
        if (committed) {
          events.push({
            type: "explore",
            label: `和声探索 ${committed.label}`,
            labelEn: `explore ${committed.label}`,
          });
        }
      }
    }
    return events;
  }

  /** 候选生成 → 评分 → 硬约束 → seed RNG 选择 → Resolution Path（§18.10） */
  private commitExploration(
    bar: number,
    opts: TonalUpdateOpts,
    bias: { tension: number; color: number; home: number },
    lim: TonalExplorationLimits
  ): TonalSlotOverride | null {
    const c = this.context;
    const { rng } = opts;
    const currentFn = c.harmonyState.function;
    const allowed = ALLOWED_TRANSITIONS[currentFn];

    // 候选：当前调式的探索表，过滤状态图非法跳转与张力上限（硬约束）
    const candidates = EXCURSIONS[c.mode].filter(
      (e) => allowed.includes(e.fn) && e.tension <= lim.maxTension
    );
    if (candidates.length === 0) return null;

    this.recentExcursionLabels = this.recentExcursionLabels.filter((r) => bar - r.bar <= 16);
    const targetTension = Math.min(
      lim.maxTension,
      0.35 + opts.sectionTension * 0.3 + Math.min(0.3, bias.tension * 0.15) - Math.min(0.2, bias.home * 0.1)
    );

    const scored = candidates.map((e) => {
      const rootDist = Math.min(
        (e.degreeOffset + 12) % 12,
        (12 - (e.degreeOffset % 12) + 12) % 12
      );
      const path = this.buildResolutionPath(e.fn, 1);
      const score: HarmonyCandidateScore = {
        styleCompatibility: 1 - Math.abs(e.tension - MODE_PROFILES[c.mode].tension - 0.15),
        voiceLeadingQuality: 1 - Math.min(1, rootDist / 7),
        grooveCompatibility: 0.5 + opts.energy * 0.5,
        novelty: this.recentExcursionLabels.some((r) => r.label === e.label) ? 0.25 : 1,
        tensionFit: 1 - Math.min(1, Math.abs(e.tension - targetTension) * 2),
        resolutionSafety: lim.requireResolutionPath
          ? path.length === 1
            ? 1
            : path.length === 2
              ? 0.75
              : 0
          : 0.5,
      };
      return { e, path, total: scoreHarmonyCandidate(score) };
    });

    // 确定性选择：按评分加权（seed RNG 流）
    const pick = rng.weighted(scored, scored.map((s) => Math.max(0.01, s.total)));
    const ex = pick.e;
    if (lim.requireResolutionPath && pick.path.length === 0) return null;

    const limBars = ex.fn === "modal-color" ? lim.maxModalColorBars : 2;
    const bars = Math.min(limBars, 1 + (rng.chance(0.3) ? 1 : 0));
    const rootPc = (c.rootPitchClass + ex.degreeOffset) % 12;
    const override: TonalSlotOverride = {
      rootPc,
      chordPcs: ex.tones.map((t) => (rootPc + t) % 12),
      // 探索期间旋律声部仍读全局调式音阶（统一语境，§18.4）
      scalePcs: c.palette.scalePcs,
      label: ex.label,
      fn: ex.fn,
    };
    this.activeExcursion = { startBar: bar, bars, override };
    c.resolutionPath = pick.path.map((s) => ({ ...s, afterBars: s.afterBars }));
    c.lastExplorationBar = bar;
    this.explorationCount++;
    this.pendingResolutionDeadline = bar + bars + 4;
    this.recentExcursionLabels.push({ bar, label: ex.label });
    return override;
  }
}

/** 按风格权重确定性选择调式（§18.12 StyleModeWeights） */
export function pickMode(styleId: StyleId, rng: Rng): SupportedMode {
  const w = STYLE_MODE_WEIGHTS[styleId];
  return rng.weighted(
    ["major", "natural-minor", "dorian", "mixolydian"] as const,
    [w.major, w.naturalMinor, w.dorian, w.mixolydian]
  );
}

/** 计划和声槽标签 → 和声功能（§18.6 状态图输入） */
export function functionForSlotLabel(label: string): HarmonyFunction {
  const suf = label.trim().split(/\s+/).pop() ?? "";
  switch (suf) {
    case "I":
    case "Imaj7":
      return "tonic";
    case "IV":
    case "IIm7":
    case "IIm":
      return "predominant";
    case "V7":
      return "dominant";
    case "bVII":
    case "bVI":
    case "bIII":
      return "modal-color";
    default:
      return "tonic";
  }
}
