/* Dock 共享小组件：分区标题（design.md §3 面板标题规格）
   像素体 10px 全大写 + 可选中文并列 + 右侧插槽；hairline 由调用方控制。 */

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SectionTitleProps {
  /** 像素体英文标签（全大写） */
  en: string;
  /** 中文并列标签 */
  zh?: string;
  right?: ReactNode;
  className?: string;
}

export function SectionTitle({ en, zh, right, className }: SectionTitleProps) {
  return (
    <div className={cn("flex items-center justify-between gap-2", className)}>
      {/* 标题永不逐字竖排：中英标签均 nowrap + shrink-0 */}
      <div className="flex shrink-0 items-baseline gap-2 whitespace-nowrap">
        {zh && (
          <span className="whitespace-nowrap font-sans-ind text-[11px] font-medium text-cream-dim">
            {zh}
          </span>
        )}
        <span className="text-panel-title whitespace-nowrap">{en}</span>
      </div>
      {right && <div className="min-w-0 shrink-0">{right}</div>}
    </div>
  );
}

export default SectionTitle;
