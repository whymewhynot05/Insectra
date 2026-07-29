/* PixelSelect — 枚举下拉（design.md §5.3）
   触发器同 PixelKey 皮肤（2px --line-strong 边 + 硬阴影）；
   下拉面板 --bg-panel + 2px 边 + 硬阴影，选项高亮左侧 4px 橙条。
   只读使用 radix 原语，不改 ui/select.tsx。 */

import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PixelSelectOption<T extends string> {
  value: T;
  /** 中文主标签 */
  label: string;
  /** 右侧英文等宽值（可选） */
  mono?: string;
}

export interface PixelSelectProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: PixelSelectOption<T>[];
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function PixelSelect<T extends string>({
  value,
  onChange,
  options,
  disabled = false,
  className,
  ariaLabel,
}: PixelSelectProps<T>) {
  return (
    <SelectPrimitive.Root
      value={value}
      onValueChange={(v) => onChange(v as T)}
      disabled={disabled}
    >
      <SelectPrimitive.Trigger
        aria-label={ariaLabel}
        className={cn(
          "pixel-key inline-flex h-7 w-full cursor-pointer items-center justify-between gap-1.5 whitespace-nowrap px-2",
          "font-mono-data text-[11px] leading-none text-cream",
          "disabled:cursor-not-allowed disabled:text-cream-mute disabled:shadow-none",
          className
        )}
      >
        <SelectPrimitive.Value />
        <SelectPrimitive.Icon asChild>
          <ChevronDown className="size-3 shrink-0 opacity-60" strokeWidth={1.5} />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={4}
          className={cn(
            "z-50 max-h-64 min-w-[var(--radix-select-trigger-width)] overflow-y-auto",
            "border-2 border-line-strong bg-panel shadow-[3px_3px_0_rgba(0,0,0,0.55)]"
          )}
        >
          <SelectPrimitive.Viewport className="p-1">
            {options.map((opt) => (
              <SelectPrimitive.Item
                key={opt.value}
                value={opt.value}
                className={cn(
                  "relative flex cursor-pointer select-none items-center justify-between gap-3 px-2 py-1.5 outline-none",
                  "font-mono-data text-[11px] text-cream-dim",
                  "data-[highlighted]:bg-raised data-[highlighted]:text-cream",
                  "data-[highlighted]:shadow-[inset_4px_0_0_var(--amber)]",
                  "data-[state=checked]:text-cream"
                )}
              >
                <SelectPrimitive.ItemText>
                  <span className="inline-flex items-baseline gap-2 whitespace-nowrap">
                    <span className="whitespace-nowrap">{opt.label}</span>
                    {opt.mono && (
                      <span className="whitespace-nowrap text-[9px] text-cream-mute">{opt.mono}</span>
                    )}
                  </span>
                </SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator>
                  <Check className="size-3 text-amber" strokeWidth={1.5} />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

export default PixelSelect;
