/* ============================================================
   TopBar.tsx — 顶部控制条（jam-stage.md §2 / 方案 §12.1）
   Logo（SVG 像素虫标）· BAR:BEAT 数码窗 · BPM（数码窗+步进+slider）
   拍号 Select · 风格环境滑杆（ROCK/PUNK ↔ BEBOP）· 环境模式 LEDToggle
   复杂度/张力/同化压力迷你竖杆 · 心跳模式 LEDToggle + 心跳 LED
   ▶开始/⏸暂停 · ●捕获（REC 闪烁）· ⚑标记 —— 全部接 store action。
   键盘：Space 开始/暂停 · C 捕获 · M 标记 · ←/→ BPM∓1(Shift=∓5)

   接线说明（给主代理）：Layout <header> 内有 #topbar-left/center/right
   三个空 slot。两种用法二选一：
   A) 用 <TopBar /> 整体替换三个 slot div（自带同 id/class 的包裹层）；
   B) 保留 Layout 的 slot div，分别填入 <TopBarLeft/> <TopBarCenter/>
      <TopBarRight/>（内容无包裹层）。
   ============================================================ */

import { useEffect, useState } from "react";
import { Activity, Dices, Flag, Minus, Pause, Play, Plus, SlidersHorizontal, Zap } from "lucide-react";
import { useJamStore } from "@/state/jamStore";
import { AudioSettingsDialog } from "@/components/settings/AudioSettingsDialog";
import { AmberKey } from "@/components/pixel/AmberKey";
import { DigitalReadout } from "@/components/pixel/DigitalReadout";
import { LEDToggle } from "@/components/pixel/LEDToggle";
import { PixelKey } from "@/components/pixel/PixelKey";
import { PixelSlider } from "@/components/pixel/PixelSlider";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { EnvironmentMode, HeartbeatMode, JamMode } from "@/engine/types";
import { extActions, useChordLocked, useJamMode, useSectionLocked } from "./storeExt";
import { formatBeatLabel, subdivCount, subdivIndex } from "@/lib/beat";
import { cn } from "@/lib/utils";

/* LCD 亮度脉冲（数值变化直接切换 + 80ms 亮度脉冲，§6 LCD 语言） */
const LCD_PULSE_CSS = `@keyframes pjb-lcd-pulse{from{filter:brightness(1.7)}to{filter:brightness(1)}}`;

const TIME_SIGNATURES = ["4/4", "3/4", "6/8"] as const;

/* 12 调（§14.3 调性中心） */
const KEY_OPTIONS = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"] as const;

const ENV_OPTIONS: { value: EnvironmentMode; label: string }[] = [
  { value: "fixed", label: "固定" },
  { value: "user-driven", label: "推动" },
  { value: "auto-breathe", label: "呼吸" },
];

const MODE_OPTIONS: { value: JamMode; label: string }[] = [
  { value: "loop", label: "LOOP" },
  { value: "user-control", label: "手控" },
];

const HB_OPTIONS: { value: HeartbeatMode; label: string; title: string }[] = [
  { value: "always-audible", label: "常开", title: "心跳常开可听" },
  { value: "audible-on-instability", label: "濒临", title: "濒临失控时可听" },
  { value: "internal-only", label: "内部", title: "仅内部心跳" },
];

/* Logo：内联 SVG 像素虫标（8×8 像素块，design.md §10） */
export function PixelBugMark({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 8 8"
      shapeRendering="crispEdges"
      aria-hidden
      className="shrink-0"
    >
      <rect x={1} y={0} width={1} height={1} fill="var(--amber)" />
      <rect x={6} y={0} width={1} height={1} fill="var(--amber)" />
      <rect x={1} y={1} width={1} height={1} fill="var(--line-strong)" />
      <rect x={6} y={1} width={1} height={1} fill="var(--line-strong)" />
      <rect x={2} y={2} width={4} height={1} fill="var(--cream)" />
      <rect x={1} y={3} width={6} height={1} fill="var(--cream)" />
      <rect x={2} y={3} width={1} height={1} fill="#120D09" />
      <rect x={5} y={3} width={1} height={1} fill="#120D09" />
      <rect x={1} y={4} width={6} height={1} fill="var(--cream-dim)" />
      <rect x={2} y={5} width={4} height={1} fill="var(--cream-dim)" />
      <rect x={3} y={5} width={2} height={1} fill="var(--amber)" />
      <rect x={1} y={6} width={1} height={1} fill="var(--line-strong)" />
      <rect x={3} y={6} width={1} height={1} fill="var(--line-strong)" />
      <rect x={4} y={6} width={1} height={1} fill="var(--line-strong)" />
      <rect x={6} y={6} width={1} height={1} fill="var(--line-strong)" />
    </svg>
  );
}

/* ============ 左段：Logo + BAR:BEAT 数码窗 ============ */
export function TopBarLeft() {
  const bar = useJamStore((s) => s.snapshot.bar);
  /* selector 比较格式化后的字符串 → 仅整数拍变化才重渲染（不随 16 分跳） */
  const beatLabel = useJamStore((s) =>
    formatBeatLabel(s.snapshot.beatInBar, s.timeSignature)
  );
  /* 显示拍内 16 分位置 → 读数旁像素点指示（数字不动；格数=16/拍号分母） */
  const subdiv = useJamStore((s) => subdivIndex(s.snapshot.beatInBar, s.timeSignature[1]));
  const subdivDots = useJamStore((s) => subdivCount(s.timeSignature[1]));

  /* 键盘快捷键（§6：工具的诚意） */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      const s = useJamStore.getState();
      if (e.code === "Space") {
        e.preventDefault();
        if (s.playing) s.pause();
        else s.play();
      } else if (e.key === "c" || e.key === "C") {
        s.captureBars("per-creature");
      } else if (e.key === "m" || e.key === "M") {
        s.addMarker();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        s.setBpm(s.bpm - (e.shiftKey ? 5 : 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        s.setBpm(s.bpm + (e.shiftKey ? 5 : 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <style>{LCD_PULSE_CSS}</style>
      <div className="flex items-center gap-2" title="INSECTRA">
        <PixelBugMark size={24} />
        <span className="font-pixel whitespace-nowrap text-[9px] tracking-[2px] text-cream">
          INSECTRA
        </span>
      </div>
      <span
        key={`${bar}-${beatLabel}`}
        style={{ animation: "pjb-lcd-pulse 80ms ease-out" }}
        className="inline-flex items-center gap-1"
      >
        <DigitalReadout
          size="sm"
          label="BAR:BEAT"
          value={`BAR ${String(bar).padStart(3, "0")} · ${beatLabel}`}
          className="min-w-[14ch] tabular-nums"
        />
        {/* 显示拍内 16 分进度：每拍 16/分母 格像素点（/4→4 格，/8→2 格） */}
        <span aria-hidden className="flex items-end gap-px pb-1">
          {Array.from({ length: subdivDots }, (_, i) => (
            <span
              key={i}
              className="block size-1"
              style={
                i <= subdiv
                  ? { backgroundColor: "var(--amber)" }
                  : { backgroundColor: "var(--bg-inset)" }
              }
            />
          ))}
        </span>
      </span>

      {/* SEED 读数（jam-stage.md §2.2）+ 设置弹层 */}
      <SeedControl />
    </>
  );
}

/* SEED：16 进制短格式显示（固定宽度），点击弹设置层 */
function seedShort(seed: number): string {
  const hi = ((seed >>> 16) & 0xffff).toString(16).toUpperCase().padStart(4, "0");
  const lo = (seed & 0xffff).toString(16).toUpperCase().padStart(4, "0");
  return `${hi}·${lo}`;
}

function SeedControl() {
  const seed = useJamStore((s) => s.seed);
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);

  const apply = () => {
    const n = Number(draft);
    if (!draft || !Number.isFinite(n)) return;
    useJamStore.getState().setSeed(Math.floor(Math.abs(n)) % 0x100000000);
    setDraft("");
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(String(seed));
      setCopied(true);
      setTimeout(() => setCopied(false), 900);
    } catch {
      /* 剪贴板不可用时静默（读数本身可手抄） */
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex cursor-pointer"
          title="Jam 种子（点击查看 / 修改；相同 seed + 相同乐队 = 完全相同的 Jam）"
          aria-label="SEED 设置"
        >
          {/* key=seed：变更即重挂载触发 80ms 读数闪烁（重置反馈） */}
          <span key={seed} style={{ animation: "pjb-lcd-pulse 80ms ease-out" }} className="inline-flex">
            <DigitalReadout
              size="sm"
              label="SEED"
              value={seedShort(seed)}
              className="min-w-[11ch] tabular-nums hover:brightness-125"
            />
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-72 rounded-[2px] border-2 border-line-strong bg-panel p-3 shadow-[var(--shadow-key)]"
      >
        <div className="flex flex-col gap-2.5">
          <div className="whitespace-nowrap font-pixel text-[9px] uppercase tracking-wider text-cream-dim">
            种子 SEED
          </div>
          {/* 当前完整值（可复制） */}
          <div className="flex items-center gap-2">
            <span className="min-w-0 flex-1 truncate border border-line bg-inset px-2 py-1 font-mono text-[11px] text-cream">
              {seed}
            </span>
            <PixelKey size="sm" onClick={copy} className="shrink-0">
              {copied ? "已复制" : "复制"}
            </PixelKey>
          </div>
          <div className="h-px w-full" style={{ backgroundColor: "var(--line)" }} />
          {/* 指定种子 */}
          <div className="flex items-center gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value.replace(/[^0-9]/g, "").slice(0, 10))}
              onKeyDown={(e) => {
                if (e.key === "Enter") apply();
              }}
              placeholder="0–4294967295"
              inputMode="numeric"
              aria-label="输入种子数值"
              className="min-w-0 flex-1 border border-line bg-inset px-2 py-1 font-mono text-[11px] text-cream placeholder:text-cream-mute focus:outline-2 focus:outline-amber"
            />
            <PixelKey size="sm" onClick={apply} disabled={!draft} className="shrink-0">
              应用
            </PixelKey>
          </div>
          <AmberKey
            size="sm"
            onClick={() => useJamStore.getState().rerollSeed()}
            title="随机换一个新种子（重置演奏进度）"
          >
            <Dices className="size-3.5" strokeWidth={1.5} />
            随机重组
          </AmberKey>
          <p className="font-mono text-[9px] leading-relaxed text-cream-mute">
            相同 seed + 相同乐队 = 完全相同的 Jam；应用会重置演奏进度
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/* 锁定切换键（LED 显示当前锁定态，像素 LED 语言） */
function LockKey({
  locked,
  label,
  onToggle,
}: {
  locked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <PixelKey
      size="sm"
      onClick={onToggle}
      aria-pressed={locked}
      className={cn("flex-1 justify-start gap-1.5", locked && "bg-line")}
    >
      <span
        aria-hidden
        className="inline-block size-1.5 shrink-0 rounded-full"
        style={
          locked
            ? { backgroundColor: "var(--amber-hi)", boxShadow: "0 0 4px var(--amber-hi)" }
            : { backgroundColor: "currentColor", opacity: 0.2 }
        }
      />
      {label}
    </PixelKey>
  );
}

const POP_HAIRLINE = <div className="h-px w-full" style={{ backgroundColor: "var(--line)" }} />;

/* 指挥指令弹层（§13 User-Control；指令由引擎量化到合法边界 §19） */
export function ConductorPopover() {
  const mode = useJamMode();
  const sectionLocked = useSectionLocked();
  const chordLocked = useChordLocked();
  const selected = useJamStore(
    (s) => s.creatures.find((c) => c.id === s.selectedCreatureId) ?? null
  );
  const userControl = mode === "user-control";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <PixelKey
          size="sm"
          disabled={!userControl}
          title={
            userControl
              ? "指挥：段落 / 和声 / 演奏 / 主导"
              : "自动编曲中（切到手控模式以指挥）"
          }
          aria-label="指挥"
          className="gap-1.5"
        >
          <Zap className="size-3.5" strokeWidth={1.5} />
          指挥
        </PixelKey>
      </PopoverTrigger>
      <PopoverContent
        align="center"
        className="w-72 rounded-[2px] border-2 border-line-strong bg-panel p-3 shadow-[var(--shadow-key)]"
      >
        <div className="flex flex-col gap-2.5">
          <div className="whitespace-nowrap font-pixel text-[9px] uppercase tracking-wider text-cream-dim">
            指挥 CONDUCT
          </div>
          {/* 段落 */}
          <div className="whitespace-nowrap font-sans text-[10px] uppercase tracking-[0.08em] text-cream-mute">
            段落
          </div>
          <div className="flex gap-1.5">
            <PixelKey
              size="sm"
              className="flex-1"
              onClick={() => extActions.nextSection()}
              title="推进到下一段落（量化到段尾边界）"
            >
              下一段
            </PixelKey>
            <LockKey
              locked={sectionLocked}
              label="锁定段落"
              onToggle={() => extActions.lockSection(!sectionLocked)}
            />
          </div>
          {POP_HAIRLINE}
          {/* 和声 */}
          <div className="whitespace-nowrap font-sans text-[10px] uppercase tracking-[0.08em] text-cream-mute">
            和声
          </div>
          <div className="flex gap-1.5">
            <PixelKey
              size="sm"
              className="flex-1"
              onClick={() => extActions.nextChord()}
              title="推进和声时间线到下一和弦"
            >
              推进和弦
            </PixelKey>
            <LockKey
              locked={chordLocked}
              label="锁定和弦"
              onToggle={() => extActions.lockChord(!chordLocked)}
            />
          </div>
          {POP_HAIRLINE}
          {/* 演奏 */}
          <div className="whitespace-nowrap font-sans text-[10px] uppercase tracking-[0.08em] text-cream-mute">
            演奏
          </div>
          <div className="flex gap-1.5">
            <PixelKey
              size="sm"
              className="flex-1"
              onClick={() => extActions.triggerFill()}
              title="段尾 Fill（§14）"
            >
              Fill
            </PixelKey>
            <PixelKey
              size="sm"
              className="flex-1"
              onClick={() => extActions.triggerBreak()}
              title="Break（结束有明确 Return Cue）"
            >
              Break
            </PixelKey>
            <PixelKey
              size="sm"
              className="flex-1"
              onClick={() => extActions.returnToGroove()}
              title="返回主 Groove"
            >
              Return
            </PixelKey>
          </div>
          {POP_HAIRLINE}
          {/* 主导 */}
          <div className="whitespace-nowrap font-sans text-[10px] uppercase tracking-[0.08em] text-cream-mute">
            主导
          </div>
          <div className="flex gap-1.5">
            <PixelKey
              size="sm"
              className="flex-1"
              disabled={!selected}
              onClick={() => selected && extActions.setLeadCreature(selected.id)}
              title={selected ? `指定 ${selected.name} 为主导声部` : "先在舞台点选一只虫"}
            >
              设为主导
            </PixelKey>
            <PixelKey
              size="sm"
              className="flex-1"
              disabled={!selected}
              onClick={() => selected && extActions.triggerSolo(selected.id)}
              title={selected ? `${selected.name} Solo（其他声部维持支撑）` : "先在舞台点选一只虫"}
            >
              Solo 此虫
            </PixelKey>
          </div>
          <p className="font-mono text-[9px] text-cream-mute">
            {selected ? `目标：${selected.name}` : "先在舞台点选一只虫"}
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/* ============ 中段：BPM / 拍号 / 风格环境 / 环境模式 / Jam 模式 ============ */
export function TopBarCenter() {
  const bpm = useJamStore((s) => s.bpm);
  const mode = useJamMode();
  const ts = useJamStore((s) => s.timeSignature);
  const stylePosition = useJamStore((s) => s.stylePosition);
  const environmentMode = useJamStore((s) => s.environmentMode);
  const keyName = useJamStore((s) => s.key);
  const styleLocked = environmentMode !== "user-driven";

  return (
    <>
      {/* BPM：数码窗 + 上下像素步进键（Shift=±5）+ 微 slider */}
      <div className="flex items-center gap-1">
        <span key={bpm} style={{ animation: "pjb-lcd-pulse 80ms ease-out" }} className="inline-flex">
          <DigitalReadout
            size="sm"
            label="BPM"
            value={String(bpm)}
            className="min-w-[5ch] tabular-nums"
          />
        </span>
        <PixelKey
          size="sm"
          className="h-6 w-6 px-0"
          aria-label="BPM 减（Shift=-5）"
          title="BPM −1（Shift −5，快捷键 ←）"
          onClick={(e) => useJamStore.getState().setBpm(bpm - (e.shiftKey ? 5 : 1))}
        >
          <Minus className="size-3" strokeWidth={1.5} />
        </PixelKey>
        <PixelKey
          size="sm"
          className="h-6 w-6 px-0"
          aria-label="BPM 加（Shift=+5）"
          title="BPM +1（Shift +5，快捷键 →）"
          onClick={(e) => useJamStore.getState().setBpm(bpm + (e.shiftKey ? 5 : 1))}
        >
          <Plus className="size-3" strokeWidth={1.5} />
        </PixelKey>
        <PixelSlider
          className="w-20"
          min={60}
          max={180}
          value={[bpm]}
          onValueChange={([v]) => useJamStore.getState().setBpm(v)}
          aria-label="BPM"
        />
      </div>

      {/* 拍号 Select（PixelKey 皮肤触发器） */}
      <Select
        value={`${ts[0]}/${ts[1]}`}
        onValueChange={(v) => {
          const [a, b] = v.split("/").map(Number);
          useJamStore.getState().setTimeSignature([a, b] as [number, number]);
        }}
      >
        <SelectTrigger
          aria-label="拍号"
          className="h-8 w-[76px] rounded-[2px] border-2 border-line-strong bg-raised px-2 font-mono text-[11px] text-cream shadow-[var(--shadow-key)] hover:bg-line"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="rounded-[2px] border-2 border-line-strong bg-panel shadow-[var(--shadow-key)]">
          {TIME_SIGNATURES.map((sig) => (
            <SelectItem key={sig} value={sig} className="font-mono text-[11px]">
              {sig}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* 环境弹出菜单：风格环境滑杆 + 环境模式（收进弹层，顶栏只留指示） */}
      <Popover>
        <PopoverTrigger asChild>
          <PixelKey
            size="sm"
            title="风格环境与环境模式（点击展开）"
            aria-label="环境设置"
            className="gap-1.5"
          >
            {/* 迷你风格位置指示：渐变色轨 + 当前位置刻点 */}
            <span className="relative inline-block h-1 w-10" aria-hidden>
              <span
                className="absolute inset-0"
                style={{
                  background: "linear-gradient(90deg, var(--sp-drum), var(--sp-lead))",
                }}
              />
              <span
                className="absolute -top-px size-[7px] border border-cream bg-void"
                style={{ left: `calc(${Math.round(stylePosition * 100)}% - 3px)` }}
              />
            </span>
            环境
            {environmentMode === "auto-breathe" && (
              <span className="border border-line bg-inset px-1 font-mono text-[8px] text-cream-mute">
                AUTO
              </span>
            )}
          </PixelKey>
        </PopoverTrigger>
        <PopoverContent
          align="center"
          className="w-72 rounded-[2px] border-2 border-line-strong bg-panel p-3 shadow-[var(--shadow-key)]"
        >
          <div className="flex flex-col gap-3">
            <div className="whitespace-nowrap font-pixel text-[9px] uppercase tracking-wider text-cream-dim">
              环境 ENVIRONMENT
            </div>
            {/* 风格环境：ROCK/PUNK ↔ BEBOP（风格向量混合，§8.4） */}
            <div className="flex flex-col gap-1.5" title="风格环境（风格向量混合，§8.4）">
              <div className="flex items-center gap-2">
                <span className="font-pixel text-[7px]" style={{ color: "var(--sp-drum)" }}>
                  ROCK/PUNK
                </span>
                <PixelSlider
                  className="flex-1"
                  min={0}
                  max={100}
                  value={[Math.round(stylePosition * 100)]}
                  disabled={styleLocked}
                  onValueChange={([v]) => useJamStore.getState().setStylePosition(v / 100)}
                  aria-label="风格环境"
                />
                <span className="font-pixel text-[7px]" style={{ color: "var(--sp-lead)" }}>
                  BEBOP
                </span>
              </div>
              <div
                aria-hidden
                className={cn("mx-1 h-1", styleLocked && "opacity-40")}
                style={{
                  background: "linear-gradient(90deg, var(--sp-drum), var(--sp-lead))",
                }}
              />
            </div>
            {/* 环境模式 LED Toggle（§8.3 三态） */}
            <div className="flex items-center justify-between gap-2">
              <span className="shrink-0 whitespace-nowrap font-sans text-[10px] uppercase tracking-[0.08em] text-cream-mute">
                环境模式
              </span>
              <LEDToggle
                ariaLabel="环境模式"
                options={ENV_OPTIONS}
                value={environmentMode}
                onChange={(m) => useJamStore.getState().setEnvironmentMode(m)}
              />
            </div>
            {/* 调性 KEY（§14.3：引擎下一小节边界生效） */}
            <div className="flex items-center justify-between gap-2">
              <span className="shrink-0 whitespace-nowrap font-sans text-[10px] uppercase tracking-[0.08em] text-cream-mute">
                调性
              </span>
              <Select
                value={keyName}
                onValueChange={(k) => useJamStore.getState().setKey(k)}
              >
                <SelectTrigger
                  aria-label="调性"
                  className="h-8 w-[76px] rounded-[2px] border-2 border-line-strong bg-raised px-2 font-mono text-[11px] text-cream shadow-[var(--shadow-key)] hover:bg-line"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-[2px] border-2 border-line-strong bg-panel shadow-[var(--shadow-key)]">
                  {KEY_OPTIONS.map((k) => (
                    <SelectItem key={k} value={k} className="font-mono text-[11px]">
                      {k}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <p className="font-sans text-[10px] leading-relaxed text-cream-mute">
              固定：锁定当前风格；推动：手动推移风格向量；呼吸：在稳定 Jam 与 Bebop 漂移间自动缓慢变化。调性于下一小节边界生效。
            </p>
          </div>
        </PopoverContent>
      </Popover>

      {/* Jam 模式：LOOP（算法自动编曲）/ 手控（User-Control，§13） */}
      <LEDToggle
        ariaLabel="Jam 模式"
        options={MODE_OPTIONS}
        value={mode}
        onChange={(m) => extActions.setMode(m)}
      />

      {/* 指挥弹层（loop 模式下禁用并提示“自动编曲中”） */}
      <ConductorPopover />
    </>
  );
}

/* ============ 右段：滑杆组 / 心跳模式 / 动作组 ============ */

/* 弹出菜单内的横向滑杆行：标签 + 满宽滑杆 + 等宽数值（§5.2 滑杆皮肤） */
function LabeledSlider({
  label,
  zhLabel,
  value,
  onChange,
  ariaLabel,
}: {
  label: string;
  zhLabel: string;
  value: number;
  onChange: (v: number) => void;
  ariaLabel: string;
}) {
  return (
    <div className="flex items-center gap-2" title={ariaLabel}>
      <span className="w-16 shrink-0 whitespace-nowrap font-sans text-[10px] uppercase tracking-[0.08em] text-cream-mute">
        {zhLabel}
        <span className="ml-1 font-mono text-[9px] text-cream-mute/70">{label}</span>
      </span>
      <PixelSlider
        className="flex-1"
        min={0}
        max={100}
        value={[Math.round(value * 100)]}
        onValueChange={([v]) => onChange(v / 100)}
        aria-label={ariaLabel}
      />
      <span className="w-8 shrink-0 text-right font-mono text-[11px] text-cream">
        {Math.round(value * 100)}
      </span>
    </div>
  );
}

/* 心跳 LED（6px，随隐藏心跳节拍脉动；红区 2Hz 闪烁） */
function HeartbeatLed() {
  const strength = useJamStore((s) => s.snapshot.environment.heartbeatStrength);
  const stability = useJamStore((s) => s.snapshot.environment.stability);
  const mode = useJamStore((s) => s.heartbeatMode);
  const danger = mode === "audible-on-instability" && stability < 0.35;
  return (
    <span
      aria-hidden
      title={`心跳强度 ${strength.toFixed(2)}`}
      className="animate-led-pulse inline-block size-1.5 shrink-0 rounded-full"
      style={{
        backgroundColor: danger ? "var(--signal-chaos)" : "var(--amber-hi)",
        boxShadow: `0 0 4px ${danger ? "var(--signal-chaos)" : "var(--amber-hi)"}`,
        opacity: 0.25 + 0.75 * strength,
        animationDuration: danger ? "0.5s" : "1.2s",
      }}
    />
  );
}

export function TopBarRight() {
  const complexity = useJamStore((s) => s.complexity);
  const tension = useJamStore((s) => s.tension);
  const assimilationPressure = useJamStore((s) => s.assimilationPressure);
  const heartbeatMode = useJamStore((s) => s.heartbeatMode);
  const playing = useJamStore((s) => s.playing);

  const [captureFlash, setCaptureFlash] = useState(false);
  const [markerLit, setMarkerLit] = useState(false);

  const onPlayPause = () => {
    const s = useJamStore.getState();
    if (s.playing) s.pause();
    else s.play();
  };
  const onCapture = () => {
    useJamStore.getState().captureBars("per-creature");
    // 捕获成功：红光脉冲 ×3（150ms × 3）
    setCaptureFlash(true);
    setTimeout(() => setCaptureFlash(false), 480);
  };
  const onMarker = () => {
    useJamStore.getState().addMarker();
    // 按钮短暂点亮 300ms
    setMarkerLit(true);
    setTimeout(() => setMarkerLit(false), 300);
  };

  return (
    <>
      <AudioSettingsDialog />

      {/* 调制弹出菜单：复杂度 / 张力 / 同化压力（收进弹层） */}
      <Popover>
        <PopoverTrigger asChild>
          <PixelKey
            size="sm"
            title="复杂度 / 张力 / 同化压力（点击展开）"
            aria-label="调制设置"
          >
            <SlidersHorizontal className="size-3.5" strokeWidth={1.5} />
            调制
          </PixelKey>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          className="w-72 rounded-[2px] border-2 border-line-strong bg-panel p-3 shadow-[var(--shadow-key)]"
        >
          <div className="flex flex-col gap-3">
            <div className="whitespace-nowrap font-pixel text-[9px] uppercase tracking-wider text-cream-dim">
              调制 SHAPE
            </div>
            <LabeledSlider
              label="CPLX"
              zhLabel="复杂度"
              ariaLabel="复杂度"
              value={complexity}
              onChange={(v) => useJamStore.getState().setComplexity(v)}
            />
            <LabeledSlider
              label="TENS"
              zhLabel="张力"
              ariaLabel="张力"
              value={tension}
              onChange={(v) => useJamStore.getState().setTension(v)}
            />
            <LabeledSlider
              label="ASSIM"
              zhLabel="同化"
              ariaLabel="同化压力"
              value={assimilationPressure}
              onChange={(v) => useJamStore.getState().setAssimilationPressure(v)}
            />
          </div>
        </PopoverContent>
      </Popover>

      {/* 心跳弹出菜单：心跳模式三态（LED 指示留在触发器上） */}
      <Popover>
        <PopoverTrigger asChild>
          <PixelKey
            size="sm"
            title="隐藏心跳模式（点击展开）"
            aria-label="心跳设置"
            className="gap-1.5"
          >
            <Activity className="size-3.5" strokeWidth={1.5} />
            心跳
            <HeartbeatLed />
          </PixelKey>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          className="w-64 rounded-[2px] border-2 border-line-strong bg-panel p-3 shadow-[var(--shadow-key)]"
        >
          <div className="flex flex-col gap-3">
            <div className="whitespace-nowrap font-pixel text-[9px] uppercase tracking-wider text-cream-dim">
              心跳 HEARTBEAT
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="shrink-0 whitespace-nowrap font-sans text-[10px] uppercase tracking-[0.08em] text-cream-mute">
                模式
              </span>
              <LEDToggle
                ariaLabel="心跳模式"
                options={HB_OPTIONS.map(({ value, label }) => ({ value, label }))}
                value={heartbeatMode}
                onChange={(m) => useJamStore.getState().setHeartbeatMode(m)}
              />
            </div>
            <p className="font-sans text-[10px] leading-relaxed text-cream-mute">
              常开：心跳始终可听；濒临：仅接近失控时可听；内部：不可听，仅作为群体引力。
            </p>
          </div>
        </PopoverContent>
      </Popover>

      {/* 动作组 */}
      <div className="flex items-center gap-2">
        <AmberKey
          size="sm"
          onClick={onPlayPause}
          title="开始 / 暂停（Space）"
          aria-label={playing ? "暂停" : "开始"}
        >
          {playing ? (
            <Pause className="size-3.5" strokeWidth={1.5} />
          ) : (
            <Play className="size-3.5" strokeWidth={1.5} />
          )}
          {playing ? "暂停" : "开始"}
          {playing && (
            <span
              aria-hidden
              className="inline-block size-1.5 rounded-full"
              style={{ backgroundColor: "var(--signal-good)", boxShadow: "0 0 4px var(--signal-good)" }}
            />
          )}
        </AmberKey>
        <AmberKey
          size="sm"
          rec
          onClick={onCapture}
          title="捕获最近 8 小节（C）"
          aria-label="捕获"
          style={
            captureFlash
              ? { boxShadow: "0 0 0 2px var(--signal-chaos), var(--shadow-amber)" }
              : undefined
          }
        >
          捕获
        </AmberKey>
        <PixelKey
          size="sm"
          onClick={onMarker}
          title="打时间标记（M）"
          aria-label="标记"
          className={cn(markerLit && "bg-line")}
        >
          <Flag
            className="size-3.5"
            strokeWidth={1.5}
            style={markerLit ? { color: "var(--amber-hi)" } : undefined}
          />
          标记
        </PixelKey>
      </div>
    </>
  );
}

/* ============ 组合：整条顶栏（替换 Layout header 内三个 slot div） ============ */
export function TopBar() {
  return (
    <>
      <div id="topbar-left" className="flex min-w-0 items-center gap-3">
        <TopBarLeft />
      </div>
      <div id="topbar-center" className="flex min-w-0 flex-1 items-center justify-center gap-4">
        <TopBarCenter />
      </div>
      <div id="topbar-right" className="flex shrink-0 items-center gap-2">
        <TopBarRight />
      </div>
    </>
  );
}

export default TopBar;
