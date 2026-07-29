/* ============================================================
   colorStore.ts — 虫子自定义颜色系统（独立于 jamStore，persist 本地）
   - overrides: creatureId → hex（覆盖物种身份色；null = 恢复物种默认）
   - localStorage 持久化（zustand persist）
   - 虫离场自动清理 override（订阅 jamStore.creatures 增删）；
     种子 reroll 保持乐队 id 不变 → override 自然保留
   生效范围：StageCanvas sprite 身体色 / 虫卡身份色 / 气泡边框 /
   Dock 在场列表 / 提醒 Feed 圆点（各渲染层经 resolveCreatureColor 读取）
   ============================================================ */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Species } from "@/engine/types";
import { SPECIES_HEX } from "@/components/stage/sprites";
import { useJamStore } from "@/state/jamStore";

/** 预设像素色板（10 色，与暖调深色主题协调；前 6 色 = DIY 点缀色板） */
export const CREATURE_COLOR_SWATCHES: { hex: string; label: string }[] = [
  { hex: "#E05A3A", label: "砖红" },
  { hex: "#E8A33A", label: "琥珀金" },
  { hex: "#8FA653", label: "橄榄绿" },
  { hex: "#5FA8A0", label: "哑光青" },
  { hex: "#EFE3CE", label: "米白" },
  { hex: "#F08A2E", label: "主橙" },
  { hex: "#D8C24A", label: "麦芽黄" },
  { hex: "#B87A4E", label: "陶土棕" },
  { hex: "#7FA88F", label: "灰绿" },
  { hex: "#C98A8A", label: "枯粉" },
];

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

/** 校验并规范化 hex（非法返回 null） */
export function normalizeHex(color: string): string | null {
  const c = color.trim();
  return HEX_RE.test(c) ? c.toUpperCase() : null;
}

interface ColorState {
  overrides: Record<string, string>;
  /** 设置某虫自定义色；color = null 恢复物种默认色 */
  setCreatureColor(id: string, color: string | null): void;
  /** 清理不在 id 名单内的 override（虫离场） */
  pruneCreatureColors(ids: string[]): void;
}

export const useColorStore = create<ColorState>()(
  persist(
    (set) => ({
      overrides: {},
      setCreatureColor(id, color) {
        set((s) => {
          const next = { ...s.overrides };
          const hex = color ? normalizeHex(color) : null;
          if (hex) next[id] = hex;
          else delete next[id];
          return { overrides: next };
        });
      },
      pruneCreatureColors(ids) {
        set((s) => {
          const keep = new Set(ids);
          let changed = false;
          const next: Record<string, string> = {};
          for (const [k, v] of Object.entries(s.overrides)) {
            if (keep.has(k)) next[k] = v;
            else changed = true;
          }
          return changed ? { overrides: next } : s;
        });
      },
    }),
    { name: "insectra-creature-colors" }
  )
);

/* 虫离场（含引擎侧优雅离场完成）→ 自动清理 override。
   仅在 creatures 引用变化时检查，4Hz 快照无开销。 */
useJamStore.subscribe((s, prev) => {
  if (s.creatures === prev.creatures) return;
  useColorStore.getState().pruneCreatureColors(s.creatures.map((c) => c.id));
});

/** 解析虫子当前身份色：override 优先于物种色 */
export function resolveCreatureColor(
  overrides: Record<string, string>,
  id: string,
  species: Species
): string {
  return overrides[id] ?? SPECIES_HEX[species];
}

/** React hook：订阅某虫当前身份色（override 优先） */
export function useCreatureColor(id: string, species: Species): string {
  return useColorStore((s) => s.overrides[id] ?? SPECIES_HEX[species]);
}
