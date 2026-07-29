/* ============================================================
   CreatureCard.tsx — 单虫极简卡片（jam-stage.md §5 / 方案 §12.2、§12.3）
   点击舞台虫子后在虫附近弹出（300px 浮层，边界自动翻转，
   transform-origin 朝向虫子，framer-motion scale 0.96→1 120ms）。
   人格参数 = 逗号标签串（等宽 11px）+ 抵抗力/影响力 ASCII 分段条；
   六个临时塑形键（2×3，可叠 3 档，LED 亮档，1s 激活态）→ shapeCreature；
   离场 = removeCreature（"完成乐句后离场"，非硬切）。
   点舞台空白 / Esc 关闭（由 StageCanvas 处理；本组件自带 Esc 兜底）。
   ============================================================ */

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { motion } from "framer-motion";
import { DoorOpen, X } from "lucide-react";
import { useJamStore } from "@/state/jamStore";
import type { ShapeCommand, Species } from "@/engine/types";
import { PixelKey } from "@/components/pixel/PixelKey";
import { PixelSlider } from "@/components/pixel/PixelSlider";
import { LEDToggle } from "@/components/pixel/LEDToggle";
import { SpeciesBadge } from "@/components/pixel/SpeciesBadge";
import { PixelSelect } from "@/components/dock/PixelSelect";
import {
  getSpriteCanvas,
  SPRITE_SIZE,
  type AppearanceVariant,
} from "./sprites";
import { extActions, getSoundMode, setSoundMode } from "./storeExt";
import type { SoundMode } from "./storeExt";
import { FUNC_LABEL, funcColor } from "./funcLabels";
import { cn } from "@/lib/utils";
import {
  CREATURE_COLOR_SWATCHES,
  useColorStore,
  useCreatureColor,
} from "@/state/colorStore";
import { CREATURE_DEFINITION_BY_ID } from "@/content/creatures/registry";
import {
  formatAssetBytes,
  webVoicesForCreature,
} from "@/content/voices/selectors";
import { useVisualPreferencesStore } from "@/state/visualPreferencesStore";

const CARD_W = 368;
const EST_CARD_H = 704;

const SHAPE_BUTTONS: { cmd: ShapeCommand; label: string; hint: string }[] = [
  { cmd: "more-respond", label: "多回应", hint: "权重 +respondAfterPhrase" },
  { cmd: "more-space", label: "多留白", hint: "权重 +leaveSpace" },
  { cmd: "less-interrupt", label: "少打断", hint: "权重 -interrupt" },
  { cmd: "enter-later", label: "晚进入", hint: "权重 +enterLater" },
  { cmd: "less-imitate", label: "少模仿", hint: "权重 -imitate" },
  { cmd: "more-persist", label: "更坚持", hint: "权重 +persist" },
];

const STATE_LABEL: Record<string, string> = {
  entering: "走入舞台…",
  listening: "监听同伴…",
  active: "演奏中",
  exiting: "完成乐句后离场…",
};

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

/* 10 段 ASCII 块（与 LED 语言一致，jam-stage.md §5.3） */
function asciiBar(v: number): string {
  const n = Math.round(clamp01(v) * 10);
  return "▓".repeat(n) + "░".repeat(10 - n);
}

/* 24px sprite 缩略图（16×16 像素放大 2 倍；accent=自定义身份色） */
function SpriteThumb({
  species,
  seed,
  accent,
  skinId,
  appearanceVariant = 0,
}: {
  species: Species;
  seed: number;
  accent?: string;
  skinId?: string;
  appearanceVariant?: AppearanceVariant;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const abstractCreatureMode = useVisualPreferencesStore(
    (state) => state.abstractCreatureMode
  );
  const effectiveVariant: AppearanceVariant = abstractCreatureMode
    ? 2
    : appearanceVariant;
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext("2d")!;
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(
      getSpriteCanvas(
        species,
        seed,
        0,
        "normal",
        accent,
        skinId,
        effectiveVariant
      ),
      0,
      0,
      c.width,
      c.height
    );
  }, [species, seed, accent, skinId, effectiveVariant]);
  return (
    <canvas
      ref={ref}
      width={SPRITE_SIZE * 2}
      height={SPRITE_SIZE * 2}
      className="block size-6 shrink-0"
      style={{ imageRendering: "pixelated" }}
    />
  );
}

export interface CreatureCardProps {
  creatureId: string;
  /** 虫子头顶的舞台坐标（px，相对容器） */
  anchor: { x: number; y: number };
  /** 舞台容器尺寸（边界自动翻转用） */
  bounds: { w: number; h: number };
  /** 舞台容器相对视口的偏移（portal 到 body 后换算视口坐标用） */
  offset: { x: number; y: number };
  onClose: () => void;
}

export function CreatureCard({ creatureId, anchor, bounds, offset, onClose }: CreatureCardProps) {
  const cardWidth = Math.min(CARD_W, Math.max(280, bounds.w - 16));
  const cardMaxHeight = Math.max(360, Math.min(760, bounds.h - 16));
  const maxCardX = Math.max(8, bounds.w - cardWidth - 8);
  const maxCardY = Math.max(8, bounds.h - cardMaxHeight - 8);
  const creature = useJamStore((s) => s.creatures.find((c) => c.id === creatureId));
  /* 自定义身份色（override 优先于物种色；persist 本地） */
  const colorOverride = useColorStore((s) => s.overrides[creatureId] ?? null);
  const idColor = useCreatureColor(creatureId, creature?.species ?? "drum");
  const lastBubble = useJamStore((s) => {
    let label: string | null = null;
    for (const b of s.bubbles) if (b.creatureId === creatureId) label = b.label;
    return label;
  });

  /* 初始位置：锚定虫子、边界翻转；之后可被标题栏拖动 reposition */
  const [{ x, y, origin }, setPos] = useState(() => {
    const left = Math.min(
      Math.max(8, anchor.x - cardWidth / 2),
      maxCardX
    );
    const aboveTop = anchor.y - Math.min(EST_CARD_H, cardMaxHeight) - 12;
    const placeAbove = aboveTop >= 8;
    const top = placeAbove
      ? aboveTop
      : Math.min(anchor.y + 28, maxCardY);
    return {
      x: Math.round(left),
      y: Math.round(top),
      origin: placeAbove ? "50% 100%" : "50% 0%",
    };
  });

  const clampedX = Math.min(Math.max(8, x), maxCardX);
  const clampedY = Math.min(Math.max(8, y), maxCardY);

  /* 标题栏拖动 reposition（按下点在按钮上时不启动拖动——
     否则 setPointerCapture 会把 pointerup/click 重定向到标题栏，
     ✕ 等按钮永远收不到 click，表现为“叉号关不掉”） */
  const dragRef = useRef<{ dx: number; dy: number } | null>(null);
  const onHeaderPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    /* 卡片 portal 在 body（视口坐标），内部 x/y 仍是舞台坐标 → 换算 */
    dragRef.current = {
      dx: e.clientX - (clampedX + offset.x),
      dy: e.clientY - (clampedY + offset.y),
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onHeaderPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    setPos((p) => ({
      ...p,
      x: Math.round(
        Math.min(Math.max(8, e.clientX - dragRef.current!.dx - offset.x), maxCardX)
      ),
      y: Math.round(
        Math.min(Math.max(8, e.clientY - dragRef.current!.dy - offset.y), maxCardY)
      ),
    }));
  };
  const onHeaderPointerUp = () => {
    dragRef.current = null;
  };

  /* Esc 关闭（兜底；舞台空白点击由 StageCanvas 处理） */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  /* 塑形键：按下反馈 + 1s 激活 LED + 3 档叠加 */
  const [shapes, setShapes] = useState<Partial<Record<ShapeCommand, { count: number; lit: boolean }>>>({});
  const litTimers = useRef(new Map<ShapeCommand, ReturnType<typeof setTimeout>>());
  const [hint, setHint] = useState<string | null>(null);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const timers = litTimers.current;
    return () => {
      for (const t of timers.values()) clearTimeout(t);
      if (hintTimer.current) clearTimeout(hintTimer.current);
    };
  }, []);

  const onShape = (cmd: ShapeCommand, hintText: string) => {
    useJamStore.getState().shapeCreature(creatureId, cmd);
    setShapes((prev) => {
      const cur = prev[cmd] ?? { count: 0, lit: false };
      return { ...prev, [cmd]: { count: Math.min(3, cur.count + 1), lit: true } };
    });
    const old = litTimers.current.get(cmd);
    if (old) clearTimeout(old);
    litTimers.current.set(
      cmd,
      setTimeout(() => {
        setShapes((prev) => {
          const cur = prev[cmd];
          return cur ? { ...prev, [cmd]: { ...cur, lit: false } } : prev;
        });
      }, 1000)
    );
    setHint(hintText);
    if (hintTimer.current) clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setHint(null), 1100);
  };

  if (!creature) return null;

  const definition = creature.creatureDefinitionId
    ? CREATURE_DEFINITION_BY_ID.get(creature.creatureDefinitionId)
    : undefined;
  const webVoices = definition ? webVoicesForCreature(definition) : [];

  /* Mixer（§18/§20，Loop/User-Control 两模式均可用） */
  const volumeDb = creature.volumeDb ?? 0;
  const muted = creature.muted ?? false;
  const soloed = creature.soloed ?? false;

  const onRemove = () => {
    // §12.3：优雅离场（引擎负责奏完当前乐句后淡出），非硬切
    useJamStore.getState().removeCreature(creatureId);
    onClose();
  };

  const hairline = <div className="h-px w-full" style={{ backgroundColor: "var(--line)" }} />;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      transition={{ duration: 0.12, ease: "easeOut" }}
      style={{
        left: clampedX + offset.x,
        top: clampedY + offset.y,
        width: cardWidth,
        maxHeight: cardMaxHeight,
        transformOrigin: origin,
        backgroundColor: "var(--bg-panel)",
        border: "2px solid var(--line-strong)",
        boxShadow: "4px 4px 0 rgba(0,0,0,0.5)",
      }}
      className="absolute z-50 overflow-y-auto overscroll-contain"
      onClick={(e) => e.stopPropagation()}
      role="dialog"
      aria-label={`虫子卡片 ${creature.name}`}
    >
      {/* 1. 头部（可拖动 reposition） */}
      <div
        className="flex cursor-grab touch-none items-center gap-2 px-3 py-2 active:cursor-grabbing"
        onPointerDown={onHeaderPointerDown}
        onPointerMove={onHeaderPointerMove}
        onPointerUp={onHeaderPointerUp}
      >
        <SpriteThumb
          species={creature.species}
          seed={creature.spriteSeed}
          accent={colorOverride ?? undefined}
          skinId={creature.creatureDefinitionId}
          appearanceVariant={creature.appearanceVariant ?? 0}
        />
        <span className="min-w-0 truncate whitespace-nowrap font-pixel text-[10px] text-cream">
          {creature.name}
        </span>
        <SpeciesBadge species={creature.species} color={colorOverride ?? undefined} className="shrink-0" />
        {creature.isLead && (
          <span
            className="px-1 font-mono text-[9px] leading-tight"
            style={{
              backgroundColor: "var(--amber)",
              color: "#1A1005",
              boxShadow: "1px 1px 0 var(--amber-deep)",
            }}
            title="当前主导声部（§14）"
          >
            主导
          </span>
        )}
        {/* 当前职能徽章（§22：编曲导演分配，随段落变化） */}
        {creature.musicalFunction && (
          <span
            className={cn(
              "border px-1 font-mono text-[9px] leading-tight",
              creature.musicalFunction === "fill" && "animate-led-pulse"
            )}
            style={{
              borderColor: funcColor(creature.musicalFunction, creature.species),
              color: funcColor(creature.musicalFunction, creature.species),
            }}
            title={`职能：${FUNC_LABEL[creature.musicalFunction]}（随段落变化）`}
          >
            {FUNC_LABEL[creature.musicalFunction]}
          </span>
        )}
        <div className="flex-1" />
        <button
          type="button"
          aria-label="关闭（Esc）"
          title="关闭（Esc）"
          onClick={onClose}
          className="flex size-5 cursor-pointer items-center justify-center text-cream-mute hover:bg-raised hover:text-cream"
        >
          <X className="size-3.5" strokeWidth={1.5} />
        </button>
      </div>

      {/* 塑形提示（卡片顶部浮出等宽提示） */}
      <div className="h-4 px-3">
        {hint && (
          <span className="font-mono text-[9px]" style={{ color: "var(--amber-hi)" }}>
            {hint}
          </span>
        )}
      </div>
      {hairline}

      {/* 2. 声音亚型行 + 音色模式（8-BIT / 真实；切换后音频层重建该虫音色） */}
      <div className="flex items-center justify-between gap-2 px-3 py-1.5">
        <span className="min-w-0 truncate whitespace-nowrap font-mono text-[11px] text-cream-dim">
          ▸ {creature.soundVariant}
        </span>
        <LEDToggle
          ariaLabel="音色模式"
          options={[
            { value: "8bit", label: "8-BIT" },
            { value: "real", label: "真实" },
          ]}
          value={getSoundMode(creature)}
          onChange={(m: SoundMode) => {
            setSoundMode(creatureId, m);
            setHint(m === "8bit" ? "音色 → 8-BIT 芯片声" : "音色 → 真实采样感");
            if (hintTimer.current) clearTimeout(hintTimer.current);
            hintTimer.current = setTimeout(() => setHint(null), 1100);
          }}
        />
      </div>
      {getSoundMode(creature) === "real" && webVoices.length > 0 && (
        <div className="px-3 pb-2">
          <PixelSelect
            ariaLabel={`${creature.name} Web 音色`}
            value={
              webVoices.some(
                (voice) => voice.id === creature.requestedVoiceId
              )
                ? creature.requestedVoiceId!
                : webVoices[0].id
            }
            onChange={(requestedVoiceId) => {
              useJamStore.getState().setVoice(creatureId, requestedVoiceId);
              setHint("Web 音色已切换 · 乐句保持不变");
              if (hintTimer.current) clearTimeout(hintTimer.current);
              hintTimer.current = setTimeout(() => setHint(null), 1100);
            }}
            options={webVoices.map((voice) => ({
              value: voice.id,
              label: voice.label.replace(/^WEB · /, ""),
              mono: `${voice.source === "freepats" ? "HQ" : "GM"} · ${formatAssetBytes(voice.asset?.estimatedBytes)}`,
            }))}
          />
        </div>
      )}
      {hairline}

      {/* 3. 人格参数区（逗号分隔标签串，IBM Plex Mono 11px） */}
      <div className="space-y-1 px-3 py-2 font-mono text-[11px] leading-relaxed">
        <div className="flex gap-2">
          <span className="w-16 shrink-0 text-cream-mute">style</span>
          <span className="text-cream">{creature.styleLanguage}</span>
        </div>
        <div className="flex gap-2">
          <span className="w-16 shrink-0 text-cream-mute">feel</span>
          <span className="text-cream">
            {creature.timeFeel}, {creature.rhythmStructure}
          </span>
        </div>
        <div className="flex gap-2">
          <span className="w-16 shrink-0 text-cream-mute">phrase</span>
          <span className="text-cream">{creature.phraseShape}</span>
        </div>
        <div className="flex gap-2">
          <span className="w-16 shrink-0 text-cream-mute">social</span>
          <span className="text-cream">
            {creature.primaryInteraction} / {creature.secondaryInteraction}
          </span>
        </div>
        <div className="flex gap-2">
          <span className="w-16 shrink-0 text-cream-mute">resist</span>
          <span className="text-cream-dim">
            {asciiBar(creature.environmentResistance)}{" "}
            {creature.environmentResistance.toFixed(1)}
          </span>
        </div>
        <div className="flex gap-2">
          <span className="w-16 shrink-0 text-cream-mute">influence</span>
          <span className="text-cream-dim">
            {asciiBar(creature.baseInfluence)} {creature.baseInfluence.toFixed(1)}
          </span>
        </div>
      </div>
      {hairline}

      {/* 3.5 Mixer 区：音量（-24…+6 dB）/ 静音 M / 独奏 S（§18） */}
      <div className="flex items-center gap-1.5 px-3 py-2">
        <span className="w-7 shrink-0 font-sans text-[9px] uppercase tracking-[0.08em] text-cream-mute">
          VOL
        </span>
        <PixelSlider
          className="min-w-0 flex-1"
          min={-24}
          max={6}
          step={1}
          value={[volumeDb]}
          onValueChange={([v]) =>
            extActions.setCreatureMixer(creatureId, { volumeDb: v })
          }
          aria-label="音量（dB）"
        />
        <span className="w-11 shrink-0 text-right font-mono text-[10px] text-cream">
          {volumeDb > 0 ? `+${volumeDb}` : volumeDb}dB
        </span>
        <PixelKey
          size="sm"
          className={cn("h-6 w-7 px-0 font-mono text-[9px]", muted && "bg-line")}
          title={muted ? "取消静音" : "静音"}
          aria-label="静音"
          aria-pressed={muted}
          onClick={() => extActions.setCreatureMixer(creatureId, { muted: !muted })}
        >
          <span
            aria-hidden
            className="inline-block size-1.5 rounded-full"
            style={
              muted
                ? { backgroundColor: "var(--signal-chaos)", boxShadow: "0 0 4px var(--signal-chaos)" }
                : { backgroundColor: "currentColor", opacity: 0.2 }
            }
          />
          M
        </PixelKey>
        <PixelKey
          size="sm"
          className={cn("h-6 w-7 px-0 font-mono text-[9px]", soloed && "bg-line")}
          title={soloed ? "取消独奏" : "独奏"}
          aria-label="独奏"
          aria-pressed={soloed}
          onClick={() => extActions.setCreatureMixer(creatureId, { soloed: !soloed })}
        >
          <span
            aria-hidden
            className="inline-block size-1.5 rounded-full"
            style={
              soloed
                ? { backgroundColor: "var(--amber-hi)", boxShadow: "0 0 4px var(--amber-hi)" }
                : { backgroundColor: "currentColor", opacity: 0.2 }
            }
          />
          S
        </PixelKey>
      </div>
      {hairline}

      {/* 3.6 颜色区：预设像素色板 + 自定义取色（仅外观，persist 本地，null=物种默认） */}
      <div className="px-3 py-2">
        <div className="mb-1.5 flex items-baseline justify-between gap-2">
          <span className="shrink-0 whitespace-nowrap font-sans text-[9px] uppercase tracking-[0.08em] text-cream-mute">
            颜色 COLOR
          </span>
          <span className="whitespace-nowrap font-mono text-[9px] text-cream-mute">
            {colorOverride ?? "物种默认"}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {CREATURE_COLOR_SWATCHES.map((c) => (
            <button
              key={c.hex}
              type="button"
              aria-label={`颜色 ${c.label}`}
              title={c.label}
              onClick={() => useColorStore.getState().setCreatureColor(creatureId, c.hex)}
              className={cn(
                "size-5 shrink-0 cursor-pointer rounded-none border-2 transition-transform duration-100",
                colorOverride === c.hex
                  ? "border-amber shadow-[2px_2px_0_rgba(0,0,0,0.55)]"
                  : "border-line-strong hover:border-line"
              )}
              style={{ backgroundColor: c.hex }}
            />
          ))}
          {/* 自定义取色：原生 color input 像素化包装（当前色 = 底） */}
          <label
            className="pixel-key relative inline-flex size-5 shrink-0 cursor-pointer items-center justify-center overflow-hidden p-0"
            title="自定义颜色（取色器）"
          >
            <input
              type="color"
              aria-label="自定义颜色"
              className="absolute inset-0 size-full cursor-pointer opacity-0"
              value={idColor}
              onChange={(e) =>
                useColorStore.getState().setCreatureColor(creatureId, e.target.value)
              }
            />
            <span
              aria-hidden
              className="block size-full"
              style={{
                background:
                  "linear-gradient(135deg, var(--amber) 0%, var(--amber) 49%, var(--sp-lead) 51%, var(--sp-lead) 100%)",
              }}
            />
          </label>
          <PixelKey
            size="sm"
            className="ml-auto h-5 shrink-0 px-1.5 text-[9px]"
            disabled={!colorOverride}
            title="恢复物种默认色"
            onClick={() => useColorStore.getState().setCreatureColor(creatureId, null)}
          >
            恢复默认
          </PixelKey>
        </div>
      </div>
      {hairline}

      {/* 4. 临时塑形六键（2×3；调整行为权重而非改写音符） */}
      <div className="grid grid-cols-3 gap-1.5 px-3 py-2">
        {SHAPE_BUTTONS.map(({ cmd, label, hint: h }) => {
          const st = shapes[cmd];
          return (
            <PixelKey
              key={cmd}
              size="sm"
              onClick={() => onShape(cmd, h)}
              className="justify-start gap-1 px-1.5"
              title={h}
            >
              {/* 左侧激活 LED（1s） */}
              <span
                aria-hidden
                className="inline-block size-1.5 shrink-0 rounded-full"
                style={
                  st?.lit
                    ? {
                        backgroundColor: "var(--amber-hi)",
                        boxShadow: "0 0 4px var(--amber-hi)",
                      }
                    : { backgroundColor: "currentColor", opacity: 0.2 }
                }
              />
              <span className="truncate">{label}</span>
              {/* 3 档叠加指示 */}
              <span aria-hidden className="ml-auto inline-flex gap-px">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className={cn(
                      "block h-2 w-[3px]",
                      i < (st?.count ?? 0) ? "bg-amber" : "bg-inset"
                    )}
                  />
                ))}
              </span>
            </PixelKey>
          );
        })}
      </div>
      {hairline}

      {/* 5. 实时状态行（与气泡同步） */}
      <div className="truncate px-3 py-1.5 font-mono text-[9px] text-cream-mute">
        状态：{lastBubble ?? STATE_LABEL[creature.state] ?? creature.state}
      </div>
      {hairline}

      {/* 离场（§12.3：完成当前乐句后淡出，禁止硬切） */}
      <div className="px-3 py-2">
        <PixelKey size="sm" onClick={onRemove} className="w-full text-cream-dim">
          <DoorOpen className="size-3.5" strokeWidth={1.5} />
          完成乐句后离场
        </PixelKey>
      </div>
    </motion.div>
  );
}

export default CreatureCard;
