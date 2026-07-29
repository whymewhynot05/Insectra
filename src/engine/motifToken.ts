/* ============================================================
   motifToken.ts — Motif Token 与跨虫子传播（§15）+ 互动冷却（§16）
   + 单维度乐句变奏（§17 每轮只改变一个维度）。

   虫子不复制完整音符，而是翻译特征：
   - Rhythm Transfer：保留自己音高，采用对方节奏落点；
   - Contour Transfer：保留自己节奏，按对方音高轮廓改写；
   - Ending Transfer：把对方动机结尾移植到自己乐句尾部
     （Chord 角色典型：改写成几次 Stab）。
   所有互动先转换为 Influence，由下一 Phrase Cycle 消化（§16）。
   ============================================================ */

import type { Species } from "./types";
import type { Rng } from "./prng";
import type { RelNote } from "./phrases";
import { quantizeBeats } from "./timeline";

// ---------- §15 Motif Token ----------

export type MotifTransferKind = "rhythm" | "contour" | "ending";

export interface MotifToken {
  id: string;
  /** 节奏型载体：乐句首小节的 onset 落点（beat，相对小节头，≤8 个） */
  rhythmShape: number[];
  /** 轮廓载体：相邻音高音差符号序列（-1/0/1，≤8 个） */
  pitchContour: number[];
  /** 重音载体：onset 重音标记（0/1，≤8 个） */
  accentShape: number[];
  /** 结尾载体：最后一个完整小节的 onset 落点（Ending Transfer 用） */
  endingShape: number[];
  sourceCreatureId: string;
  generation: number;
}

const TOKEN_CAP = 8;

/** 从一只虫子的当前乐句提取 Motif Token（§15 三类载体） */
export function extractMotifToken(
  id: string,
  notes: readonly RelNote[],
  sourceCreatureId: string,
  generation: number,
  beatsPerBar: number
): MotifToken {
  const sorted = [...notes].sort((a, b) => a.offsetBeats - b.offsetBeats);
  const firstBar = sorted.filter((n) => n.offsetBeats < beatsPerBar - 1e-9);
  const lastBarStart =
    sorted.length > 0
      ? Math.floor(sorted[sorted.length - 1].offsetBeats / beatsPerBar) * beatsPerBar
      : 0;
  const lastBar = sorted.filter((n) => n.offsetBeats >= lastBarStart - 1e-9);

  const rhythmShape = firstBar.slice(0, TOKEN_CAP).map((n) => n.offsetBeats);
  const pitchContour: number[] = [];
  for (let i = 1; i < sorted.length && pitchContour.length < TOKEN_CAP; i++) {
    const d = sorted[i].pitchOffset - sorted[i - 1].pitchOffset;
    pitchContour.push(d > 0 ? 1 : d < 0 ? -1 : 0);
  }
  const accentShape = firstBar.slice(0, TOKEN_CAP).map((n) => (n.accent ? 1 : 0));
  const endingShape = lastBar
    .slice(-TOKEN_CAP)
    .map((n) => quantizeBeats(n.offsetBeats - lastBarStart));

  return {
    id,
    rhythmShape,
    pitchContour,
    accentShape,
    endingShape,
    sourceCreatureId,
    generation,
  };
}

function dedup(notes: RelNote[]): RelNote[] {
  const seen = new Set<string>();
  const out: RelNote[] = [];
  for (const n of notes.sort((a, b) => a.offsetBeats - b.offsetBeats)) {
    const key = `${n.offsetBeats.toFixed(4)}|${n.pitchOffset}|${n.piece ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(n);
  }
  return out;
}

/**
 * 按目标角色的声部语法翻译 Motif Token（§15）。
 * 返回改写后的完整乐句；token 为空或乐句为空时原样返回。
 */
export function translateMotifToken(
  token: MotifToken,
  ownNotes: readonly RelNote[],
  targetSpecies: Species,
  kind: MotifTransferKind,
  lengthBeats: number,
  beatsPerBar: number
): RelNote[] {
  if (ownNotes.length === 0) return [...ownNotes];
  const notes = ownNotes.map((n) => ({ ...n }));

  switch (kind) {
    case "rhythm": {
      // Rhythm Transfer：保留自己的音高序列，落点换成 token 节奏型（逐小节重复）
      if (token.rhythmShape.length === 0) return notes;
      const out: RelNote[] = [];
      const bars = Math.max(1, Math.round(lengthBeats / beatsPerBar));
      for (let bar = 0; bar < bars; bar++) {
        const base = bar * beatsPerBar;
        for (let i = 0; i < token.rhythmShape.length; i++) {
          const src = notes[(bar * token.rhythmShape.length + i) % notes.length];
          out.push({
            ...src,
            offsetBeats: quantizeBeats(base + token.rhythmShape[i]),
            accent: token.accentShape[i] === 1 || (i === 0 && bar === 0),
            velocity: Math.min(
              127,
              src.velocity + (token.accentShape[i] === 1 ? 10 : 0)
            ),
          });
        }
      }
      return dedup(out);
    }
    case "contour": {
      // Contour Transfer：保留自己节奏，音高按 token 轮廓方向逐步行走
      if (token.pitchContour.length === 0) return notes;
      const sorted = [...notes].sort((a, b) => a.offsetBeats - b.offsetBeats);
      let cur = sorted[0].pitchOffset;
      for (let i = 1; i < sorted.length; i++) {
        const dir = token.pitchContour[(i - 1) % token.pitchContour.length];
        const step = dir === 0 ? 0 : dir * (1 + (i % 2)); // 1—2 级音阶步
        cur += step;
        // 收敛在合理相对音域（-7..+14），防止轮廓漂移出发音区
        if (cur > 14) cur -= 7;
        if (cur < -7) cur += 7;
        sorted[i].pitchOffset = cur;
      }
      return dedup(sorted);
    }
    case "ending": {
      // Ending Transfer：乐句最后一个小节换成 token 结尾型
      // （Chord：自然形成 2—3 次 Stab；Bass/Lead：结尾句读）
      if (token.endingShape.length === 0) return notes;
      const lastBarStart =
        Math.floor((lengthBeats - 1e-9) / beatsPerBar) * beatsPerBar;
      const kept = notes.filter((n) => n.offsetBeats < lastBarStart - 1e-9);
      const tailSrc = notes.filter((n) => n.offsetBeats >= lastBarStart - 1e-9);
      const figure = token.endingShape.slice(0, targetSpecies === "chord" ? 3 : TOKEN_CAP);
      for (let i = 0; i < figure.length; i++) {
        const src =
          tailSrc[i % Math.max(1, tailSrc.length)] ?? notes[notes.length - 1];
        kept.push({
          ...src,
          offsetBeats: quantizeBeats(lastBarStart + figure[i]),
          durationBeats:
            targetSpecies === "chord" ? 0.35 : Math.min(src.durationBeats, 0.5),
          accent: i === figure.length - 1, // 结尾重音落最后一个音
          velocity: Math.min(127, src.velocity + (i === figure.length - 1 ? 12 : 0)),
        });
      }
      return dedup(kept);
    }
  }
}

/** 角色默认翻译方式（§15：Bass 节奏 / Lead 轮廓 / Chord 结尾 Stab） */
export function defaultTransferKind(targetSpecies: Species): MotifTransferKind {
  switch (targetSpecies) {
    case "bass":
      return "rhythm";
    case "lead":
      return "contour";
    case "chord":
      return "ending";
    case "drum":
      return "rhythm";
  }
}

// ---------- §16 Interaction Cooldown ----------

export interface InteractionCooldown {
  pairKey: string;
  type: string;
  remainingBars: number;
}

/**
 * 互动冷却表（§16）：同一 pair + type 在冷却期内不再互动。
 * 每 Phrase Cycle 1 个主要互动 + 最多 1 个次要互动（配额在 index.ts）。
 */
export class CooldownTable {
  private table = new Map<string, InteractionCooldown>();

  /** 小节边界推进 */
  tick(): void {
    for (const [k, cd] of this.table) {
      cd.remainingBars--;
      if (cd.remainingBars <= 0) this.table.delete(k);
    }
  }

  canInteract(pairKey: string, type: string): boolean {
    return !this.table.has(`${pairKey}|${type}`);
  }

  register(pairKey: string, type: string, cooldownBars: number): void {
    this.table.set(`${pairKey}|${type}`, {
      pairKey,
      type,
      remainingBars: Math.max(1, Math.round(cooldownBars)),
    });
  }

  get size(): number {
    return this.table.size;
  }

  clear(): void {
    this.table.clear();
  }
}

// ---------- §17 单维度变奏（每轮迭代只改变一个维度） ----------

export type VariationKind =
  | "ending" // 改句尾
  | "accent" // 改重音
  | "contour" // 改音高轮廓
  | "density" // 增减少量事件
  | "inversion" // 改转位（镜像）
  | "rhythm-shift" // 节奏位移
  | "space"; // 改留白位置

export const VARIATION_KINDS: readonly VariationKind[] = [
  "ending",
  "accent",
  "contour",
  "density",
  "inversion",
  "rhythm-shift",
  "space",
];

/**
 * §17 单维度变奏：一次只选择一种维度修改，其余保持。
 * 确定性：所有选择走 rng 流。
 */
export function varyOneDimension(
  prev: readonly RelNote[],
  kind: VariationKind,
  rng: Rng,
  lengthBeats: number,
  beatsPerBar: number
): RelNote[] {
  const notes = prev.map((n) => ({ ...n }));
  if (notes.length === 0) return notes;
  const sorted = [...notes].sort((a, b) => a.offsetBeats - b.offsetBeats);

  switch (kind) {
    case "ending": {
      // 改句尾：重写最后 2 个音的落点/音高
      const tail = sorted.slice(-2);
      for (const n of tail) {
        n.pitchOffset += rng.pick([-2, -1, 1, 2]);
        n.offsetBeats = quantizeBeats(
          Math.min(
            lengthBeats - 1 / 12,
            Math.max(0, n.offsetBeats + rng.pick([-0.25, 0, 0.25]))
          )
        );
      }
      break;
    }
    case "accent": {
      // 改重音：重音标记循环右移一位
      const accents = sorted.map((n) => n.accent);
      for (let i = 0; i < sorted.length; i++) {
        sorted[i].accent = accents[(i + sorted.length - 1) % sorted.length];
        sorted[i].velocity = Math.max(
          40,
          Math.min(127, sorted[i].velocity + (sorted[i].accent ? 12 : -8))
        );
      }
      break;
    }
    case "contour": {
      // 改音高轮廓：中段 2—3 个音 ±1..2 级
      const edits = Math.min(3, Math.max(1, Math.floor(sorted.length / 4)));
      for (let i = 0; i < edits; i++) {
        const n = sorted[rng.int(sorted.length)];
        n.pitchOffset += rng.pick([-2, -1, 1, 2]);
      }
      break;
    }
    case "density": {
      // 增减少量事件：删 1 个弱音 或 复制 1 个音错开 0.25
      if (sorted.length > 3 && rng.chance(0.5)) {
        const weak = sorted.filter((n) => !n.accent);
        if (weak.length > 0) {
          const victim = weak[rng.int(weak.length)];
          sorted.splice(sorted.indexOf(victim), 1);
        }
      } else {
        const n = sorted[rng.int(sorted.length)];
        const t = quantizeBeats(n.offsetBeats + 0.25);
        if (t < lengthBeats) {
          sorted.push({
            ...n,
            offsetBeats: t,
            velocity: Math.max(40, n.velocity - 20),
            accent: false,
          });
        }
      }
      break;
    }
    case "inversion": {
      // 改转位：以首音为轴镜像音高
      const axis = sorted[0].pitchOffset;
      for (const n of sorted) n.pitchOffset = axis - (n.pitchOffset - axis);
      break;
    }
    case "rhythm-shift": {
      // 节奏位移：整体平移 0.25 beat（取模乐句长度）
      const step = 0.25;
      for (const n of sorted) {
        n.offsetBeats = quantizeBeats((n.offsetBeats + step) % lengthBeats);
      }
      break;
    }
    case "space": {
      // 改留白位置：挖掉中段一个 0.5—1 beat 窗口
      const winStart = quantizeBeats(rng.range(0, lengthBeats * 0.5));
      const winLen = rng.pick([0.5, 0.75, 1]);
      const kept = sorted.filter(
        (n) => n.offsetBeats < winStart || n.offsetBeats >= winStart + winLen
      );
      if (kept.length > 0) return dedup(kept);
      // 至少保留一个小节头音，避免空乐句
      const anchor = sorted.find((n) => n.offsetBeats < beatsPerBar) ?? sorted[0];
      return [{ ...anchor, offsetBeats: 0, accent: true }];
    }
  }
  return dedup(sorted);
}
