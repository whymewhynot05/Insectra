/* LEDToggle — 像素分段模式切换（design.md §5.1）
   直角硬边容器内多个方块选项；选中项的 5px 方形 LED 点亮，
   底部扫描条以离散步进完成切换。 */

import { cn } from "@/lib/utils";

export interface LEDToggleOption<T extends string> {
  value: T;
  label: string;
}

export interface LEDToggleProps<T extends string> {
  options: LEDToggleOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  /** 无障碍分组标签 */
  ariaLabel?: string;
}

export function LEDToggle<T extends string>({
  options,
  value,
  onChange,
  className,
  ariaLabel,
}: LEDToggleProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn("pixel-toggle inline-flex items-stretch bg-inset", className)}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            data-state={active ? "active" : "inactive"}
            onClick={() => onChange(opt.value)}
            className={cn(
              "pixel-toggle-segment text-micro inline-flex min-h-7 cursor-pointer items-center gap-1.5 whitespace-nowrap px-2.5 py-1",
              active ? "text-cream" : "text-cream-dim hover:text-cream"
            )}
          >
            <span
              aria-hidden
              className="pixel-toggle-led inline-block size-[5px] shrink-0"
              style={
                active
                  ? {
                      backgroundColor: "var(--amber-hi)",
                      boxShadow:
                        "0 0 0 1px var(--amber-deep), 0 0 5px var(--amber-hi)",
                    }
                  : {
                      backgroundColor: "var(--line-strong)",
                      boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.45)",
                    }
              }
            />
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export default LEDToggle;
