/* AmberKey — 主 CTA（design.md §5.1）
   同 PixelKey 结构，底色 --amber、文字 #1A1005、硬阴影 --amber-deep。
   rec 模式带 ● 红点闪烁（REC 语言）。 */

import * as React from "react";
import { cn } from "@/lib/utils";

export interface AmberKeyProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: "sm" | "md" | "lg";
  /** 捕获按钮：左侧红色 REC 圆点（1s 步进闪烁） */
  rec?: boolean;
}

const sizeClass: Record<NonNullable<AmberKeyProps["size"]>, string> = {
  sm: "h-7 px-2 text-[10px]",
  md: "h-9 px-3 text-xs",
  lg: "h-14 px-6 text-sm",
};

export const AmberKey = React.forwardRef<HTMLButtonElement, AmberKeyProps>(
  ({ className, size = "md", rec = false, type = "button", children, ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        "pixel-key pixel-key-amber inline-flex items-center justify-center gap-2 font-bold cursor-pointer whitespace-nowrap",
        sizeClass[size],
        className
      )}
      {...props}
    >
      {rec && (
        <span
          aria-hidden
          className="animate-rec-blink inline-block size-2 rounded-none"
          style={{ backgroundColor: "var(--signal-chaos)" }}
        />
      )}
      {children}
    </button>
  )
);
AmberKey.displayName = "AmberKey";

export default AmberKey;
