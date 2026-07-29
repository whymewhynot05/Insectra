/* BugSprite — 16×16 像素虫预览（dock-panels.md §1.2 / §2）
   代码绘制，无任何图片资产；外观与音乐行为完全解耦（方案 §12.4）——
   仅预览用，不影响引擎。每物种一个基础造型 + 体型变体 + 点缀色换色。 */

import { useEffect, useRef } from "react";
import type { Species } from "@/engine/types";
import type { CreatureDefinitionId } from "@/content/types";
import { cn } from "@/lib/utils";
import {
  getSpriteCanvas,
  type AppearanceVariant,
} from "@/components/stage/sprites";
import { useVisualPreferencesStore } from "@/state/visualPreferencesStore";

// eslint-disable-next-line react-refresh/only-export-components
export const SPECIES_HEX: Record<Species, string> = {
  drum: "#E05A3A",
  bass: "#E8A33A",
  chord: "#8FA653",
  lead: "#5FA8A0",
};

/** 点缀色板：四物种色 + 米白 + 琥珀（dock-panels.md §2） */
// eslint-disable-next-line react-refresh/only-export-components
export const ACCENT_PALETTE: { hex: string; label: string }[] = [
  { hex: "#E05A3A", label: "砖红" },
  { hex: "#E8A33A", label: "琥珀金" },
  { hex: "#8FA653", label: "橄榄绿" },
  { hex: "#5FA8A0", label: "哑光青" },
  { hex: "#EFE3CE", label: "米白" },
  { hex: "#F08A2E", label: "主橙" },
];

const GRID = 16;

export interface BugSpriteProps {
  species: Species;
  skinId?: CreatureDefinitionId;
  /** 体型变体 0/1/2 */
  variant?: number;
  /** 点缀色（默认物种色） */
  accent?: string;
  /** 显示边长 px（canvas 本体恒为 16×16，CSS 放大 + pixelated） */
  size?: number;
  /** 组件目录和组装选择器可设为 false，以同时展示三套原始设计。 */
  respectComfortMode?: boolean;
  className?: string;
}

export function BugSprite({
  species,
  skinId,
  variant = 0,
  accent,
  size = 24,
  respectComfortMode = true,
  className,
}: BugSpriteProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const abstractCreatureMode = useVisualPreferencesStore(
    (state) => state.abstractCreatureMode
  );
  const localVariant = Math.max(0, Math.min(2, variant)) as AppearanceVariant;
  const effectiveVariant: AppearanceVariant =
    respectComfortMode && abstractCreatureMode
    ? 2
    : localVariant;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, GRID, GRID);
    ctx.drawImage(
      getSpriteCanvas(
        species,
        variant,
        0,
        "normal",
        accent ?? SPECIES_HEX[species],
        skinId,
        effectiveVariant
      ),
      0,
      0
    );
  }, [species, skinId, variant, accent, effectiveVariant]);

  return (
    <canvas
      ref={canvasRef}
      width={GRID}
      height={GRID}
      aria-hidden
      className={cn("pixelated block shrink-0", className)}
      style={{ width: size, height: size, imageRendering: "pixelated" }}
    />
  );
}

export default BugSprite;
