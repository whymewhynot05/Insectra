/* DigitalReadout — LCD 数码读数窗（design.md §5.2）
   --bg-inset 内槽 + 1px --line 边 + Press Start 2P 数字；
   内槽顶部 1px 内阴影制造 LCD 凹感。数值变化不做翻滚动画。 */

import { cn } from "@/lib/utils";

export interface DigitalReadoutProps {
  /** 主读数（如 `128` / `BAR 012 · 3/4`） */
  value: string;
  /** 左上角微标签（如 `BPM` / `BAR:BEAT`） */
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClass: Record<NonNullable<DigitalReadoutProps["size"]>, string> = {
  sm: "px-2 py-1 text-[9px]",
  md: "px-2.5 py-1.5 text-[11px]",
  lg: "px-3 py-2 text-[16px]",
};

export function DigitalReadout({
  value,
  label,
  size = "md",
  className,
}: DigitalReadoutProps) {
  return (
    <div
      className={cn(
        "lcd-inset font-pixel inline-flex flex-col gap-0.5 whitespace-nowrap text-cream",
        sizeClass[size],
        className
      )}
    >
      {label && (
        <span className="text-micro font-sans leading-none text-cream-mute">
          {label}
        </span>
      )}
      <span className="leading-none">{value}</span>
    </div>
  );
}

export default DigitalReadout;
