/* Layout — 应用布局骨架（design.md §4）
   顶部 56px TOP BAR / 右侧 420px DOCK（可折叠 48px）/
   中央 STAGE / 底部 36px STATUS STRIP。
   骨架只提供结构、尺寸、背景与 hairline 分隔；
   具体内容由后续代理填充到各 slot。 */

import { useState, type ReactNode } from "react";
import { PanelRightClose, PanelRightOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import BootOverlay from "@/components/BootOverlay";
import {
  TopBarLeft,
  TopBarCenter,
  TopBarRight,
  StatusStability,
  StatusLayers,
  StatusStyleVec,
} from "@/components/stage";
import { DockPanel } from "@/components/dock/DockPanel";

export default function Layout({ children }: { children?: ReactNode }) {
  const [dockCollapsed, setDockCollapsed] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 1280
  );

  return (
    <div className="flex min-h-[100dvh] flex-col bg-app text-cream">
      {/* <1024px 提示条（jam-stage.md §7） */}
      <div
        className="flex h-6 items-center justify-center border-b border-line bg-panel font-mono text-[10px] lg:hidden"
        style={{ color: "var(--signal-edge)" }}
      >
        窗口过窄 · 请加宽以获得完整舞台
      </div>

      {/* ============ TOP BAR 56px ============ */}
      <header
        id="topbar"
        className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-line px-4 backdrop-blur-[6px]"
        style={{ backgroundColor: "color-mix(in srgb, var(--bg-app) 92%, transparent)" }}
      >
        {/* 左段：Logo / 数码读数窗 */}
        <div id="topbar-left" className="flex min-w-0 items-center gap-3">
          <TopBarLeft />
        </div>
        {/* 中段：环境控制组 */}
        <div id="topbar-center" className="flex min-w-0 flex-1 items-center justify-center gap-4">
          <TopBarCenter />
        </div>
        {/* 右段：动作组 */}
        <div id="topbar-right" className="flex shrink-0 items-center gap-2">
          <TopBarRight />
        </div>
      </header>

      {/* ============ 中段：STAGE + DOCK（覆盖层） ============ */}
      <div className="relative flex min-h-0 flex-1">
        {/* STAGE（Canvas，始终满宽——Dock 展开/收起不改变页面与舞台尺寸） */}
        <main
          id="stage"
          className="relative min-w-0 flex-1 overflow-hidden"
          style={{ backgroundColor: "var(--bg-void)" }}
        >
          <div className="scanlines pointer-events-none absolute inset-0 z-10" />
          <div id="stage-slot" className="absolute inset-0">
            {children}
          </div>
        </main>

        {/* DOCK 覆盖层：420px 抽屉从舞台右侧滑入滑出（transform 动画，不占文档流），
            高度固定在 topbar(56px) 与状态条(36px) 之间，内容超出内部滚动。
            折叠时整体右移仅露出 48px 触发条（同样覆盖式）。
            420px = 48px 图标栏 + 372px 内容：保证中文标题/标签不逐字竖排。 */}
        <aside
          id="dock"
          data-collapsed={dockCollapsed}
          className={cn(
            "absolute inset-y-0 right-0 z-30 flex w-[420px] border-l border-line bg-panel",
            "transition-transform duration-150 ease-out",
            dockCollapsed && "translate-x-[372px]"
          )}
          style={{ boxShadow: "-4px 0 0 rgba(0,0,0,0.35)" }}
        >
          {/* 48px 图标栏（折叠时唯一可见部分，design.md §4） */}
          <div className="flex w-12 shrink-0 flex-col border-r border-line">
            <button
              type="button"
              aria-label={dockCollapsed ? "展开面板" : "折叠面板"}
              title={dockCollapsed ? "展开面板" : "折叠面板"}
              onClick={() => setDockCollapsed((v) => !v)}
              className="flex h-9 w-full cursor-pointer items-center justify-center border-b border-line text-cream-mute hover:bg-raised hover:text-cream"
            >
              {dockCollapsed ? (
                <PanelRightOpen className="size-4" strokeWidth={1.5} />
              ) : (
                <PanelRightClose className="size-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
          <div id="dock-slot" className="min-h-0 min-w-0 flex-1 overflow-hidden">
            <DockPanel />
          </div>
        </aside>
      </div>

      {/* ============ STATUS STRIP 36px ============ */}
      <footer
        id="status-strip"
        className="flex h-9 shrink-0 items-stretch border-t border-line bg-app"
      >
        <div id="status-stability" className="flex flex-1 items-center gap-2 px-3">
          <StatusStability />
        </div>
        <div
          id="status-layers"
          className="flex flex-1 items-center gap-2 border-l border-line px-3"
        >
          <StatusLayers />
        </div>
        <div
          id="status-stylevec"
          className="flex flex-1 items-center gap-2 border-l border-line px-3"
        >
          <StatusStyleVec />
        </div>
      </footer>

      {/* BOOT 入场覆盖层（音频解锁） */}
      <BootOverlay />
    </div>
  );
}
