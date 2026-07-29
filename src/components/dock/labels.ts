/* Dock 面板共用文案映射 —— 中文标签 + 英文等宽值（design.md §3 纪律）
   枚举值全部来自 engine/types.ts 契约，不自由扩展。 */

import type {
  InteractionType,
  Layer,
  PhraseShape,
  RhythmStructure,
  Species,
  StyleLanguage,
  TimeFeel,
  TrackMode,
} from "@/engine/types";

export const SPECIES_ORDER: Species[] = ["drum", "bass", "chord", "lead"];

/** 物种声部职责一句话（方案 §6） */
export const SPECIES_DUTY: Record<Species, string> = {
  drum: "节奏骨架 · 群体重音 · Groove 恢复",
  bass: "低频中心 · 稳定 riff · 节奏锚点",
  chord: "和声色彩 · 背景留白 · 环境呼吸",
  lead: "主奏动机 · Call & Response · 张力制造",
};

export const TIME_FEEL_LABELS: Record<TimeFeel, string> = {
  ahead: "抢拍",
  behind: "拖拍",
  swing: "Swing",
  "free-drift": "自由漂移",
  "on-beat": "强拍稳定",
};

export const RHYTHM_LABELS: Record<RhythmStructure, string> = {
  syncopated: "切分",
  triplet: "三连音",
  repetitive: "强重复",
  "cross-bar": "跨小节",
  "irregular-group": "不规则分组",
  polyrhythmic: "复节奏倾向",
};

export const PHRASE_LABELS: Record<PhraseShape, string> = {
  "short-fragments": "短促碎句",
  "long-lines": "长线条",
  sparse: "大量留白",
  dense: "高频密集",
  gradual: "渐进展开",
  burst: "突然爆发",
};

export const INTERACTION_LABELS: Record<InteractionType, string> = {
  respond: "回应",
  imitate: "模仿",
  interrupt: "打断",
  contradict: "反驳",
  follow: "跟随",
  persist: "坚持",
  "leave-space": "留白",
};

export const STYLE_LABELS: Record<StyleLanguage, string> = {
  "rock-punk": "Rock-Punk",
  bebop: "Bebop",
};

export const LAYER_LABELS: Record<Layer, string> = {
  foreground: "前",
  midground: "中",
  background: "后",
};

/** 在场状态中文微标签（方案 §12.3：离场须奏完乐句，禁止硬切） */
export const STATE_LABELS: Record<
  "listening" | "entering" | "active" | "exiting",
  string
> = {
  listening: "监听中",
  entering: "入场中",
  active: "演奏中",
  exiting: "离场中…",
};

export const TRACK_MODE_LABELS: Record<TrackMode, string> = {
  "per-creature": "每虫一轨",
  "per-species": "每物种一轨",
  "per-function": "按功能分轨",
};
