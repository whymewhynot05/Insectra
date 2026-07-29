/* ============================================================
   motifs.ts — 动机模型与变形器（§9.3）
   动机是物种无关的"相对节奏 + 相对音高"结构：
   - drum:  pitch 字段编码 GM 鼓件（36/38/42/46 等）
   - bass/lead: pitch = 相对和弦根音的半音偏移（可含半音趋近音）
   - chord: pitch = 根音偏移，发声时扩张为和弦 voicing
   所有时间量以 beat 为单位，量化到 1/12 beat（同时覆盖
   16 分网格 3/12 与三连音网格 2/12、4/12）。
   ============================================================ */

import type { Rng } from "./prng";

export const GRID = 1 / 12; // 16 分(=3/12) 与三连音(=2/12,4/12) 的公共网格

export function q(beat: number): number {
  return Math.round(beat / GRID) * GRID;
}

/** GM 鼓映射（任务约束：36/38/42/46 等） */
export const DRUM = {
  kick: 36,
  snare: 38,
  clap: 39,
  closedHat: 42,
  openHat: 46,
  lowTom: 45,
  crash: 49,
} as const;
export const DRUM_PIECES = [
  DRUM.kick,
  DRUM.snare,
  DRUM.closedHat,
  DRUM.openHat,
  DRUM.clap,
  DRUM.lowTom,
] as const;

export interface MotifNote {
  offsetBeats: number; // 相对动机起点，量化到 GRID
  durationBeats: number; // > 0，量化到 GRID
  pitch: number; // 见文件头注释
  velocity: number; // 1..127
  accent: boolean;
}

export interface Motif {
  id: string;
  ownerId: string;
  sourceMotifId?: string; // 传播来源（§10.1 标注）
  lengthBeats: number; // 动机长度（可跨小节）
  notes: MotifNote[];
  createdBeat: number;
  generation: number; // 被变形次数
}

export type TransformerName =
  | "repeat"
  | "rotate"
  | "compress"
  | "expand"
  | "accent-shift"
  | "transpose"
  | "invert"
  | "truncate"
  | "insert-space"
  | "tripletize"
  | "chromatic-approach";

export const ALL_TRANSFORMERS: readonly TransformerName[] = [
  "repeat",
  "rotate",
  "compress",
  "expand",
  "accent-shift",
  "transpose",
  "invert",
  "truncate",
  "insert-space",
  "tripletize",
  "chromatic-approach",
];

function cloneNotes(notes: MotifNote[]): MotifNote[] {
  return notes.map((n) => ({ ...n }));
}

function normalize(notes: MotifNote[], lengthBeats: number): MotifNote[] {
  return notes
    .map((n) => ({
      ...n,
      offsetBeats: q(n.offsetBeats),
      durationBeats: Math.max(GRID, q(n.durationBeats)),
    }))
    .filter((n) => n.offsetBeats >= 0 && n.offsetBeats < lengthBeats)
    .sort((a, b) => a.offsetBeats - b.offsetBeats);
}

function derive(motif: Motif, notes: MotifNote[], lengthBeats: number, id: string): Motif {
  return {
    id,
    ownerId: motif.ownerId,
    sourceMotifId: motif.sourceMotifId ?? motif.id,
    lengthBeats,
    notes: normalize(notes, lengthBeats),
    createdBeat: motif.createdBeat,
    generation: motif.generation + 1,
  };
}

/** 应用变形器，返回新 Motif（来源链保留在 sourceMotifId） */
export function transformMotif(
  motif: Motif,
  name: TransformerName,
  rng: Rng,
  id: string
): Motif {
  const L = motif.lengthBeats;
  switch (name) {
    case "repeat": {
      const m = derive(motif, cloneNotes(motif.notes), L, id);
      m.sourceMotifId = motif.sourceMotifId; // 重复不改变来源链
      return m;
    }
    case "rotate": {
      // 旋转：整体平移 offset（取模长度），保持相对关系
      const step = q(rng.pick([0.25, 0.5, 0.75, 1]));
      return derive(
        motif,
        motif.notes.map((n) => ({
          ...n,
          offsetBeats: q((n.offsetBeats + step) % L),
        })),
        L,
        id
      );
    }
    case "compress": {
      // 节奏压缩：offset/时长减半，长度减半
      const newL = Math.max(0.5, q(L / 2));
      return derive(
        motif,
        motif.notes.map((n) => ({
          ...n,
          offsetBeats: n.offsetBeats / 2,
          durationBeats: n.durationBeats / 2,
        })),
        newL,
        id
      );
    }
    case "expand": {
      // 节奏扩展：offset/时长 ×1.5，长度 ×1.5（可跨小节）
      const newL = q(L * 1.5);
      return derive(
        motif,
        motif.notes.map((n) => ({
          ...n,
          offsetBeats: n.offsetBeats * 1.5,
          durationBeats: n.durationBeats * 1.5,
        })),
        newL,
        id
      );
    }
    case "accent-shift": {
      // 重音移动：重音标记循环右移一位
      const notes = cloneNotes(motif.notes);
      const accents = notes.map((n) => n.accent);
      for (let i = 0; i < notes.length; i++) {
        notes[i].accent = accents[(i + notes.length - 1) % notes.length] ?? false;
        if (notes[i].accent) notes[i].velocity = Math.min(127, notes[i].velocity + 15);
      }
      return derive(motif, notes, L, id);
    }
    case "transpose": {
      // 音高轮廓平移 ±1..4
      const amt = rng.pick([-4, -3, -2, -1, 1, 2, 3, 4]);
      return derive(
        motif,
        motif.notes.map((n) => ({ ...n, pitch: n.pitch + amt })),
        L,
        id
      );
    }
    case "invert": {
      // 倒置：以首个音为轴镜像音高
      if (motif.notes.length === 0) return derive(motif, [], L, id);
      const axis = motif.notes[0].pitch;
      return derive(
        motif,
        motif.notes.map((n) => ({ ...n, pitch: axis - (n.pitch - axis) })),
        L,
        id
      );
    }
    case "truncate": {
      // 截断：丢弃尾部 1/3 音符
      const keep = Math.max(1, Math.floor((motif.notes.length * 2) / 3));
      const newL = Math.max(GRID * 3, q(L * 0.66));
      return derive(motif, motif.notes.slice(0, keep), newL, id);
    }
    case "insert-space": {
      // 留白插入：挖掉中段一个窗口内的音符
      const winStart = q(rng.range(0, L * 0.5));
      const winLen = q(rng.pick([0.5, 0.75, 1]));
      return derive(
        motif,
        motif.notes.filter(
          (n) => n.offsetBeats < winStart || n.offsetBeats >= winStart + winLen
        ),
        L,
        id
      );
    }
    case "tripletize": {
      // 三连音化：offset 吸附到三连音网格（1/3 beat），时长收紧
      const tq = 1 / 3;
      return derive(
        motif,
        motif.notes.map((n) => ({
          ...n,
          offsetBeats: Math.round(n.offsetBeats / tq) * tq,
          durationBeats: Math.min(n.durationBeats, tq),
        })),
        L,
        id
      );
    }
    case "chromatic-approach": {
      // 半音趋近：在每个重音音前 1/12 beat 插入低半音趋近音
      const out: MotifNote[] = [];
      for (const n of motif.notes) {
        if (n.accent && n.offsetBeats >= GRID) {
          out.push({
            offsetBeats: n.offsetBeats - GRID,
            durationBeats: GRID,
            pitch: n.pitch - 1,
            velocity: Math.max(40, n.velocity - 30),
            accent: false,
          });
        }
        out.push({ ...n });
      }
      return derive(motif, out, L, id);
    }
  }
}

/** 按风格向量选择变形器（§8：bebop 变形/三连音/半音权重高，rock 重复高） */
export function pickTransformer(
  rng: Rng,
  style: {
    repetition: number;
    tripletBias: number;
    chromaticTension: number;
    syncopation: number;
  },
  isDrum: boolean
): TransformerName {
  const w = [
    2 + style.repetition * 6, // repeat
    1.5, // rotate
    1 + style.syncopation, // compress
    1, // expand
    1.5 + style.syncopation, // accent-shift
    isDrum ? 0.5 : 1.5, // transpose
    isDrum ? 0.2 : 0.8 + style.chromaticTension, // invert
    1, // truncate
    1.2, // insert-space
    0.3 + style.tripletBias * 4, // tripletize
    isDrum ? 0.1 : 0.2 + style.chromaticTension * 4, // chromatic-approach
  ];
  return rng.weighted(ALL_TRANSFORMERS, w);
}
