/* ============================================================
   StageCanvas.tsx — Canvas 2D 像素舞台（jam-stage.md §3 / 方案 §13）
   - 四物种 16×16 sprite（sprites.ts 调色板渲染），image-rendering: pixelated
   - 待机 2 帧 bob（周期=1 拍）/ 逐格 8px 跳步移动（8-bit 步行感）
   - §13.3 状态机：listening 面向目标 / respond 短暂靠近 /
     resist 逆环境流向 / background 降透明度降饱和 / push-style 波纹
   - 关系线（物种色 2px + 爬行亮点 / 红色锯齿打断线 / 监听虚线）
   - 互动气泡（像素边框对话框，双语 10px 分段渲染，2.5s 淡出，三角指向）
   - 前景聚光灯 / 背景退暗；心跳立柱；stability<0.35 边缘泛红脉冲(≤0.12)
   - 2% 暖噪点 + 扫描线 + 侧视舞台背景（平地线/像素地板带/视差条带）；风格雾染色
   铁律（§2.1）：视觉绝不触发音乐逻辑——虫子位置为纯视觉层状态。
   rAF 只负责画面；数据经 zustand subscribe 写入 ref，不全量重订阅。
   ============================================================ */

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, MouseEvent as ReactMouseEvent } from "react";
import { AnimatePresence } from "framer-motion";
import { createPortal } from "react-dom";
import { useJamStore } from "@/state/jamStore";
import type { Bubble } from "@/state/jamStore";
import type {
  CreatureView,
  EnvironmentMode,
  HeartbeatMode,
  JamNotice,
  Layer,
  Species,
} from "@/engine/types";
import { getSpriteCanvas, SPECIES_HEX, SPRITE_SIZE } from "./sprites";
import { CreatureCard } from "./CreatureCard";
import { useColorStore } from "@/state/colorStore";
import { useVisualPreferencesStore } from "@/state/visualPreferencesStore";

/* ---------- 常量 ---------- */
const GRID = 8; // 逐格跳步单位（px）
const HOP_MS = 150; // 单格跳步时长
const BUBBLE_TTL = 2500;
const LINE_TTL = 1500;
const ZIGZAG_TTL = 300;
const RIPPLE_TTL = 420;
const MAX_LINES = 6; // 同屏关系线上限（§3.3）
const MAX_BUBBLES = 4; // 同屏气泡上限（§3.4）
const RESIST_THRESHOLD = 0.5;

/* 虫子缩放：随舞台宽度自适应（1600px 宽下单虫 ≥64px 高） */
function bugBaseScale(stageW: number): number {
  return Math.min(5, Math.max(4, stageW / 400));
}
function layerScale(layer: Layer, stageW: number): number {
  const base = bugBaseScale(stageW);
  return layer === "foreground"
    ? base * 1.08
    : layer === "midground"
      ? base * 0.88
      : base * 0.66;
}

const LAYER_ALPHA: Record<Layer, number> = {
  foreground: 1,
  midground: 0.92,
  background: 0.35,
};
const LAYER_DY: Record<Layer, number> = {
  foreground: 0.1,
  midground: 0,
  background: -0.15,
};
const LAYER_RANK: Record<Layer, number> = { background: 0, midground: 1, foreground: 2 };

/* 物种声部站位锚点（§3.2：Drum 后中站木台 / Chord 右后站音箱 /
   Bass 左前 / Lead 前中；y 与道具顶面对齐，地板线 0.72h） */
const ANCHOR: Record<Species, { x: number; y: number }> = {
  drum: { x: 0.48, y: 0.56 },
  bass: { x: 0.23, y: 0.7 },
  chord: { x: 0.74, y: 0.61 },
  lead: { x: 0.55, y: 0.71 },
};

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const CREAM = "#EFE3CE";
const BG_VOID = "#0E0B08";
const SIGNAL_CHAOS = "#E8542E";
const SP_DRUM = "#E05A3A";
const SP_LEAD = "#5FA8A0";
const NOISE_TILES = 4;

/* ---------- 类型 ---------- */
interface StageData {
  creatures: CreatureView[];
  bubbles: Bubble[];
  notices: JamNotice[];
  colors: Record<string, string>; // 自定义身份色 override（空=物种默认）
  beat: number;
  bpm: number;
  playing: boolean;
  stability: number;
  heartbeatStrength: number;
  heartbeatMode: HeartbeatMode;
  stylePosition: number;
  environmentMode: EnvironmentMode;
  stageBackdrop: "grid" | "minimal";
  backdropGridDensity: number;
  backdropBrightness: number;
  snapAt: number; // pick 时的 performance.now，用于拍相位插值
}

interface RelLine {
  id: number;
  fromId: string;
  toId: string | null;
  kind: "respond" | "interrupt";
  start: number;
  color: string;
}

interface BugVis {
  id: string;
  species: Species;
  seed: number;
  x: number;
  y: number;
  wx: number; // 漫游偏移（锚点周围小幅）
  wy: number;
  facing: 1 | -1;
  hop: { fx: number; fy: number; tx: number; ty: number; start: number } | null;
  nextWanderAt: number;
  scale: number;
  alpha: number;
  flashUntil: number; // 打断闪白
  rippleStart: number; // 推动环境波纹
  approachUntil: number; // 回应：短暂靠近
  approachId: string | null;
  resistUntil: number; // 抵抗环境：逆流
  glowUntil: number; // 提醒高亮（motif-transfer 目标虫脚下色环）
  glowColor: string;
  exiting: boolean;
}

/* ---------- store 数据拾取（写入 ref，不触发 React 渲染） ---------- */
function pick(): StageData {
  const s = useJamStore.getState();
  const visual = useVisualPreferencesStore.getState();
  return {
    creatures: s.creatures,
    bubbles: s.bubbles,
    notices: s.snapshot.notices ?? [],
    colors: useColorStore.getState().overrides,
    beat: s.snapshot.beat,
    bpm: s.bpm,
    playing: s.playing,
    stability: s.snapshot.environment.stability,
    heartbeatStrength: s.snapshot.environment.heartbeatStrength,
    heartbeatMode: s.heartbeatMode,
    stylePosition: s.stylePosition,
    environmentMode: s.environmentMode,
    stageBackdrop: visual.stageBackdrop,
    backdropGridDensity: visual.backdropGridDensity,
    backdropBrightness: visual.backdropBrightness,
    snapAt: performance.now(),
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
}

function mixHex(a: string, b: string, t: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const m = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
  return `${m[0]},${m[1]},${m[2]}`;
}

/* ============================================================
   舞台背景：三层深度 Live House。
   后场栈桥 / 中层表演台 / 前景伸展台对应 background / midground /
   foreground；透视地板轨道与前景遮挡强化前后关系。
   静态底图与前景遮挡分别离屏缓存，resize 时重建。
   ============================================================ */
interface Backdrop {
  base: HTMLCanvasElement;
  front: HTMLCanvasElement;
  gy: number; // 地线 y
}

/* 音箱箱体：边框 + 网罩点阵 + 双喇叭 + 护角 */
function drawSpeakerCab(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  g.fillStyle = "rgba(24,18,12,0.95)";
  g.fillRect(x, y, w, h);
  g.strokeStyle = "rgba(84,64,42,0.7)";
  g.lineWidth = 2;
  g.strokeRect(x + 1, y + 1, w - 2, h - 2);
  // 网罩点阵
  g.fillStyle = "rgba(239,227,206,0.13)";
  for (let py = y + 6; py < y + h - 5; py += 4) {
    for (let px = x + 6 + ((py / 4) % 2) * 2; px < x + w - 5; px += 4) {
      g.fillRect(Math.round(px), py, 1, 1);
    }
  }
  // 双喇叭（深色方块 + 描边）
  const cone = Math.max(8, Math.floor(h * 0.3));
  g.fillStyle = "rgba(12,9,6,0.95)";
  g.fillRect(x + 5, y + 5, cone, cone);
  g.fillRect(x + 5, y + h - 5 - cone, cone, cone);
  g.strokeStyle = "rgba(84,64,42,0.45)";
  g.lineWidth = 1;
  g.strokeRect(x + 5.5, y + 5.5, cone - 1, cone - 1);
  g.strokeRect(x + 5.5, y + h - 4.5 - cone, cone - 1, cone - 1);
  // 护角
  g.fillStyle = "rgba(84,64,42,0.8)";
  g.fillRect(x, y, 3, 3);
  g.fillRect(x + w - 3, y, 3, 3);
  g.fillRect(x, y + h - 3, 3, 3);
  g.fillRect(x + w - 3, y + h - 3, 3, 3);
  // 顶沿高光
  g.fillStyle = "rgba(239,227,206,0.22)";
  g.fillRect(x + 3, y, w - 6, 1);
}

function buildBackdrop(
  w: number,
  h: number,
  visibleW: number = w,
  mode: "grid" | "minimal" = "grid",
  density = 56,
  brightness = 48
): Backdrop {
  const base = document.createElement("canvas");
  base.width = Math.max(1, w);
  base.height = Math.max(1, h);
  const g = base.getContext("2d")!;
  const front = document.createElement("canvas");
  front.width = Math.max(1, w);
  front.height = Math.max(1, h);
  const fg = front.getContext("2d")!;
  const stageW = Math.min(w, Math.max(360, visibleW));
  const gy = Math.round(h * 0.64);
  const vanishX = Math.round(stageW * 0.52);
  const vanishY = Math.round(h * 0.34);
  const light = 0.22 + (Math.max(20, Math.min(88, brightness)) / 100) * 0.48;
  const gridDensity = Math.max(24, Math.min(88, density));

  g.fillStyle = BG_VOID;
  g.fillRect(0, 0, w, h);

  // 后墙不是插画，而是一块会把注意力收向乐队的像素面板。
  g.fillStyle = mode === "grid" ? "#120e0a" : "#100d0a";
  g.fillRect(0, 0, stageW, gy);
  g.fillStyle = `rgba(239,227,206,${(light * 0.22).toFixed(3)})`;
  g.fillRect(0, gy, stageW, 1);
  g.fillStyle = `rgba(84,64,42,${(light * 0.8).toFixed(3)})`;
  g.fillRect(0, gy + 1, stageW, 2);

  if (mode === "grid") {
    const wallCols = Math.max(8, Math.round(8 + gridDensity / 7));
    const wallRows = Math.max(4, Math.round(3 + gridDensity / 16));
    g.strokeStyle = `rgba(132,104,72,${(light * 0.34).toFixed(3)})`;
    g.lineWidth = 1;
    for (let i = 1; i < wallCols; i++) {
      const x = Math.round((stageW / wallCols) * i);
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(Math.round(vanishX + (x - vanishX) * 0.62), gy);
      g.stroke();
    }
    for (let i = 1; i < wallRows; i++) {
      const y = Math.round((gy / wallRows) * i);
      g.fillStyle = `rgba(132,104,72,${(light * 0.25).toFixed(3)})`;
      g.fillRect(0, y, stageW, 1);
    }
  } else {
    const bands = Math.max(3, Math.round(2 + gridDensity / 24));
    for (let i = 0; i < bands; i++) {
      const y = Math.round(32 + i * ((gy - 62) / Math.max(1, bands)));
      const inset = Math.round(stageW * (0.08 + (i % 2) * 0.05));
      g.fillStyle = `rgba(132,104,72,${(light * (i === 0 ? 0.3 : 0.18)).toFixed(3)})`;
      g.fillRect(inset, y, stageW - inset * 2, 1);
    }
    g.fillStyle = `rgba(240,138,46,${(light * 0.48).toFixed(3)})`;
    g.fillRect(vanishX - 18, 28, 36, 2);
    g.fillStyle = `rgba(239,227,206,${(light * 0.14).toFixed(3)})`;
    g.fillRect(vanishX - 1, 18, 2, gy - 30);
  }

  // 远端平台给背景虫一个真实的落点，避免网格成为平面壁纸。
  const riserW = Math.round(stageW * 0.34);
  const riserTop = Math.round(h * 0.51);
  g.fillStyle = "rgba(27,20,14,0.96)";
  g.fillRect(vanishX - riserW / 2, riserTop, riserW, 12);
  g.fillStyle = `rgba(239,227,206,${(light * 0.56).toFixed(3)})`;
  g.fillRect(vanishX - riserW / 2, riserTop, riserW, 1);
  g.fillStyle = "rgba(9,7,5,0.78)";
  g.fillRect(vanishX - riserW / 2 + 6, riserTop + 4, riserW - 12, 3);

  // 透视地网与舞台锚点共同定义前、中、后的空间关系。
  g.fillStyle = "#15100c";
  g.fillRect(0, gy + 3, stageW, h - gy - 3);
  const rays = Math.max(7, Math.round(6 + gridDensity / 7));
  g.strokeStyle = `rgba(132,104,72,${(light * (mode === "grid" ? 0.58 : 0.22)).toFixed(3)})`;
  g.lineWidth = 1;
  for (let i = 0; i < rays; i++) {
    const edge = ((i / (rays - 1)) - 0.5) * stageW * 1.32;
    g.beginPath();
    g.moveTo(vanishX, vanishY);
    g.lineTo(Math.round(vanishX + edge), h);
    g.stroke();
  }
  const rows = Math.max(5, Math.round(4 + gridDensity / 11));
  for (let i = 1; i <= rows; i++) {
    const t = i / rows;
    const y = Math.round(gy + (h - gy) * t * t);
    const half = Math.round(stageW * (0.12 + 0.54 * t));
    g.fillStyle = `rgba(132,104,72,${(light * (mode === "grid" ? 0.45 : 0.16)).toFixed(3)})`;
    g.fillRect(vanishX - half, y, half * 2, 1);
  }

  // 两块简化返听箱压住舞台两侧，既填充画面也不和虫子抢戏。
  const monitorY = Math.round(h * 0.73);
  for (const x of [Math.round(stageW * 0.1), Math.round(stageW * 0.82)]) {
    const monitorW = Math.max(38, Math.round(stageW * 0.065));
    g.fillStyle = "rgba(18,13,9,0.95)";
    g.fillRect(x, monitorY, monitorW, 20);
    g.fillStyle = `rgba(132,104,72,${(light * 0.72).toFixed(3)})`;
    g.fillRect(x + 2, monitorY + 2, monitorW - 4, 1);
    g.fillStyle = "rgba(0,0,0,0.55)";
    g.fillRect(x + 7, monitorY + 7, monitorW - 14, 7);
  }

  // 前景舞台唇边：仍然在虫子之后绘制，保留前景虫被压住的纵深感。
  const lipY = Math.round(h * 0.84);
  fg.fillStyle = "rgba(8,6,4,0.92)";
  fg.fillRect(0, lipY, stageW, h - lipY);
  fg.fillStyle = `rgba(240,138,46,${(light * 0.32).toFixed(3)})`;
  fg.fillRect(0, lipY, stageW, 2);
  fg.fillStyle = "rgba(36,26,18,0.95)";
  for (let x = 0; x < stageW; x += 16) {
    fg.fillRect(x, lipY + 5 + ((x / 16) % 2) * 2, 10, 2);
  }

  return { base, front, gy };
}

function buildLegacyBackdrop(
  w: number,
  h: number,
  visibleW: number = w
): Backdrop {
  const c = document.createElement("canvas");
  c.width = Math.max(1, w);
  c.height = Math.max(1, h);
  const g = c.getContext("2d")!;
  const front = document.createElement("canvas");
  front.width = Math.max(1, w);
  front.height = Math.max(1, h);
  const fg = front.getContext("2d")!;
  const vw = Math.min(w, Math.max(360, visibleW));
  const gy = Math.round(h * 0.66);
  const vanishX = Math.round(vw * 0.52);
  const vanishY = Math.round(h * 0.38);

  /* 背幕底色（最深的“房间”） */
  g.fillStyle = BG_VOID;
  g.fillRect(0, 0, w, h);

  /* 远景像素城市剪影（暗楼群 + 稀疏亮窗，低对比） */
  {
    let x = 0;
    let i = 0;
    while (x < w) {
      const bw = 24 + ((i * 37) % 41);
      const bh = 12 + ((i * 53) % 45);
      g.fillStyle = i % 2 === 0 ? "#171009" : "#130D07";
      g.fillRect(x, gy - bh, bw, bh);
      // 稀疏亮窗
      for (let k = 0; k < 3; k++) {
        if ((i * 7 + k * 11) % 5 < 2) {
          g.fillStyle = "rgba(240,171,92,0.16)";
          g.fillRect(x + 4 + ((i * 13 + k * 17) % Math.max(6, bw - 8)), gy - bh + 4 + k * 9, 1, 2);
        }
      }
      x += bw;
      i++;
    }
  }

  /* 两侧幕布褶皱（低对比竖纹 + 外缘压暗） */
  const curtainW = Math.min(56, Math.round(vw * 0.05));
  for (const side of [0, 1] as const) {
    const x0 = side === 0 ? 0 : vw - curtainW;
    for (let x = 0; x < curtainW; x += 6) {
      g.fillStyle = (x / 6) % 2 === 0 ? "rgba(58,45,30,0.22)" : "rgba(18,13,9,0.5)";
      g.fillRect(x0 + x, 0, 6, gy);
    }
    g.fillStyle = "rgba(0,0,0,0.4)";
    g.fillRect(side === 0 ? 0 : vw - 3, 0, 3, gy);
  }

  /* 顶部桁架 + 三盏挂灯 */
  g.fillStyle = "rgba(84,64,42,0.45)";
  g.fillRect(0, 8, vw, 3);
  for (let x = 0; x < vw; x += Math.max(120, Math.round(vw / 8))) {
    g.fillRect(x, 0, 1, 8); // 吊杆
  }
  const lampXs = [
    Math.round(vw * 0.22),
    Math.round(vw * 0.5),
    Math.round(vw * 0.78),
  ];
  for (const lx of lampXs) {
    g.fillStyle = "rgba(42,32,22,0.95)";
    g.fillRect(lx - 5, 11, 10, 7); // 灯体
    g.fillStyle = "rgba(240,171,92,0.55)";
    g.fillRect(lx - 4, 17, 8, 1); // 灯口镜片
  }
  /* 三束暖光锥（极淡，消灭死黑的关键环境光） */
  for (const lx of lampXs) {
    const cone = g.createRadialGradient(lx, 18, 0, lx, 18, h * 0.62);
    cone.addColorStop(0, "rgba(240,170,90,0.05)");
    cone.addColorStop(1, "rgba(240,170,90,0)");
    g.fillStyle = cone;
    g.fillRect(lx - h * 0.4, 0, h * 0.8, gy);
  }

  /* 稀疏像素星点 / 暖尘（1px，背幕上半部） */
  const starCount = Math.floor((w * gy * 0.6) / 14000);
  for (let i = 0; i < starCount; i++) {
    const sx = Math.floor(Math.random() * w);
    const sy = Math.floor(Math.random() * gy * 0.6);
    const warm = Math.random() < 0.3;
    const a = 0.06 + Math.random() * 0.16;
    g.fillStyle = warm ? `rgba(240,171,92,${a.toFixed(3)})` : `rgba(239,227,206,${a.toFixed(3)})`;
    g.fillRect(sx, sy, 1, 1);
  }

  /* 后场设备墙：分区面板与发光状态槽，填充上半部空白但保持低对比。 */
  {
    const wallX0 = Math.round(vw * 0.08);
    const wallX1 = Math.round(vw * 0.92);
    const wallTop = Math.round(h * 0.12);
    const wallBottom = Math.round(h * 0.34);
    g.fillStyle = "rgba(24,18,12,0.72)";
    g.fillRect(wallX0, wallTop, wallX1 - wallX0, wallBottom - wallTop);
    g.strokeStyle = "rgba(84,64,42,0.42)";
    g.lineWidth = 2;
    g.strokeRect(
      wallX0 + 1,
      wallTop + 1,
      wallX1 - wallX0 - 2,
      wallBottom - wallTop - 2
    );
    const panelW = Math.max(56, Math.round((wallX1 - wallX0) / 8));
    for (let x = wallX0 + panelW; x < wallX1; x += panelW) {
      g.fillStyle = "rgba(84,64,42,0.24)";
      g.fillRect(x, wallTop + 4, 1, wallBottom - wallTop - 8);
    }
    for (let x = wallX0 + 14, i = 0; x < wallX1 - 10; x += panelW) {
      g.fillStyle =
        i % 3 === 0
          ? "rgba(240,138,46,0.35)"
          : "rgba(239,227,206,0.13)";
      g.fillRect(x, wallTop + 12 + (i % 2) * 8, 12, 2);
      g.fillStyle = "rgba(84,64,42,0.36)";
      g.fillRect(x, wallTop + 24 + (i % 3) * 5, panelW - 24, 1);
      const meterBase = wallBottom - 14;
      for (let bar = 0; bar < 5; bar++) {
        const barH = 10 + ((i * 11 + bar * 7) % Math.max(12, wallBottom - wallTop - 54));
        g.fillStyle =
          bar === (i % 5)
            ? "rgba(240,138,46,0.18)"
            : "rgba(239,227,206,0.07)";
        g.fillRect(x + bar * 6, meterBase - barH, 3, barH);
      }
      i++;
    }
    g.strokeStyle = "rgba(84,64,42,0.22)";
    g.lineWidth = 1;
    for (let x = wallX0; x < wallX1; x += panelW * 2) {
      g.beginPath();
      g.moveTo(x + 4, wallTop + 4);
      g.lineTo(Math.min(wallX1 - 4, x + panelW * 2 - 4), wallBottom - 4);
      g.stroke();
    }
  }

  /* 后场栈桥：background 虫活动层；栏杆与升降口建立纵深。 */
  {
    const bridgeY = Math.round(h * 0.42);
    const bx0 = Math.round(vw * 0.07);
    const bx1 = Math.round(vw * 0.93);
    g.fillStyle = "rgba(42,32,22,0.92)";
    g.fillRect(bx0, bridgeY, bx1 - bx0, 8);
    g.fillStyle = "rgba(239,227,206,0.22)";
    g.fillRect(bx0, bridgeY, bx1 - bx0, 1);
    g.fillStyle = "rgba(84,64,42,0.55)";
    g.fillRect(bx0, bridgeY - 26, bx1 - bx0, 2);
    for (let x = bx0; x <= bx1; x += Math.max(48, Math.round(vw / 14))) {
      g.fillRect(x, bridgeY - 26, 2, 26);
    }
    const liftW = Math.max(64, Math.round(w * 0.1));
    g.fillStyle = "rgba(10,7,5,0.9)";
    g.fillRect(vanishX - liftW / 2, bridgeY - 7, liftW, 7);
    g.fillStyle = "rgba(240,138,46,0.28)";
    g.fillRect(vanishX - liftW / 2 + 6, bridgeY - 5, liftW - 12, 1);
  }

  /* 水平地线：顶沿高光 + 主线 */
  g.fillStyle = "rgba(239,227,206,0.30)";
  g.fillRect(0, gy, w, 1);
  g.fillStyle = "rgba(84,64,42,0.9)";
  g.fillRect(0, gy + 1, w, 2);

  /* 地板：简洁横向木板（降噪：对比度减半） */
  g.fillStyle = "rgba(31,24,17,0.5)";
  g.fillRect(0, gy + 3, w, h - gy - 3);
  for (let y = gy + 13, row = 0; y < h; y += 10, row++) {
    g.fillStyle = "rgba(58,45,30,0.18)";
    g.fillRect(0, y, w, 1); // 板缝
    const offset = row % 2 === 0 ? 0 : 24;
    for (let x = offset; x < w; x += 48) {
      if ((x / 48 + row) % 5 === 0) continue; // 少量缺缝
      g.fillRect(x, y - 8, 1, 8); // 板接头
    }
  }
  /* 透视轨道：所有线汇向后场升降口，地板不再像平面条纹。 */
  g.strokeStyle = "rgba(84,64,42,0.46)";
  g.lineWidth = 1;
  for (const edgeX of [-0.15, 0.04, 0.22, 0.4, 0.64, 0.82, 1.0, 1.18]) {
    g.beginPath();
    g.moveTo(vanishX, vanishY);
    g.lineTo(Math.round(vw * edgeX), h);
    g.stroke();
  }
  for (let t = 0.18; t <= 1; t += 0.13) {
    const curved = t * t;
    const y = Math.round(gy + (h - gy) * curved);
    const half = Math.round((vw * 0.52) * (0.18 + curved * 0.82));
    g.fillStyle = "rgba(84,64,42,0.26)";
    g.fillRect(vanishX - half, y, half * 2, 1);
  }
  /* 4×4 Bayer 抖动：地板向下柔和渐暗（禁平滑渐变） */
  const cell = 4;
  for (let y = gy + 3; y < h; y += cell) {
    const t = (y - gy) / Math.max(1, h - gy);
    const threshold = Math.max(0, (t - 0.65) / 0.35) * 0.85;
    if (threshold <= 0) continue;
    for (let x = 0; x < w; x += cell) {
      const b = BAYER4[((y / cell) | 0) % 4][((x / cell) | 0) % 4] / 16;
      if (b < threshold) {
        g.fillStyle = BG_VOID;
        g.fillRect(x, y, cell - 1, cell - 1);
      }
    }
  }

  /* 舞台道具 1：中央鼓手木台（带腿 + 斜撑，鼓虫站位 y≈0.545h） */
  {
    const rx0 = Math.round(vw * 0.35);
    const rx1 = Math.round(vw * 0.65);
    const top = Math.round(h * 0.545);
    const bodyH = 14;
    g.fillStyle = "rgba(58,45,30,0.8)";
    g.fillRect(rx0, top, rx1 - rx0, bodyH); // 台面
    g.fillStyle = "rgba(239,227,206,0.28)";
    g.fillRect(rx0, top, rx1 - rx0, 1); // 顶沿高光
    g.fillStyle = "rgba(18,13,9,0.6)";
    g.fillRect(rx0, top + bodyH - 2, rx1 - rx0, 2); // 底沿
    // 板条缝
    g.fillStyle = "rgba(18,13,9,0.45)";
    for (let px = rx0 + 16; px < rx1 - 4; px += 16) g.fillRect(px, top + 2, 1, bodyH - 4);
    // 两条腿 + 横撑
    g.fillStyle = "rgba(42,32,22,0.9)";
    g.fillRect(rx0 + 6, top + bodyH, 5, gy - top - bodyH);
    g.fillRect(rx1 - 11, top + bodyH, 5, gy - top - bodyH);
    g.fillRect(rx0 + 6, top + bodyH + Math.round((gy - top - bodyH) * 0.5), rx1 - rx0 - 12, 3);
    // 斜撑（像素阶梯线）
    g.fillStyle = "rgba(42,32,22,0.7)";
    for (let s = 0; s < 12; s++) {
      g.fillRect(rx0 + 12 + s * 2, top + bodyH + 4 + s * 3, 2, 2);
      g.fillRect(rx1 - 14 - s * 2, top + bodyH + 4 + s * 3, 2, 2);
    }
  }

  /* 左侧模块化合成机架，与右侧音箱形成视觉平衡。 */
  {
    const rackW = Math.max(58, Math.round(vw * 0.075));
    const rackH = Math.round(h * 0.2);
    const rackX = Math.round(vw * 0.08);
    const rackY = gy - rackH;
    g.fillStyle = "rgba(20,15,10,0.96)";
    g.fillRect(rackX, rackY, rackW, rackH);
    g.strokeStyle = "rgba(84,64,42,0.68)";
    g.lineWidth = 2;
    g.strokeRect(rackX + 1, rackY + 1, rackW - 2, rackH - 2);
    for (let y = rackY + 10, i = 0; y < gy - 8; y += 13, i++) {
      g.fillStyle = "rgba(84,64,42,0.38)";
      g.fillRect(rackX + 6, y, rackW - 12, 1);
      g.fillStyle =
        i % 3 === 0
          ? "rgba(240,138,46,0.5)"
          : "rgba(239,227,206,0.18)";
      g.fillRect(rackX + 9 + (i % 2) * 8, y + 4, 4, 2);
    }
  }

  /* 舞台道具 2：右侧音箱堆叠（两箱叠放，和弦虫站位 y≈0.60h） */
  {
    const aw = Math.min(96, Math.max(64, Math.round(vw * 0.075)));
    const ax = Math.round(vw * 0.78);
    const totalH = gy - Math.round(h * 0.6);
    const cab2H = Math.round(totalH * 0.42);
    drawSpeakerCab(g, ax, gy - totalH, aw, cab2H); // 上箱（站位面）
    drawSpeakerCab(g, ax - 4, gy - (totalH - cab2H), aw + 8, totalH - cab2H); // 下箱略宽
  }

  /* 前景观众席剪影（底部头影 / 举起的手，Live House 感） */
  {
    const bandTop = h - 22;
    g.fillStyle = "#070503";
    g.fillRect(0, bandTop, w, 22);
    let x = 0;
    let i = 0;
    while (x < w) {
      const hw = 3 + ((i * 7) % 3);
      const hh = 3 + ((i * 11) % 7);
      g.fillRect(x, bandTop - hh, hw, hh); // 头影
      if (i % 13 === 5) g.fillRect(x + 1, bandTop - hh - 10, 2, 10); // 举起的手
      x += hw + 2 + ((i * 5) % 4);
      i++;
    }
    g.fillStyle = "rgba(240,170,90,0.06)";
    g.fillRect(0, bandTop - 1, w, 1); // 观众顶缘暖边
  }

  /* 前景遮挡层：伸展台唇边与返听箱覆盖虫脚，形成真正的前后穿插。 */
  {
    const apronY = Math.round(h * 0.86);
    fg.fillStyle = "rgba(18,13,9,0.96)";
    fg.fillRect(0, apronY, vw, h - apronY);
    fg.fillStyle = "rgba(84,64,42,0.78)";
    fg.fillRect(0, apronY, vw, 3);
    fg.fillStyle = "rgba(240,138,46,0.12)";
    fg.fillRect(0, apronY + 3, vw, 1);
    const monitorY = apronY - 14;
    for (const mx of [0.18, 0.48, 0.78]) {
      const x = Math.round(vw * mx);
      fg.fillStyle = "rgba(16,12,8,0.96)";
      fg.fillRect(x - 22, monitorY, 44, 14);
      fg.strokeStyle = "rgba(84,64,42,0.72)";
      fg.lineWidth = 2;
      fg.strokeRect(x - 21, monitorY + 1, 42, 12);
      fg.fillStyle = "rgba(239,227,206,0.12)";
      fg.fillRect(x - 14, monitorY + 4, 28, 2);
    }
    fg.fillStyle = "#070503";
    for (let x = 0, i = 0; x < vw; i++) {
      const hw = 3 + ((i * 7) % 3);
      const hh = 3 + ((i * 11) % 7);
      fg.fillRect(x, h - hh, hw, hh);
      x += hw + 2 + ((i * 5) % 4);
    }
  }

  return { base: c, front, gy };
}

// 保留旧离屏绘制器仅用于历史画面回归比对；运行时统一使用上方的可配置底图。
void buildLegacyBackdrop;

/* 暖色噪点 tile（rgba(240,200,150,≈0.02)，§2.3） */
function buildNoiseTiles(): HTMLCanvasElement[] {
  const tiles: HTMLCanvasElement[] = [];
  for (let n = 0; n < NOISE_TILES; n++) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const g = c.getContext("2d")!;
    const img = g.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
      if (Math.random() < 0.16) {
        img.data[i] = 240;
        img.data[i + 1] = 200;
        img.data[i + 2] = 150;
        img.data[i + 3] = 5;
      }
    }
    g.putImageData(img, 0, 0);
    tiles.push(c);
  }
  return tiles;
}

function clampN(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

/* ============================================================
   气泡双语文字（用户反馈：中文 8px 回退字体不可读）
   ASCII/Latin → Press Start 2P（保持像素感）；
   CJK → Noto Sans SC 500 —— 同一像素字号 10px，分段渲染，
   气泡尺寸按混合文本实际测量宽高自适应。
   ============================================================ */
const BUBBLE_LATIN_FONT = '10px "Press Start 2P", monospace';
const BUBBLE_CJK_FONT =
  '500 10px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';

function splitBilingual(text: string): { seg: string; cjk: boolean }[] {
  const out: { seg: string; cjk: boolean }[] = [];
  let cur = "";
  let curCjk = false;
  for (const ch of text) {
    const cjk = ch.charCodeAt(0) > 0x7f;
    if (cur && cjk !== curCjk) {
      out.push({ seg: cur, cjk: curCjk });
      cur = "";
    }
    curCjk = cjk;
    cur += ch;
  }
  if (cur) out.push({ seg: cur, cjk: curCjk });
  return out;
}

function measureBilingual(ctx: CanvasRenderingContext2D, text: string): number {
  let w = 0;
  for (const { seg, cjk } of splitBilingual(text)) {
    ctx.font = cjk ? BUBBLE_CJK_FONT : BUBBLE_LATIN_FONT;
    w += ctx.measureText(seg).width;
  }
  return Math.ceil(w);
}

function drawBilingual(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  yMid: number
): void {
  let cx = x;
  for (const { seg, cjk } of splitBilingual(text)) {
    ctx.font = cjk ? BUBBLE_CJK_FONT : BUBBLE_LATIN_FONT;
    // CJK 字身略高，基线下调 1px 与像素体视觉对齐
    ctx.fillText(seg, cx, yMid + (cjk ? 1 : 0));
    cx += ctx.measureText(seg).width;
  }
}

/* ============================================================
   组件
   ============================================================ */

export function StageCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dataRef = useRef<StageData>(pick());
  const bugsRef = useRef(new Map<string, BugVis>());
  const linesRef = useRef<RelLine[]>([]);
  const lineIdRef = useRef(0);
  const seenBubblesRef = useRef(new Set<string>());
  /* 提醒气泡（JamNotice → 虫头顶像素气泡）：按 id 去重 + TTL 过期清理 */
  const noticeBubblesRef = useRef<Bubble[]>([]);
  const seenNoticesRef = useRef(new Set<number>());
  const lastMaxNoticeIdRef = useRef(0);
  const hoverRef = useRef<string | null>(null);
  const bgRef = useRef<Backdrop | null>(null);
  const backdropKeyRef = useRef("");
  const visibleWidthRef = useRef(0);
  const noiseRef = useRef<HTMLCanvasElement[]>([]);
  const anchorSyncRef = useRef(0);
  const abstractCreatureModeRef = useRef(
    useVisualPreferencesStore.getState().abstractCreatureMode
  );
  const [anchor, setAnchor] = useState<{ id: string; x: number; y: number } | null>(null);
  const [stageMetrics, setStageMetrics] = useState({
    w: 0,
    h: 0,
    offsetX: 0,
    offsetY: 0,
  });

  /* store → ref（subscribe 全量写 ref；React 不因 2Hz 快照重渲染） */
  useEffect(() => {
    dataRef.current = pick();
    noiseRef.current = buildNoiseTiles();
    const unsub = useJamStore.subscribe(() => {
      dataRef.current = pick();
    });
    const unsubColors = useColorStore.subscribe(() => {
      dataRef.current = pick();
    });
    const unsubVisual = useVisualPreferencesStore.subscribe((state) => {
      abstractCreatureModeRef.current = state.abstractCreatureMode;
      dataRef.current = pick();
    });
    return () => {
      unsub();
      unsubColors();
      unsubVisual();
    };
  }, []);

  /* 选中变化 → 计算卡片锚点（唯一会重渲染本组件的舞台状态） */
  useEffect(() => {
    return useJamStore.subscribe((state, previousState) => {
      if (state.selectedCreatureId === previousState.selectedCreatureId) return;
      const selectedId = state.selectedCreatureId;
      if (!selectedId) {
        setAnchor(null);
        return;
      }
      const v = bugsRef.current.get(selectedId);
      setAnchor(
        v
          ? { id: selectedId, x: v.x, y: v.y - SPRITE_SIZE * v.scale }
          : null
      );
    });
  }, []);

  /* Esc 关闭虫卡 */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") useJamStore.getState().selectCreature(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ---------- 主循环 ---------- */
  useEffect(() => {
    const canvas = canvasRef.current!;
    const wrap = wrapRef.current!;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;
    let raf = 0;
    let last = performance.now();
    let frameCount = 0;

    const visibleStageWidth = (fullWidth: number) => {
      const dock = document.getElementById("dock");
      if (!dock) return fullWidth;
      const collapsed = dock.dataset.collapsed === "true";
      return Math.max(360, fullWidth - (collapsed ? 48 : 420));
    };

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      const w = Math.max(1, Math.floor(r.width));
      const h = Math.max(1, Math.floor(r.height));
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.imageSmoothingEnabled = false;
      const visibleW = visibleStageWidth(w);
      visibleWidthRef.current = visibleW;
      const visual = dataRef.current;
      backdropKeyRef.current = [
        w,
        h,
        visibleW,
        visual.stageBackdrop,
        visual.backdropGridDensity,
        visual.backdropBrightness,
      ].join(":");
      bgRef.current = buildBackdrop(
        w,
        h,
        visibleW,
        visual.stageBackdrop,
        visual.backdropGridDensity,
        visual.backdropBrightness
      );
      setStageMetrics({
        w: visibleW,
        h,
        offsetX: r.left,
        offsetY: r.top,
      });
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const dock = document.getElementById("dock");
    const dockObserver = new MutationObserver(resize);
    if (dock) {
      dockObserver.observe(dock, {
        attributes: true,
        attributeFilter: ["data-collapsed"],
      });
      dock.addEventListener("transitionend", resize);
    }

    /* 锚点：物种站位 + 同物种横向散开 + 层级前后位移 */
    const anchorFor = (c: CreatureView, idx: number, count: number) => {
      const a = ANCHOR[c.species];
      const spread = (idx - (count - 1) / 2) * 0.12;
      const visibleW = visibleWidthRef.current || canvas.width;
      return {
        x: clampN(
          (a.x + spread) * visibleW,
          visibleW * 0.1,
          visibleW * 0.9
        ),
        y: clampN(
          (a.y + LAYER_DY[c.layer]) * canvas.height,
          canvas.height * 0.34,
          canvas.height * 0.84
        ),
      };
    };

    const entryPointFor = (
      c: CreatureView,
      target: { x: number; y: number },
      idx: number
    ) => {
      if (c.layer === "background" || c.species === "drum") {
        return {
          x: target.x + (idx % 2 === 0 ? -GRID * 2 : GRID * 2),
          y: canvas.height * 0.31,
          facing: idx % 2 === 0 ? (1 as const) : (-1 as const),
        };
      }
      if (c.species === "bass") {
        return { x: -64, y: canvas.height * 0.8, facing: 1 as const };
      }
      if (c.species === "chord") {
        return {
          x: (visibleWidthRef.current || canvas.width) + 64,
          y: canvas.height * 0.58,
          facing: -1 as const,
        };
      }
      return {
        x: clampN(
          target.x +
            (idx % 2 === 0
              ? -(visibleWidthRef.current || canvas.width) * 0.12
              : (visibleWidthRef.current || canvas.width) * 0.12),
          (visibleWidthRef.current || canvas.width) * 0.2,
          (visibleWidthRef.current || canvas.width) * 0.8
        ),
        y: canvas.height + 72,
        facing: idx % 2 === 0 ? (1 as const) : (-1 as const),
      };
    };

    const exitPointFor = (
      c: CreatureView,
      target: { x: number; y: number }
    ) => {
      if (c.layer === "background" || c.species === "drum") {
        return { x: target.x, y: canvas.height * 0.3 };
      }
      if (c.species === "bass") return { x: -72, y: canvas.height * 0.82 };
      if (c.species === "chord") {
        return {
          x: (visibleWidthRef.current || canvas.width) + 72,
          y: canvas.height * 0.58,
        };
      }
      return { x: target.x, y: canvas.height + 80 };
    };

    const nearestBug = (v: BugVis): BugVis | null => {
      let best: BugVis | null = null;
      let bd = Infinity;
      for (const o of bugsRef.current.values()) {
        if (o.id === v.id) continue;
        const d = Math.abs(o.x - v.x) + Math.abs(o.y - v.y);
        if (d < bd) {
          bd = d;
          best = o;
        }
      }
      return best;
    };

    const pushLine = (l: Omit<RelLine, "id">) => {
      linesRef.current.push({ ...l, id: ++lineIdRef.current });
      if (linesRef.current.length > MAX_LINES) {
        linesRef.current = linesRef.current.slice(-MAX_LINES);
      }
    };

    /* 气泡 label → 视觉行为（只读解释，绝不回写音乐状态） */
    const classifyBubble = (b: Bubble, now: number) => {
      const src = bugsRef.current.get(b.creatureId);
      if (!src) return;
      const others = dataRef.current.creatures.filter((c) => c.id !== b.creatureId);
      const target = others.find((c) =>
        b.label.toLowerCase().includes(c.name.toLowerCase())
      );
      if (/打断|反驳/.test(b.label)) {
        src.flashUntil = now + 120; // 前冲 1 格 + 闪白 1 帧
        src.approachId = target?.id ?? null;
        src.approachUntil = now + 200;
        pushLine({
          kind: "interrupt",
          fromId: b.creatureId,
          toId: target?.id ?? null,
          start: now,
          color: SIGNAL_CHAOS,
        });
      } else if (/回应|模仿|改写|接过/.test(b.label)) {
        src.approachId = target?.id ?? null; // 短暂靠近（两格跳步）
        src.approachUntil = now + 700;
        if (target) {
          pushLine({
            kind: "respond",
            fromId: b.creatureId,
            toId: target.id,
            start: now,
            color: dataRef.current.colors[b.creatureId] ?? SPECIES_HEX[src.species],
          });
        }
      } else if (/推动/.test(b.label)) {
        src.rippleStart = now; // 脚下扩散像素波纹
      } else if (/抵抗/.test(b.label)) {
        src.resistUntil = now + 1200; // 逆环境流向
      }
    };

    /* ---------- 更新（视觉层状态机） ---------- */
    const update = (now: number, dt: number) => {
      const d = dataRef.current;
      const bugs = bugsRef.current;
      const w = visibleWidthRef.current || canvas.width;

      // 同物种计数（锚点散开）
      const count: Partial<Record<Species, number>> = {};
      for (const c of d.creatures) count[c.species] = (count[c.species] ?? 0) + 1;

      // 新增 / 移除同步
      const alive = new Set<string>();
      const idxMap: Partial<Record<Species, number>> = {};
      for (const c of d.creatures) {
        alive.add(c.id);
        const idx = idxMap[c.species] ?? 0;
        idxMap[c.species] = idx + 1;
        let v = bugs.get(c.id);
        if (!v) {
          const a = anchorFor(c, idx, count[c.species] ?? 1);
          const entry = entryPointFor(c, a, idx);
          v = {
            id: c.id,
            species: c.species,
            seed: c.spriteSeed,
            x: entry.x,
            y: entry.y,
            wx: 0,
            wy: 0,
            facing: entry.facing,
            hop: null,
            nextWanderAt: now + 900 + Math.random() * 1600,
            scale: layerScale(c.layer, w),
            alpha: 0,
            flashUntil: 0,
            rippleStart: 0,
            approachUntil: 0,
            approachId: null,
            resistUntil: 0,
            glowUntil: 0,
            glowColor: "",
            exiting: false,
          };
          bugs.set(c.id, v);
        }
        v.exiting = c.state === "exiting";
        v.species = c.species;
        v.seed = c.spriteSeed;
      }
      for (const id of [...bugs.keys()]) if (!alive.has(id)) bugs.delete(id);

      // 新气泡 → 行为事件
      for (const b of d.bubbles) {
        if (seenBubblesRef.current.has(b.id)) continue;
        seenBubblesRef.current.add(b.id);
        classifyBubble(b, now);
      }
      if (seenBubblesRef.current.size > 64) {
        seenBubblesRef.current = new Set(d.bubbles.map((b) => b.id));
      }

      /* 新提醒（JamNotice，环形缓冲 ≤12，新在末尾）→ 虫头顶像素气泡。
         快照 4Hz 节流：按 id 去重，只在首见时生成一条气泡；
         id 上限回退（seed 重组/引擎重置）时清空去重表。 */
      let batchMax = lastMaxNoticeIdRef.current;
      for (const n of d.notices) batchMax = Math.max(batchMax, n.id);
      if (d.notices.length > 0 && batchMax < lastMaxNoticeIdRef.current) {
        seenNoticesRef.current.clear();
      }
      lastMaxNoticeIdRef.current = batchMax;
      for (const n of d.notices) {
        if (seenNoticesRef.current.has(n.id)) continue;
        seenNoticesRef.current.add(n.id);
        if (!n.creatureId || !bugs.has(n.creatureId)) continue;
        noticeBubblesRef.current.push({
          id: `nt-${n.id}`,
          creatureId: n.creatureId,
          label: n.text,
          createdAt: now,
        });
        // motif-transfer：高亮目标虫（脚下色环）+ 动机传播线
        if (n.kind === "motif-transfer" && n.targetCreatureId) {
          const dst = bugs.get(n.targetCreatureId);
          const srcC = d.creatures.find((c) => c.id === n.creatureId);
          if (dst) {
            dst.glowUntil = now + 900;
            dst.glowColor = srcC
              ? (d.colors[srcC.id] ?? SPECIES_HEX[srcC.species])
              : CREAM;
            pushLine({
              kind: "respond",
              fromId: n.creatureId,
              toId: n.targetCreatureId,
              start: now,
              color: dst.glowColor,
            });
          }
        }
      }
      if (seenNoticesRef.current.size > 128) {
        seenNoticesRef.current = new Set(d.notices.map((n) => n.id));
      }
      // 过期清理（TTL 与现有气泡一致）
      noticeBubblesRef.current = noticeBubblesRef.current.filter(
        (b) => now - b.createdAt < BUBBLE_TTL
      );
      // 过期关系线
      linesRef.current = linesRef.current.filter(
        (l) => now - l.start < (l.kind === "interrupt" ? ZIGZAG_TTL : LINE_TTL)
      );

      // 逐虫更新
      const idxMap2: Partial<Record<Species, number>> = {};
      for (const c of d.creatures) {
        const v = bugs.get(c.id);
        if (!v) continue;
        const idx = idxMap2[c.species] ?? 0;
        idxMap2[c.species] = idx + 1;
        const a = anchorFor(c, idx, count[c.species] ?? 1);

        let tx = a.x + v.wx;
        let ty = a.y + v.wy;
        if (c.state === "entering") {
          tx = a.x;
          ty = a.y;
        }
        if (v.exiting) {
          // 离场沿各自入口路线返回，保持不同虫种的舞台身份。
          const exit = exitPointFor(c, a);
          tx = exit.x;
          ty = exit.y;
        } else if (v.approachId && now < v.approachUntil) {
          const t = bugs.get(v.approachId);
          if (t) {
            const dx = t.x - v.x;
            tx = v.x + Math.sign(dx) * GRID * 2;
            ty = v.y;
            v.facing = dx >= 0 ? 1 : -1;
          }
        } else if (now < v.resistUntil) {
          tx = v.x - GRID * 2; // 环境流向 +x，抵抗者逆流
          ty = v.y;
          v.facing = -1;
        }

        // listening：面向最近的同伴（§13.3）
        if (c.state === "listening") {
          const nb = nearestBug(v);
          if (nb) v.facing = nb.x >= v.x ? 1 : -1;
        }

        // 漫游（小幅；高抵抗力个体偏向逆流）
        if (!v.exiting && now > v.nextWanderAt && !v.hop) {
          v.nextWanderAt = now + 1600 + Math.random() * 2800;
          const steps = [-GRID * 2, -GRID, 0, GRID, GRID * 2];
          let dx = steps[Math.floor(Math.random() * steps.length)];
          if (c.environmentResistance >= RESIST_THRESHOLD) dx -= GRID; // 抵抗偏向
          v.wx = clampN(v.wx + dx, -48, 48);
          v.wy = clampN(v.wy + [-GRID, 0, GRID][Math.floor(Math.random() * 3)], -24, 24);
        }

        // 逐格跳步（8-bit 步行感，非平滑插值）
        if (!v.hop) {
          const dx = tx - v.x;
          const dy = ty - v.y;
          if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
            const sx = Math.abs(dx) > 3 ? Math.sign(dx) * Math.min(GRID, Math.abs(dx)) : 0;
            const sy = Math.abs(dy) > 3 ? Math.sign(dy) * Math.min(GRID, Math.abs(dy)) : 0;
            v.hop = { fx: v.x, fy: v.y, tx: v.x + sx, ty: v.y + sy, start: now };
            if (sx !== 0 && c.state !== "listening" && !(v.approachId && now < v.approachUntil)) {
              v.facing = sx > 0 ? 1 : -1;
            }
          }
        } else {
          const t = (now - v.hop.start) / HOP_MS;
          if (t >= 1) {
            v.x = v.hop.tx;
            v.y = v.hop.ty;
            v.hop = null;
          } else {
            // 位置取整到像素网格；小跳步带 3px 弧线
            v.x = Math.round(v.hop.fx + (v.hop.tx - v.hop.fx) * t);
            v.y = Math.round(
              v.hop.fy + (v.hop.ty - v.hop.fy) * t - Math.sin(t * Math.PI) * 3
            );
          }
        }

        // 层级过渡（聚光灯隐喻：前景大/全饱和，背景小/退暗）
        const ts = layerScale(
          c.layer,
          visibleWidthRef.current || canvas.width
        );
        const ta = v.exiting ? 0 : LAYER_ALPHA[c.layer];
        v.scale += (ts - v.scale) * Math.min(1, dt * 5);
        v.alpha += (ta - v.alpha) * Math.min(1, dt * 4);
      }
    };

    /* ---------- 绘制 ---------- */
    const draw = (now: number) => {
      const d = dataRef.current;
      const w = canvas.width;
      const h = canvas.height;
      const bugs = bugsRef.current;
      // 拍相位：2Hz 快照 + 本地插值（纯视觉，不参与调度）
      const beatFloat = d.playing
        ? d.beat + ((now - d.snapAt) / 60000) * d.bpm
        : d.beat;
      const beatPhase = ((beatFloat % 1) + 1) % 1;
      const frame = (Math.floor(beatFloat * 2) % 2) as 0 | 1; // 待机 2 帧循环（周期=1 拍）

      /* 1. 底色 */
      ctx.globalAlpha = 1;
      ctx.fillStyle = BG_VOID;
      ctx.fillRect(0, 0, w, h);

      /* 2. 可切换舞台底图：偏好更新时只重建一次离屏画布。 */
      const visibleW = visibleWidthRef.current || w;
      const backdropKey = [
        w,
        h,
        visibleW,
        d.stageBackdrop,
        d.backdropGridDensity,
        d.backdropBrightness,
      ].join(":");
      if (backdropKeyRef.current !== backdropKey) {
        backdropKeyRef.current = backdropKey;
        bgRef.current = buildBackdrop(
          w,
          h,
          visibleW,
          d.stageBackdrop,
          d.backdropGridDensity,
          d.backdropBrightness
        );
      }
      const bg = bgRef.current;
      if (bg) ctx.drawImage(bg.base, 0, 0);

      /* 3. 风格氛围染色：地板带泛当前风格色（Rock/Punk 砖红 ↔ Bebop 哑光青，4%） */
      const fog = mixHex(SP_DRUM, SP_LEAD, d.stylePosition);
      ctx.fillStyle = `rgba(${fog},0.04)`;
      if (bg) ctx.fillRect(0, bg.gy, w, h - bg.gy);

      const byId = new Map(d.creatures.map((c) => [c.id, c]));
      const ordered = [...d.creatures].sort(
        (a, b) => LAYER_RANK[a.layer] - LAYER_RANK[b.layer] || a.id.localeCompare(b.id)
      );

      /* 4. 前景虫聚光灯（暖色 radial 光晕 + 脚下椭圆光斑，§1 视觉隐喻） */
      for (const c of ordered) {
        if (c.layer !== "foreground") continue;
        const v = bugs.get(c.id);
        if (!v) continue;
        const haloR = SPRITE_SIZE * v.scale * 1.4;
        const halo = ctx.createRadialGradient(v.x, v.y - haloR * 0.4, 0, v.x, v.y - haloR * 0.4, haloR);
        halo.addColorStop(0, "rgba(240,138,46,0.10)");
        halo.addColorStop(1, "rgba(240,138,46,0)");
        ctx.fillStyle = halo;
        ctx.fillRect(v.x - haloR, v.y - haloR * 1.4, haloR * 2, haloR * 2);
        ctx.save();
        ctx.translate(v.x, v.y + 3);
        ctx.scale(1, 0.32);
        const spot = ctx.createRadialGradient(0, 0, 0, 0, 0, SPRITE_SIZE * v.scale * 0.8);
        spot.addColorStop(0, "rgba(240,170,90,0.22)");
        spot.addColorStop(1, "rgba(240,170,90,0)");
        ctx.fillStyle = spot;
        ctx.fillRect(-SPRITE_SIZE * v.scale, -SPRITE_SIZE * v.scale, SPRITE_SIZE * v.scale * 2, SPRITE_SIZE * v.scale * 2);
        ctx.restore();
      }

      /* 5. 虫子（背景→前景；位移取整像素网格） */
      for (const c of ordered) {
        const v = bugs.get(c.id);
        if (!v || v.alpha <= 0.01) continue;
        const mode =
          now < v.flashUntil ? "flash" : c.layer === "background" ? "desat" : "normal";
        const sprite = getSpriteCanvas(
          c.species,
          v.seed,
          v.hop ? 1 : frame,
          mode,
          d.colors[c.id], // 自定义身份色：override 优先于物种色
          c.creatureDefinitionId,
          abstractCreatureModeRef.current
            ? 2
            : (c.appearanceVariant ?? 0)
        );
        const size = Math.round(SPRITE_SIZE * v.scale);
        const bobY = !v.hop && frame === 1 ? -Math.max(1, Math.round(v.scale / 3)) : 0;
        const dx = Math.round(v.x);
        const dy = Math.round(v.y) - size + bobY;

        // 推动环境：脚下扩散像素波纹（2 圈 ×200ms，风格色）
        if (v.rippleStart > 0 && now - v.rippleStart < RIPPLE_TTL) {
          const t = now - v.rippleStart;
          for (let ring = 0; ring < 2; ring++) {
            const rt = t - ring * 200;
            if (rt < 0 || rt > 200) continue;
            const r = 6 + (rt / 200) * 26;
            ctx.globalAlpha = (1 - rt / 200) * 0.7 * v.alpha;
            ctx.strokeStyle = `rgb(${fog})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(dx, Math.round(v.y) + 2, r, r * 0.35, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // 抵抗环境：4 像素粒子逆向飘散
        if (now < v.resistUntil || c.environmentResistance >= RESIST_THRESHOLD) {
          const strength = now < v.resistUntil ? 0.9 : 0.35;
          ctx.fillStyle = d.colors[c.id] ?? SPECIES_HEX[c.species];
          for (let i = 0; i < 4; i++) {
            const px = dx + ((now / 90 + i * 9) % 28) - 40; // 逆向（-x）飘散
            const py = Math.round(v.y) - size * 0.5 + i * 4 - 6;
            ctx.globalAlpha = strength * v.alpha * (1 - (((now / 90 + i * 9) % 28) / 28));
            ctx.fillRect(Math.round(px), Math.round(py), 2, 2);
          }
        }

        ctx.globalAlpha = v.alpha;
        ctx.save();
        // v.x 是舞台锚点（虫子底部中心）；绘制与 hit-test 都以它为中心，
        // 避免 sprite 从锚点向右偏移半个身位。
        ctx.translate(dx - Math.round(size / 2), dy);
        if (v.facing < 0) {
          ctx.translate(size, 0);
          ctx.scale(-1, 1); // 面向目标 / 行进方向（水平翻转）
        }
        ctx.drawImage(sprite, 0, 0, size, size);
        ctx.restore();
        ctx.globalAlpha = 1;

        // 提醒高亮：motif-transfer 目标虫脚下色环（900ms 渐隐）
        if (now < v.glowUntil && v.glowColor) {
          ctx.globalAlpha = ((v.glowUntil - now) / 900) * v.alpha;
          ctx.strokeStyle = v.glowColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(
            dx,
            Math.round(v.y) + 2,
            Math.round(size * 0.62),
            Math.round(size * 0.22),
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      /* 5.5 前景遮挡：舞台唇边与返听箱压住前景虫脚，强化穿插关系。 */
      if (bg) ctx.drawImage(bg.front, 0, 0);

      /* 6. 关系层 */
      // 监听线：1px 虚线（cream 25%），听者 → 最近同伴，dash 缓慢流动
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.lineDashOffset = -((now / 60) % 8);
      ctx.strokeStyle = "rgba(239,227,206,0.25)";
      for (const c of d.creatures) {
        if (c.state !== "listening") continue;
        const v = bugs.get(c.id);
        if (!v) continue;
        let best: BugVis | null = null;
        let bd = Infinity;
        for (const o of bugs.values()) {
          if (o.id === v.id) continue;
          const dd = Math.abs(o.x - v.x) + Math.abs(o.y - v.y);
          if (dd < bd) {
            bd = dd;
            best = o;
          }
        }
        if (!best) continue;
        ctx.globalAlpha = Math.min(v.alpha, 0.8);
        ctx.beginPath();
        ctx.moveTo(Math.round(v.x), Math.round(v.y - SPRITE_SIZE * v.scale * 0.5));
        ctx.lineTo(Math.round(best.x), Math.round(best.y - SPRITE_SIZE * best.scale * 0.5));
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      // 回应/打断线
      for (const l of linesRef.current) {
        const src = bugs.get(l.fromId);
        const dst = l.toId ? bugs.get(l.toId) : null;
        if (!src || !dst) continue;
        const t = now - l.start;
        const x1 = Math.round(src.x);
        const y1 = Math.round(src.y - SPRITE_SIZE * src.scale * 0.5);
        const x2 = Math.round(dst.x);
        const y2 = Math.round(dst.y - SPRITE_SIZE * dst.scale * 0.5);
        if (l.kind === "respond") {
          // 物种色 2px 实线 + 末端 3×3 像素箭头 + 爬行亮点（动机传播）
          const fade = 1 - t / LINE_TTL;
          ctx.globalAlpha = fade * 0.85;
          ctx.strokeStyle = l.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          const p = Math.min(1, t / (LINE_TTL * 0.6));
          ctx.fillStyle = CREAM;
          ctx.fillRect(Math.round(x1 + (x2 - x1) * p) - 1, Math.round(y1 + (y2 - y1) * p) - 1, 2, 2);
          ctx.fillStyle = l.color;
          ctx.fillRect(x2 - 1, y2 - 1, 3, 3);
          ctx.fillRect(x2 - Math.sign(x2 - x1) * 4 - 1, y2 - 4, 3, 3);
          ctx.fillRect(x2 - Math.sign(x2 - x1) * 4 - 1, y2 + 2, 3, 3);
        } else {
          // 打断/反驳：红色锯齿折线闪现 300ms
          const fade = 1 - t / ZIGZAG_TTL;
          ctx.globalAlpha = fade;
          ctx.strokeStyle = l.color;
          ctx.lineWidth = 2;
          const segs = 6;
          const nx = -(y2 - y1);
          const ny = x2 - x1;
          const len = Math.hypot(nx, ny) || 1;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          for (let i = 1; i < segs; i++) {
            const p = i / segs;
            const off = (i % 2 === 0 ? -1 : 1) * 5;
            ctx.lineTo(
              Math.round(x1 + (x2 - x1) * p + (nx / len) * off),
              Math.round(y1 + (y2 - y1) * p + (ny / len) * off)
            );
          }
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      /* 悬停：物种色 1px 虚线圈（§7） */
      if (hoverRef.current) {
        const v = bugs.get(hoverRef.current);
        const c = byId.get(hoverRef.current);
        if (v && c) {
          ctx.strokeStyle = d.colors[c.id] ?? SPECIES_HEX[c.species];
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.ellipse(
            Math.round(v.x),
            Math.round(v.y) + 2,
            SPRITE_SIZE * v.scale * 0.55,
            SPRITE_SIZE * v.scale * 0.2,
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      /* 7. 气泡层（§3.4：2px cream 像素边框 + 92% 面板底 + 双语 10px 分段文字 + 三角指向）
         互动气泡 + 提醒气泡（JamNotice）合并，按时间排序，全场 ≤4 个 */
      const visible = [...d.bubbles, ...noticeBubblesRef.current]
        .filter((b) => now - b.createdAt < BUBBLE_TTL && bugs.has(b.creatureId))
        .sort((a, b) => a.createdAt - b.createdAt)
        .slice(-MAX_BUBBLES);
      ctx.textBaseline = "middle";
      for (const b of visible) {
        const v = bugs.get(b.creatureId)!;
        const t = now - b.createdAt;
        let alpha = 1;
        if (t < 100) alpha = t / 100; // 弹出
        if (t > BUBBLE_TTL - 400) alpha = (BUBBLE_TTL - t) / 400; // 渐隐
        const rise = t > BUBBLE_TTL - 400 ? -4 * ((t - (BUBBLE_TTL - 400)) / 400) : 0; // 上浮 4px
        const textW = measureBilingual(ctx, b.label);
        const boxW = textW + 14;
        const boxH = 20;
        const bx = clampN(Math.round(v.x - boxW / 2), 4, Math.max(4, w - boxW - 4));
        const by = Math.round(v.y - SPRITE_SIZE * v.scale - boxH - 10 + rise);
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = "rgb(31,24,17)";
        ctx.fillRect(bx, by, boxW, boxH);
        ctx.globalAlpha = alpha;
        const bubbleEdge = d.colors[b.creatureId] ?? CREAM; // 气泡边框=虫子身份色
        ctx.strokeStyle = bubbleEdge;
        ctx.lineWidth = 2;
        ctx.strokeRect(bx + 1, by + 1, boxW - 2, boxH - 2);
        // 底部小三角指向虫子
        const triX = clampN(Math.round(v.x), bx + 5, bx + boxW - 5);
        ctx.fillStyle = bubbleEdge;
        ctx.beginPath();
        ctx.moveTo(triX - 4, by + boxH);
        ctx.lineTo(triX + 4, by + boxH);
        ctx.lineTo(triX, by + boxH + 5);
        ctx.closePath();
        ctx.fill();
        drawBilingual(ctx, b.label, bx + 7, by + boxH / 2);
      }
      ctx.globalAlpha = 1;

      /* 8. 心跳立柱（§3.5：底部中央 4px 像素立柱，强度驱动亮度） */
      {
        const cells = 10;
        const cellH = 5;
        const baseY = h - 6;
        const cx = Math.round(w / 2);
        let baseAlpha = 0.08 + d.heartbeatStrength * 0.5;
        const allLit =
          d.heartbeatMode === "audible-on-instability" && d.stability < 0.35;
        if (d.heartbeatMode === "internal-only") baseAlpha *= 0.4;
        const litCells = allLit ? cells : Math.round(d.heartbeatStrength * cells);
        const flashCell = beatPhase < 0.18 ? litCells - 1 : -1; // 顶部亮格随节拍跳动
        for (let i = 0; i < cells; i++) {
          const lit = i < litCells;
          const isFlash = i === flashCell;
          ctx.globalAlpha = !lit ? baseAlpha * 0.35 : isFlash ? 1 : baseAlpha;
          ctx.fillStyle = CREAM;
          ctx.fillRect(cx - 2, baseY - (i + 1) * cellH, 4, 4);
        }
        ctx.globalAlpha = 1;
      }

      /* 失控边缘：stability<0.35 四边泛红脉冲（≤0.12，与 BPM 同步呼吸） */
      if (d.stability < 0.35) {
        const a = 0.08 + 0.04 * (0.5 + 0.5 * Math.sin(beatPhase * Math.PI * 2));
        const depth = 56;
        const edges: [number, number, number, number, number, number, number, number][] = [
          [0, 0, w, depth, 0, 0, 0, depth], // top
          [0, h - depth, w, depth, 0, h, 0, h - depth], // bottom
          [0, 0, depth, h, 0, 0, depth, 0], // left
          [w - depth, 0, depth, h, w, 0, w - depth, 0], // right
        ];
        for (const [rx, ry, rw, rh, gx0, gy0, gx1, gy1] of edges) {
          const g = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
          g.addColorStop(0, `rgba(232,84,46,${a.toFixed(3)})`);
          g.addColorStop(1, "rgba(232,84,46,0)");
          ctx.fillStyle = g;
          ctx.fillRect(rx, ry, rw, rh);
        }
      }

      /* 空舞台引导（EMPTY 态，§3.5；CJK 与英文同字号双语渲染） */
      if (d.creatures.length === 0) {
        const cx = Math.round(w / 2);
        const cy = Math.round(h / 2);
        ctx.fillStyle = "rgba(179,161,132,0.9)";
        const titleW = measureBilingual(ctx, "加入第一只虫子");
        drawBilingual(ctx, "加入第一只虫子", cx - titleW / 2, cy - 12);
        ctx.font = '10px "IBM Plex Mono", "Noto Sans SC", monospace';
        ctx.fillStyle = "rgba(110,95,74,0.9)";
        const sub = "或从预设乐队开始 →";
        ctx.fillText(sub, cx - ctx.measureText(sub).width / 2, cy + 10);
        // 像素箭头指向 Dock（1s 周期逐格跳动）
        const hop = (Math.floor(now / 500) % 2) * GRID;
        const ax = cx + 120 + hop;
        ctx.fillStyle = "rgba(240,138,46,0.8)";
        ctx.fillRect(ax - 20, cy - 14, 16, 4);
        ctx.fillRect(ax - 6, cy - 18, 4, 12);
        ctx.fillRect(ax - 2, cy - 16, 4, 8);
        ctx.fillRect(ax + 2, cy - 14, 4, 4);
        ctx.textAlign = "left";
      }

      /* 9. 暖色噪点（每帧轮换 tile，~2% 透明度） */
      const tiles = noiseRef.current;
      if (tiles.length > 0) {
        const tile = tiles[Math.floor(frameCountNow / 4) % tiles.length];
        const pat = ctx.createPattern(tile, "repeat");
        if (pat) {
          ctx.fillStyle = pat;
          ctx.fillRect(0, 0, w, h);
        }
      }

      /* 10. 扫描线（极淡，仅舞台） */
      ctx.fillStyle = "rgba(0,0,0,0.05)";
      for (let y = 1; y < h; y += 3) ctx.fillRect(0, y, w, 1);

      /* 选中虫卡片锚点跟随（节流 250ms，位移 >20px 才更新） */
      if (selectedIdRef.current && now - anchorSyncRef.current > 250) {
        anchorSyncRef.current = now;
        const v = bugs.get(selectedIdRef.current);
        if (v) {
          setAnchor((prev) => {
            if (!prev || prev.id !== selectedIdRef.current) return prev;
            const nx = v.x;
            const ny = v.y - SPRITE_SIZE * v.scale;
            if (Math.abs(nx - prev.x) > 20 || Math.abs(ny - prev.y) > 20) {
              return { id: prev.id, x: nx, y: ny };
            }
            return prev;
          });
        }
      }
    };

    let frameCountNow = 0;
    const selectedIdRef = { current: null as string | null };
    // 手动同步 selectedId（不订阅 React）
    const unsubSel = useJamStore.subscribe((s) => {
      selectedIdRef.current = s.selectedCreatureId;
    });

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      frameCountNow = frameCount;
      frameCount++;
      update(now, dt);
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      dockObserver.disconnect();
      if (dock) dock.removeEventListener("transitionend", resize);
      unsubSel();
    };
     
  }, []);

  /* ---------- 指针交互 ---------- */
  const bugAt = (mx: number, my: number): string | null => {
    const d = dataRef.current;
    const ordered = [...d.creatures].sort(
      (a, b) => LAYER_RANK[b.layer] - LAYER_RANK[a.layer] // 前景优先
    );
    for (const c of ordered) {
      const v = bugsRef.current.get(c.id);
      if (!v) continue;
      const size = SPRITE_SIZE * v.scale;
      if (Math.abs(mx - v.x) <= size / 2 && my >= v.y - size && my <= v.y + 6) {
        return c.id;
      }
    }
    return null;
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const id = bugAt(e.clientX - rect.left, e.clientY - rect.top);
    hoverRef.current = id;
    e.currentTarget.style.cursor = id ? "pointer" : "";
  };

  const onClick = (e: ReactMouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const id = bugAt(e.clientX - rect.left, e.clientY - rect.top);
    useJamStore.getState().selectCreature(id); // 点空白 = 关闭虫卡
  };

  return (
    <div ref={wrapRef} className="absolute inset-0 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="pixelated block"
        style={{ imageRendering: "pixelated" }}
        onPointerMove={onPointerMove}
        onPointerLeave={() => {
          hoverRef.current = null;
        }}
        onClick={onClick}
      />
      {/* portal 到 body：Dock（z-30 覆盖层）会遮住舞台右侧区域，
          虫卡必须高于 Dock（z-50）才能点在舞台右侧/在场列表时可见。
          portal 不参与 AnimatePresence（framer 无法追踪 portal 子节点） */}
      {anchor &&
        stageMetrics.w > 0 &&
        createPortal(
          <AnimatePresence>
            <CreatureCard
              key={anchor.id}
              creatureId={anchor.id}
              anchor={{ x: anchor.x, y: anchor.y }}
              bounds={{ w: stageMetrics.w, h: stageMetrics.h }}
              offset={{ x: stageMetrics.offsetX, y: stageMetrics.offsetY }}
              onClose={() => useJamStore.getState().selectCreature(null)}
            />
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}

export default StageCanvas;
