/* SegmentMeter — 10 格 LED 分段电平表（design.md §5.2）
   每格 4×12px、间隔 2px，逐格点亮而非平滑填充；末 3 格过热区。
   格色随语义：stability=绿→黄→红三段；level=米白→橙。 */

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type SegmentColorMode = "stability" | "level";

export interface SegmentMeterProps {
  /** 0–1 */
  value: number;
  colorMode?: SegmentColorMode;
  /** 红区时末格 2Hz 闪烁（§6 告警动效） */
  dangerFlash?: boolean;
  className?: string;
  ariaLabel?: string;
}

const SEGMENTS = 10;
const OVERHEAT_FROM = 7; // 末 3 格（index 7/8/9）

function litColor(index: number, mode: SegmentColorMode): string {
  if (mode === "stability") {
    if (index < 6) return "var(--signal-good)";
    if (index < 8) return "var(--signal-edge)";
    return "var(--signal-chaos)";
  }
  // level：米白 → 橙（过热区橙）
  return index >= OVERHEAT_FROM ? "var(--amber)" : "var(--cream)";
}

export function SegmentMeter({
  value,
  colorMode = "level",
  dangerFlash = false,
  className,
  ariaLabel,
}: SegmentMeterProps) {
  const lit = Math.round(Math.min(1, Math.max(0, value)) * SEGMENTS);
  const danger = dangerFlash && value < 0.35;

  // 末格 2Hz 闪烁（稳定度红区）
  const [flashOn, setFlashOn] = useState(true);
  useEffect(() => {
    if (!danger) return;
    const h = setInterval(() => setFlashOn((v) => !v), 500);
    return () => clearInterval(h);
  }, [danger]);

  return (
    <div
      role="meter"
      aria-valuemin={0}
      aria-valuemax={1}
      aria-valuenow={Number(value.toFixed(2))}
      aria-label={ariaLabel}
      className={cn("inline-flex items-end gap-[2px]", className)}
    >
      {Array.from({ length: SEGMENTS }, (_, i) => {
        const isLit = i < lit;
        const isLastLitDanger = danger && i === SEGMENTS - 1 && isLit;
        const visible = isLastLitDanger ? flashOn : true;
        return (
          <span
            key={i}
            aria-hidden
            className="block h-[12px] w-[4px] shrink-0 transition-[opacity] duration-100"
            style={{
              backgroundColor: isLit ? litColor(i, colorMode) : "var(--bg-inset)",
              boxShadow: isLit
                ? "none"
                : "inset 0 0 0 1px var(--line)",
              opacity: visible ? 1 : 0.15,
            }}
          />
        );
      })}
    </div>
  );
}

export default SegmentMeter;
