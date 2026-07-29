/* DockPanel — 右侧 Dock 三标签页容器（dock-panels.md §0）
   Tabs 皮肤按 design.md §5.3：底部 2px --amber 激活指示条 +
   像素体 9px 全大写标签；未激活 --cream-mute。
   Tab 切换内容区 x 8→0 + opacity，150ms ease-out。 */

import { useState } from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import RecruitTab from "./RecruitTab";
import DiyTab from "./DiyTab";
import CaptureTab from "./CaptureTab";
import FeedTab from "./FeedTab";

type DockTab = "recruit" | "diy" | "capture" | "feed";

const TABS: { value: DockTab; zh: string; en: string }[] = [
  { value: "recruit", zh: "招募", en: "RECRUIT" },
  { value: "diy", zh: "组装", en: "DIY" },
  { value: "capture", zh: "捕获", en: "CAPTURE" },
  { value: "feed", zh: "动态", en: "FEED" },
];

export function DockPanel() {
  const [tab, setTab] = useState<DockTab>("recruit");

  return (
    <TabsPrimitive.Root
      value={tab}
      onValueChange={(v) => setTab(v as DockTab)}
      className="flex h-full flex-col"
    >
      {/* 顶边 Tabs 高 40px */}
      <TabsPrimitive.List
        aria-label="Dock 面板标签"
        className="flex h-10 shrink-0 items-stretch border-b border-line"
      >
        {TABS.map((t) => (
          <TabsPrimitive.Trigger
            key={t.value}
            value={t.value}
            className={cn(
              "flex flex-1 cursor-pointer items-center justify-center gap-1 px-1",
              "border-b-2 border-transparent transition-colors duration-100",
              "text-cream-mute hover:text-cream-dim",
              "data-[state=active]:border-amber data-[state=active]:text-cream"
            )}
          >
            <span className="whitespace-nowrap font-sans-ind text-[11px] font-medium">{t.zh}</span>
            <span className="whitespace-nowrap font-pixel text-[9px] uppercase">{t.en}</span>
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>

      {/* 内容区：单面板切换 + 150ms 入场动效 */}
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
          >
            {tab === "recruit" && <RecruitTab />}
            {tab === "diy" && <DiyTab />}
            {tab === "capture" && <CaptureTab />}
            {tab === "feed" && <FeedTab />}
          </motion.div>
        </AnimatePresence>
      </div>

    </TabsPrimitive.Root>
  );
}

export default DockPanel;
