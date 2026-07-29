/* ============================================================
   StatusStrip.tsx — 底部状态条（jam-stage.md §4 / §11，去拥挤版）
   常驻（一眼只读最关键信息）：
   ① STABILITY 10 格分段表 + 数值 + BAR·BEAT 数码窗
   ② 当前主导虫（▲+名）+ 前/中/背景计数
   ③「状态」PixelKey —— 向上 Popover 收进次级信息：
      完整前中背景名单 / 心跳模式+强度 / 8 维风格向量阵列
   1280px 下常驻不换行不溢出；皮肤与 TopBar 弹层一致。

   接线说明：Layout <footer> 内有 #status-stability/layers/stylevec
   三个空 slot。A) 用 <StatusStrip /> 整体替换；或 B) 分别填入
   <StatusStability/> <StatusLayers/> <StatusStyleVec/>。
   ============================================================ */

import { Activity } from "lucide-react";
import { useJamStore } from "@/state/jamStore";
import type { HeartbeatMode, Layer, Species, StyleVector } from "@/engine/types";
import { DigitalReadout } from "@/components/pixel/DigitalReadout";
import { PixelKey } from "@/components/pixel/PixelKey";
import { SegmentMeter } from "@/components/pixel/SegmentMeter";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { FUNC_LABEL, funcColor } from "./funcLabels";
import { formatBeatLabel } from "@/lib/beat";

const SPECIES_COLOR: Record<Species, string> = {
  drum: "var(--sp-drum)",
  bass: "var(--sp-bass)",
  chord: "var(--sp-chord)",
  lead: "var(--sp-lead)",
};

const LAYER_LABEL: Record<Layer, string> = {
  foreground: "前景",
  midground: "中景",
  background: "背景",
};
const LAYER_ORDER: Layer[] = ["foreground", "midground", "background"];

const HB_SHORT: Record<HeartbeatMode, string> = {
  "always-audible": "常开",
  "audible-on-instability": "濒临",
  "internal-only": "内部",
};

/* §8.4 八维：键 → 像素体缩写 */
const STYLE_DIMS: { key: keyof StyleVector; label: string }[] = [
  { key: "repetition", label: "REP" },
  { key: "syncopation", label: "SYN" },
  { key: "tripletBias", label: "TRP" },
  { key: "harmonicMotion", label: "HRX" },
  { key: "chromaticTension", label: "CHR" },
  { key: "phraseDensity", label: "DEN" },
  { key: "interruptionRate", label: "INT" },
  { key: "commonPulseStrength", label: "PLS" },
];

const HAIRLINE = <div className="h-px w-full" style={{ backgroundColor: "var(--line)" }} />;

function SectionTitle({ children }: { children: string }) {
  return (
    <div className="whitespace-nowrap font-sans text-[10px] uppercase tracking-[0.08em] text-cream-mute">
      {children}
    </div>
  );
}

/* ============ ① 稳定度（常驻） ============ */
export function StatusStability() {
  const stability = useJamStore((s) => s.snapshot.environment.stability);
  const bar = useJamStore((s) => s.snapshot.bar);
  /* 整数拍标签（不随 16 分浮点跳变，与 TopBar 同一纯函数） */
  const beatLabel = useJamStore((s) =>
    formatBeatLabel(s.snapshot.beatInBar, s.timeSignature)
  );

  return (
    <>
      <span className="font-pixel text-[8px] tracking-[1px] text-cream-dim">STABILITY</span>
      <SegmentMeter
        value={stability}
        colorMode="stability"
        dangerFlash
        ariaLabel="稳定度"
      />
      <span
        className="font-mono text-[11px] text-cream"
        style={stability < 0.35 ? { color: "var(--signal-chaos)" } : undefined}
      >
        {stability.toFixed(2)}
      </span>
      <DigitalReadout
        size="sm"
        value={`${String(bar).padStart(3, "0")}·${beatLabel}`}
        className="ml-auto min-w-[9ch] tabular-nums"
      />
    </>
  );
}

/* ============ ② 主导虫 + 层级计数（常驻） ============ */
export function StatusLayers() {
  const creatures = useJamStore((s) => s.creatures);
  const lead = creatures.find((c) => c.isLead) ?? null;

  return (
    <>
      {/* 当前主导虫（§14：同一时刻一个主导） */}
      {lead ? (
        <span
          className="flex min-w-0 items-center gap-1"
          title={`${lead.name} · 主导声部`}
        >
          <span
            aria-hidden
            className="block size-1.5 shrink-0 rounded-none"
            style={{ backgroundColor: SPECIES_COLOR[lead.species] }}
          />
          <span className="truncate font-mono text-[10px] text-cream">
            <span style={{ color: "var(--amber-hi)" }}>▲</span>
            {lead.name}
          </span>
        </span>
      ) : (
        <span className="font-mono text-[10px] text-cream-mute">△ 无主导</span>
      )}
      {/* 层级计数（完整名单收进「状态」弹层） */}
      <span className="ml-auto whitespace-nowrap font-mono text-[10px] text-cream-mute">
        {LAYER_ORDER.map((layer, i) => (
          <span key={layer}>
            {i > 0 && " · "}
            {LAYER_LABEL[layer]}
            <span className="text-cream">
              {creatures.filter((c) => c.layer === layer).length}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}

/* ============ ③ 「状态」弹层（次级信息：层级名单 / 心跳 / 风格向量） ============ */
export function StatusStyleVec() {
  const creatures = useJamStore((s) => s.creatures);
  const heartbeatMode = useJamStore((s) => s.heartbeatMode);
  const heartbeatStrength = useJamStore((s) => s.snapshot.environment.heartbeatStrength);
  const style = useJamStore((s) => s.snapshot.environment.style);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <PixelKey
          size="sm"
          className="ml-auto gap-1.5"
          title="层级名单 / 心跳 / 风格向量（点击展开）"
          aria-label="状态详情"
        >
          <Activity className="size-3.5" strokeWidth={1.5} />
          状态
        </PixelKey>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="end"
        sideOffset={8}
        className="w-72 rounded-[2px] border-2 border-line-strong bg-panel p-3 shadow-[var(--shadow-key)]"
      >
        <div className="flex flex-col gap-2.5">
          <div className="whitespace-nowrap font-pixel text-[9px] uppercase tracking-wider text-cream-dim">
            状态 STATUS
          </div>

          {/* 层级分布：完整名单（物种色方点 + 等宽名，可换行） */}
          <SectionTitle>层级分布</SectionTitle>
          <div className="flex flex-col gap-1">
            {LAYER_ORDER.map((layer) => {
              const inLayer = creatures.filter((c) => c.layer === layer);
              return (
                <div key={layer} className="flex items-baseline gap-2">
                  <span className="w-8 shrink-0 font-mono text-[10px] text-cream-mute">
                    {LAYER_LABEL[layer]}
                    <span className="text-cream">{inLayer.length}</span>
                  </span>
                  <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                    {inLayer.length === 0 && (
                      <span className="font-mono text-[10px] text-cream-mute">—</span>
                    )}
                    {inLayer.map((c) => (
                      <span
                        key={c.id}
                        className="flex items-center gap-0.5"
                        title={c.isLead ? `${c.name} · 主导声部` : c.name}
                      >
                        <span
                          aria-hidden
                          className="block size-1.5 shrink-0 rounded-none"
                          style={{ backgroundColor: SPECIES_COLOR[c.species] }}
                        />
                        <span
                          className={
                            c.isLead
                              ? "font-mono text-[10px] text-cream"
                              : "font-mono text-[10px] text-cream-dim"
                          }
                        >
                          {c.isLead && <span style={{ color: "var(--amber-hi)" }}>▲</span>}
                          {c.name}
                        </span>
                        {/* 职能微标签（§22，等宽 8px） */}
                        {c.musicalFunction && (
                          <span
                            className={
                              c.musicalFunction === "fill"
                                ? "animate-led-pulse font-mono text-[8px]"
                                : "font-mono text-[8px]"
                            }
                            style={{ color: funcColor(c.musicalFunction, c.species) }}
                          >
                            {FUNC_LABEL[c.musicalFunction]}
                          </span>
                        )}
                      </span>
                    ))}
                  </span>
                </div>
              );
            })}
          </div>
          {HAIRLINE}

          {/* 心跳：模式 + 强度（§11.1/§11.3） */}
          <SectionTitle>心跳</SectionTitle>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-cream-mute">
              HB {HB_SHORT[heartbeatMode]}
            </span>
            <SegmentMeter value={heartbeatStrength} colorMode="level" ariaLabel="心跳强度" />
            <span className="font-mono text-[10px] text-cream">
              {heartbeatStrength.toFixed(2)}
            </span>
          </div>
          {HAIRLINE}

          {/* 风格向量：8 维迷你条形阵列（§8.4） */}
          <SectionTitle>风格向量</SectionTitle>
          <div className="flex items-end gap-2">
            {STYLE_DIMS.map(({ key, label }) => {
              const v = Math.min(1, Math.max(0, style[key]));
              return (
                <span
                  key={key}
                  className="flex flex-col items-center gap-px"
                  title={`${key} ${v.toFixed(2)}`}
                >
                  <span className="flex h-[10px] w-[3px] items-end bg-inset">
                    <span
                      className="block w-full"
                      style={{
                        height: `${Math.round(v * 10)}px`,
                        backgroundColor: v > 0.7 ? "var(--amber)" : "var(--cream-dim)",
                      }}
                    />
                  </span>
                  <span className="font-pixel text-[6px] text-cream-mute">{label}</span>
                </span>
              );
            })}
          </div>
          {HAIRLINE}

          {/* 职能说明（§22） */}
          <p className="font-mono text-[9px] leading-relaxed text-cream-mute">
            职能由编曲导演分配，随段落变化
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/* ============ 组合：整条状态条（替换 Layout footer 内三个 slot div） ============ */
export function StatusStrip() {
  return (
    <>
      <div id="status-stability" className="flex flex-1 items-center gap-2 px-3">
        <StatusStability />
      </div>
      <div id="status-layers" className="flex flex-1 items-center gap-2 border-l border-line px-3">
        <StatusLayers />
      </div>
      <div id="status-stylevec" className="flex flex-1 items-center gap-2 border-l border-line px-3">
        <StatusStyleVec />
      </div>
    </>
  );
}

export default StatusStrip;
