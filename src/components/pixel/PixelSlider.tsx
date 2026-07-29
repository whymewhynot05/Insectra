/* PixelSlider — 包装 shadcn Slider 的像素皮肤（design.md §5.2）
   轨道：8px --bg-inset 槽 + 1px 边；滑块：12×20px 像素竖块
   （2px 边 + 硬阴影）；刻度为 hairline 短刻线，不用圆点。 */

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

export interface PixelSliderProps
  extends Omit<React.ComponentProps<typeof SliderPrimitive.Root>, "orientation"> {
  /** 显示短刻线刻度（hairline，非圆点） */
  ticks?: number;
  orientation?: "horizontal" | "vertical";
}

export function PixelSlider({
  className,
  ticks = 0,
  orientation = "horizontal",
  min = 0,
  max = 100,
  value,
  defaultValue,
  ...props
}: PixelSliderProps) {
  const horizontal = orientation === "horizontal";
  const values = React.useMemo(
    () =>
      Array.isArray(value)
        ? value
        : Array.isArray(defaultValue)
          ? defaultValue
          : [min],
    [value, defaultValue, min]
  );

  return (
    <div
      className={cn(
        "relative",
        horizontal ? "w-full py-2" : "h-full px-2",
        className
      )}
    >
      <SliderPrimitive.Root
        min={min}
        max={max}
        value={value}
        defaultValue={defaultValue}
        orientation={orientation}
        className={cn(
          "relative flex touch-none select-none items-center",
          horizontal ? "h-5 w-full" : "h-full w-5 flex-col",
          "data-[disabled]:opacity-50"
        )}
        {...props}
      >
        <SliderPrimitive.Track
          className={cn(
            "relative grow overflow-hidden border border-line bg-inset",
            horizontal ? "h-2 w-full" : "h-full w-2"
          )}
        >
          <SliderPrimitive.Range
            className={cn("absolute bg-amber", horizontal ? "h-full" : "w-full")}
          />
        </SliderPrimitive.Track>
        {values.map((_, i) => (
          <SliderPrimitive.Thumb
            key={i}
            aria-label="value"
            className={cn(
              "block h-5 w-3 shrink-0 rounded-none border-2 border-line-strong bg-raised",
              "shadow-[2px_2px_0_rgba(0,0,0,0.55)] cursor-grab active:cursor-grabbing",
              "hover:bg-line focus-visible:bg-line disabled:pointer-events-none disabled:opacity-50"
            )}
          />
        ))}
      </SliderPrimitive.Root>
      {ticks > 1 && horizontal && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-[6px] bottom-0 flex justify-between"
        >
          {Array.from({ length: ticks }, (_, i) => (
            <span key={i} className="block h-1 w-px bg-line" />
          ))}
        </div>
      )}
      {ticks > 1 && !horizontal && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-[6px] right-0 flex flex-col justify-between"
        >
          {Array.from({ length: ticks }, (_, i) => (
            <span key={i} className="block h-px w-1 bg-line" />
          ))}
        </div>
      )}
    </div>
  );
}

export default PixelSlider;
