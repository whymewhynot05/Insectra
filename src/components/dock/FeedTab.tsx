/* FeedTab — Dock 第四页「动态 FEED」：虫群提醒列表（JamSnapshot.notices）
   契约（engine/types.ts，只读）：notices 为环形缓冲 ≤12 条、新的在末尾、
   id 单调递增。渲染：按时间倒序，LED 圆点按 kind 着色 + 拍号时间戳 +
   双语文本（中文主 / 英文等宽副）。空态像素风占位。
   性能：快照 4Hz 节流——行组件 memo + 按 id 去重，不每帧重建 DOM。 */

import { memo, useMemo } from "react";
import { Radio } from "lucide-react";
import type { JamNotice, JamNoticeKind } from "@/engine/types";
import { SPECIES_META } from "@/engine/types";
import { useJamStore } from "@/state/jamStore";
import { formatBeatLabel } from "@/lib/beat";
import { useColorStore } from "@/state/colorStore";
import { SectionTitle } from "./shared";

/** kind → LED 圆点色 + 中文微标签（LED 语义纪律，design.md §2） */
const KIND_META: Record<JamNoticeKind, { label: string; color: string }> = {
  "motif-transfer": { label: "传动", color: "var(--amber)" },
  "motif-transform": { label: "改写", color: "var(--sp-lead)" },
  interaction: { label: "互动", color: "var(--cream-dim)" },
  section: { label: "段落", color: "var(--signal-edge)" },
  harmony: { label: "和声", color: "var(--signal-good)" },
  system: { label: "系统", color: "var(--cream-mute)" },
};

interface FeedRowProps {
  notice: JamNotice;
  timeLabel: string;
  creatureName: string | null;
  creatureDot: string | null;
}

/** 单行（memo：notices 数组 4Hz 换新引用时，未变化的行不重渲染） */
const FeedRow = memo(function FeedRow({
  notice,
  timeLabel,
  creatureName,
  creatureDot,
}: FeedRowProps) {
  const meta = KIND_META[notice.kind] ?? KIND_META.system;
  return (
    <div className="flex items-center gap-2 border-t border-line px-3 py-1.5">
      {/* LED 圆点：kind 语义色（关联虫时叠加虫色描边） */}
      <span
        aria-hidden
        className="block size-1.5 shrink-0 rounded-full"
        style={{
          backgroundColor: creatureDot ?? meta.color,
          boxShadow: `0 0 3px ${creatureDot ?? meta.color}`,
        }}
        title={meta.label}
      />
      {/* 拍号时间戳（等宽固定宽） */}
      <span className="w-[9ch] shrink-0 whitespace-nowrap font-mono-data text-[9px] text-cream-mute">
        {timeLabel}
      </span>
      {/* 双语文本：中文主行 + 英文等宽副行，溢出 ellipsis */}
      <span className="min-w-0 flex-1">
        <span className="block truncate whitespace-nowrap text-[11px] leading-snug text-cream">
          {notice.text}
        </span>
        <span className="block truncate whitespace-nowrap font-mono-data text-[9px] leading-snug text-cream-mute">
          {notice.textEn}
        </span>
      </span>
      {/* 关联虫名 */}
      {creatureName && (
        <span className="shrink-0 whitespace-nowrap font-mono-data text-[9px] text-cream-dim">
          {creatureName}
        </span>
      )}
      <span className="shrink-0 whitespace-nowrap font-mono-data text-[8px] text-cream-mute">
        [{meta.label}]
      </span>
    </div>
  );
});

export function FeedTab() {
  /* 只订阅必要切片；notices 引用 4Hz 换新但行 memo 吸收 */
  const notices = useJamStore((s) => s.snapshot.notices);
  const timeSignature = useJamStore((s) => s.timeSignature);
  const creatures = useJamStore((s) => s.creatures);
  const colorOverrides = useColorStore((s) => s.overrides);

  /** 倒序 + 按 id 去重（引擎环形缓冲保证唯一，这里防御性去重） */
  const rows = useMemo(() => {
    const byId = new Map<number, JamNotice>();
    for (const n of notices ?? []) byId.set(n.id, n);
    return [...byId.values()].sort((a, b) => b.id - a.id);
  }, [notices]);

  const nameOf = useMemo(() => {
    const m = new Map(creatures.map((c) => [c.id, c]));
    return (id: string | null | undefined) => (id ? (m.get(id) ?? null) : null);
  }, [creatures]);

  /** 绝对拍 → `BAR·拍` 时间戳（与顶栏读数同一套拍号换算） */
  const timeLabelOf = (beat: number): string => {
    const bpb = Math.max(0.25, (timeSignature[0] * 4) / timeSignature[1]);
    const bar = Math.max(0, Math.floor(beat / bpb));
    const beatInBar = beat - bar * bpb;
    return `${String(bar).padStart(3, "0")}·${formatBeatLabel(beatInBar, timeSignature)}`;
  };

  return (
    <div className="flex flex-col">
      <div className="px-3 pb-1 pt-3">
        <SectionTitle
          zh="动态"
          en="FEED"
          right={
            <span className="whitespace-nowrap font-mono-data text-[10px] text-cream-mute">
              最近 {rows.length} 条
            </span>
          }
        />
        <div className="mt-1 font-mono-data text-[9px] leading-snug text-cream-mute">
          虫群互动 · 动机传播 · 段落 / 和声 / 系统事件（新的在上）
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="border-t border-line px-3 py-8 text-center">
          <Radio
            className="mx-auto size-4 text-cream-mute"
            strokeWidth={1.5}
            aria-hidden
          />
          <div className="mt-2 font-pixel text-[8px] uppercase text-cream-mute">
            NO SIGNAL YET
          </div>
          <div className="mt-1.5 text-[11px] text-cream-mute">
            开始 Jam 后，虫群的提醒会出现在这里
          </div>
        </div>
      ) : (
        <div className="pb-3">
          {rows.map((n) => {
            const c = nameOf(n.creatureId);
            return (
              <FeedRow
                key={n.id}
                notice={n}
                timeLabel={timeLabelOf(n.beat)}
                creatureName={c?.name ?? null}
                creatureDot={
                  c
                    ? (colorOverrides[c.id] ??
                      `var(${SPECIES_META[c.species].colorToken})`)
                    : null
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export default FeedTab;
