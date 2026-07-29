/* CaptureTab — Dock 第三页：捕获与 MIDI 导出（dock-panels.md §3，方案 §15）
   8 小节环形缓存可视化 + 捕获主键 + 分轨方式 + 轨道命名预览 + 时间标记列表。 */

import { useState } from "react";
import { motion } from "framer-motion";
import { AudioLines, Flag } from "lucide-react";
import type { Species, TrackMode } from "@/engine/types";
import { SPECIES_META } from "@/engine/types";
import { useJamStore } from "@/state/jamStore";
import { AmberKey } from "@/components/pixel/AmberKey";
import { LEDToggle } from "@/components/pixel/LEDToggle";
import { PixelKey } from "@/components/pixel/PixelKey";
import { cn } from "@/lib/utils";
import { captureWav } from "./storeExt";
import { SectionTitle } from "./shared";
import { SPECIES_ORDER, TRACK_MODE_LABELS } from "./labels";

const RING_BARS = 8;
const pad2 = (n: number) => String(n).padStart(2, "0");

/** 轨道命名预览项：色点物种（功能分轨时为 null → 用琥珀） */
interface TrackPreview {
  name: string;
  species: Species | null;
}

const ROLE_TRACK: Record<string, string> = {
  percussion: "PERCUSSION",
  bass: "BASS",
  chord: "CHORD",
  lead: "LEAD",
};

export function CaptureTab() {
  const snapshot = useJamStore((s) => s.snapshot);
  const bpm = useJamStore((s) => s.bpm);
  const creatures = useJamStore((s) => s.creatures);
  const markers = useJamStore((s) => s.markers);
  const captureCount = useJamStore((s) => s.captureCount);
  const captureBars = useJamStore((s) => s.captureBars);
  const addMarker = useJamStore((s) => s.addMarker);

  const [trackMode, setTrackMode] = useState<TrackMode>("per-creature");

  const currentCell = ((snapshot.bar % RING_BARS) + RING_BARS) % RING_BARS;

  /** 根据分轨方式与当前在场虫子推导将导出的轨道路签 */
  const trackPreview: TrackPreview[] = (() => {
    if (creatures.length === 0) return [];
    if (trackMode === "per-creature") {
      return creatures.map((c, i) => ({
        name: `${pad2(i + 1)}_${c.name}_${c.soundVariant.replace(/\s+/g, "")}.mid`,
        species: c.species,
      }));
    }
    if (trackMode === "per-species") {
      return SPECIES_ORDER.filter((s) =>
        creatures.some((c) => c.species === s)
      ).map((s, i) => ({
        name: `${pad2(i + 1)}_${s.toUpperCase()}_${creatures.filter((c) => c.species === s).length}BUGS.mid`,
        species: s,
      }));
    }
    // per-function：Bass / Lead / Chord / Percussion
    const roles = ["percussion", "bass", "chord", "lead"] as const;
    return roles
      .filter((r) =>
        creatures.some((c) => SPECIES_META[c.species].role === r)
      )
      .map((r, i) => ({ name: `${pad2(i + 1)}_${ROLE_TRACK[r]}.mid`, species: null }));
  })();

  /** beat → mm:ss（按当前 BPM 折算） */
  const beatToTimecode = (beat: number) => {
    const totalSec = Math.max(0, Math.floor((beat * 60) / Math.max(1, bpm)));
    return `${pad2(Math.floor(totalSec / 60))}:${pad2(totalSec % 60)}`;
  };

  return (
    <div className="flex flex-col">
      {/* ============ 捕获区（§3.1） ============ */}
      <div className="px-3 pb-2 pt-3">
        <SectionTitle
          zh="捕获"
          en="CAPTURE"
          right={
            <span className="whitespace-nowrap font-mono-data text-[10px] text-cream-mute">
              已捕获 {captureCount} 段
            </span>
          }
        />
        <div className="mt-2 flex items-center justify-between">
          <span className="font-mono-data text-[10px] text-cream-dim">
            滚动缓存 · 最近 8 小节
          </span>
          <span className="font-mono-data text-[10px] text-cream-mute">
            BAR {String(snapshot.bar).padStart(3, "0")}
          </span>
        </div>
        {/* 8 格像素条：当前小节格点亮（从 snapshot.bar 推导） */}
        <div className="mt-1.5 flex gap-1">
          {Array.from({ length: RING_BARS }, (_, i) => {
            const current = i === currentCell;
            return (
              <span
                key={i}
                aria-hidden
                className={cn(
                  "h-4 flex-1 rounded-none border transition-colors duration-100",
                  current
                    ? "border-amber-hi bg-amber"
                    : "border-line bg-raised"
                )}
                style={
                  current
                    ? { boxShadow: "0 0 4px var(--amber-hi), inset 0 0 2px var(--amber-hi)" }
                    : undefined
                }
              />
            );
          })}
        </div>
        <AmberKey
          rec
          size="lg"
          className="mt-3 w-full"
          onClick={() => captureBars(trackMode)}
        >
          捕获最近 8 小节
        </AmberKey>
        {/* WAV 音频导出：立体声混音（当前音色实际发声），不受分轨方式影响 */}
        <PixelKey
          size="md"
          className="mt-2 w-full"
          title="下载最近 8 小节的立体声混音 WAV"
          onClick={() => captureWav()}
        >
          <AudioLines className="size-3.5" strokeWidth={1.5} />
          导出音频 WAV
          <span className="font-mono-data text-[9px] text-cream-mute">
            立体声混音
          </span>
        </PixelKey>
      </div>

      {/* ============ MIDI 导出区（§3.2） ============ */}
      <div className="mt-2 border-t border-line px-3 pb-2 pt-3">
        <SectionTitle
          zh="分轨方式"
          en="TRACK MODE"
          right={
            <span className="font-mono-data text-[9px] text-cream-mute">
              仅 MIDI
            </span>
          }
        />
        <div className="mt-1 font-mono-data text-[9px] leading-snug text-cream-mute">
          MIDI 仅音符数据（DAW 用）；WAV 为当前音色实际发声
        </div>
        <div className="mt-2">
          <LEDToggle<TrackMode>
            ariaLabel="分轨方式"
            value={trackMode}
            onChange={setTrackMode}
            options={(Object.keys(TRACK_MODE_LABELS) as TrackMode[]).map((m) => ({
              value: m,
              label: TRACK_MODE_LABELS[m],
            }))}
          />
        </div>
        {/* 轨道命名预览 */}
        <div className="mt-2">
          <div className="mb-1 text-[9px] text-cream-mute">
            轨道命名预览（按当前在场虫子）
          </div>
          {trackPreview.length === 0 ? (
            <div className="font-mono-data text-[10px] text-cream-mute">
              — 舞台上还没有虫子，无可导出轨道 —
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              {trackPreview.map((t) => (
                <div key={t.name} className="flex items-center gap-1.5">
                  <span
                    aria-hidden
                    className="block size-1.5 shrink-0 rounded-none"
                    style={{
                      backgroundColor: t.species
                        ? `var(${SPECIES_META[t.species].colorToken})`
                        : "var(--amber)",
                    }}
                  />
                  <span className="truncate font-mono-data text-[10px] text-cream-dim">
                    {t.name}
                  </span>
                </div>
              ))}
            </div>
          )}
          <div className="mt-1.5 text-[9px] leading-snug text-cream-mute">
            分轨方式仅作用于 MIDI 导出 · WAV 始终为立体声混音 · 小节边界已对齐
          </div>
        </div>
      </div>

      {/* ============ 时间标记列表（§3.3） ============ */}
      <div className="mt-2 border-t border-line px-3 pb-3 pt-3">
        <SectionTitle
          zh="时间标记"
          en="MARKERS"
          right={
            <button
              type="button"
              onClick={() => addMarker("用户标记")}
              className="text-micro inline-flex cursor-pointer items-center gap-1 whitespace-nowrap text-cream-dim transition-colors hover:text-amber"
            >
              <Flag className="size-3" strokeWidth={1.5} />
              标记此刻
            </button>
          }
        />
        {markers.length === 0 ? (
          <div className="mt-2 px-1 py-4 text-center">
            <Flag
              className="mx-auto size-4 text-cream-mute"
              strokeWidth={1.5}
              aria-hidden
            />
            <div className="mt-2 font-pixel text-[8px] uppercase text-cream-mute">
              NO MARKERS YET
            </div>
            <div className="mt-1 text-[11px] text-cream-mute">
              点击「标记此刻」记录灵感瞬间
            </div>
          </div>
        ) : (
          <div className="mt-2 max-h-44 overflow-y-auto">
            {[...markers].reverse().map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="flex h-7 items-center gap-2 border-t border-line"
              >
                <span className="w-10 shrink-0 font-mono-data text-[11px] text-cream">
                  {beatToTimecode(m.beat)}
                </span>
                <span className="shrink-0 font-mono-data text-[9px] text-cream-mute">
                  {m.timeLabel}
                </span>
                <span className="min-w-0 flex-1 truncate text-[11px] text-cream-dim">
                  {m.note || "用户标记"}
                </span>
                <span className="shrink-0 font-mono-data text-[9px] text-cream-mute">
                  [手动]
                </span>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CaptureTab;
