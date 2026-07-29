/* SpeciesBadge — 物种标签（design.md §5.3）
   10px 等宽文字 + 物种色 6px 方点（方形，不用圆点——像素血统）。 */

import type { Species } from "@/engine/types";
import { SPECIES_META } from "@/engine/types";
import { cn } from "@/lib/utils";

const SPECIES_COLOR: Record<Species, string> = {
  drum: "var(--sp-drum)",
  bass: "var(--sp-bass)",
  chord: "var(--sp-chord)",
  lead: "var(--sp-lead)",
};

export interface SpeciesBadgeProps {
  species: Species;
  /** 显示英文标签（默认显示中文） */
  en?: boolean;
  /** 自定义身份色（hex；覆盖物种色方点） */
  color?: string;
  className?: string;
}

export function SpeciesBadge({ species, en = false, color, className }: SpeciesBadgeProps) {
  const meta = SPECIES_META[species];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap border border-line bg-panel px-1.5 py-0.5",
        "font-mono text-[10px] leading-none text-cream-dim",
        className
      )}
    >
      <span
        aria-hidden
        className="block size-1.5 shrink-0 rounded-none"
        style={{ backgroundColor: color ?? SPECIES_COLOR[species] }}
      />
      {en ? meta.labelEn : meta.label}
    </span>
  );
}

export default SpeciesBadge;
