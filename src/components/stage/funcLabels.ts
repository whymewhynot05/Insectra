/* ============================================================
   funcLabels.ts — 音乐职能标签可视化（方案 §22 最小实现）
   引擎快照 CreatureView.musicalFunction 的中文微标签与配色纪律：
   foundation=地基(物种色) / harmony-bed=和声铺底(暖绿) /
   support=支撑(米白暗) / foreground=前景(琥珀) /
   fill=填充(琥珀闪烁) / resting=休息(灰)
   ============================================================ */

import type { MusicalFunction, Species } from "@/engine/types";

export const FUNC_LABEL: Record<MusicalFunction, string> = {
  foundation: "地基",
  "harmony-bed": "和声铺底",
  support: "支撑",
  foreground: "前景",
  fill: "填充",
  resting: "休息",
};

/** 职能徽章色（foundation 需传入物种色；fill 返回琥珀高亮，闪烁由调用方加动画类） */
export function funcColor(fn: MusicalFunction, species: Species): string {
  switch (fn) {
    case "foundation":
      return SPECIES_VAR[species];
    case "harmony-bed":
      return "var(--signal-good)";
    case "support":
      return "var(--cream-dim)";
    case "foreground":
      return "var(--amber)";
    case "fill":
      return "var(--amber-hi)";
    case "resting":
      return "var(--cream-mute)";
  }
}

const SPECIES_VAR: Record<Species, string> = {
  drum: "var(--sp-drum)",
  bass: "var(--sp-bass)",
  chord: "var(--sp-chord)",
  lead: "var(--sp-lead)",
};
