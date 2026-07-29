/* PixelKey — 主按键（design.md §5.1）
   --bg-raised 底 · 2px --line-strong 边 · 3px 3px 0 硬阴影
   Hover 底升一档；Active 位移 (2px,2px) + 阴影塌陷 1px 1px 0。圆角 2px。 */

import * as React from "react";
import { cn } from "@/lib/utils";

export interface PixelKeyProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** 紧凑尺寸（虫卡塑形键 / 顶栏小键） */
  size?: "sm" | "md" | "lg";
}

const sizeClass: Record<NonNullable<PixelKeyProps["size"]>, string> = {
  sm: "h-7 px-2 text-[10px]",
  md: "h-9 px-3 text-xs",
  lg: "h-12 px-5 text-sm",
};

export const PixelKey = React.forwardRef<HTMLButtonElement, PixelKeyProps>(
  ({ className, size = "md", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        "pixel-key inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer whitespace-nowrap",
        sizeClass[size],
        className
      )}
      {...props}
    />
  )
);
PixelKey.displayName = "PixelKey";

export default PixelKey;
