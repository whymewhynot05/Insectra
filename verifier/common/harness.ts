/* ============================================================
   verifier/common/harness.ts — 场景工具（v1/v2 共享）
   无声仿真 harness：乐队构造 / runJam / 签名 / 统计口径。
   v1 内联实现的同口径函数在这里模块化，v2 直接复用。
   ============================================================ */

import { createJamEngine } from "../../src/engine/index";
import type {
  CreaturePreset,
  JamEngineAPI,
  JamFrame,
  MusicalEvent,
  RelationshipEvent,
} from "../../src/engine/types";

export const BPB = 4;
export const STEP = 0.25;
export const SEEDS = [7, 1337, 90210];

// ---------------- 乐队 ----------------

const mk = (id: string, p: Partial<CreaturePreset>): CreaturePreset =>
  ({
    name: id.toUpperCase(),
    species: "lead",
    soundVariant: "Glass FM",
    styleLanguage: "bebop",
    timeFeel: "on-beat",
    rhythmStructure: "syncopated",
    phraseShape: "dense",
    primaryInteraction: "respond",
    secondaryInteraction: "imitate",
    environmentResistance: 0.5,
    baseInfluence: 0.5,
    spriteSeed: 1,
    ...p,
    id,
  }) as CreaturePreset;

/** S4：4 虫 rock（drum/bass/chord/lead） */
export function rockBand4(): CreaturePreset[] {
  return [
    mk("r0", {
      species: "drum", soundVariant: "Crushed Kit", styleLanguage: "rock-punk",
      timeFeel: "ahead", rhythmStructure: "repetitive", phraseShape: "dense",
      primaryInteraction: "persist", environmentResistance: 0.4, baseInfluence: 0.5,
    }),
    mk("r1", {
      species: "bass", soundVariant: "Acid Pulse", styleLanguage: "rock-punk",
      rhythmStructure: "repetitive", phraseShape: "dense",
      primaryInteraction: "follow", secondaryInteraction: "persist",
      environmentResistance: 0.3, baseInfluence: 0.6,
    }),
    mk("r2", {
      species: "chord", soundVariant: "Pixel Guitar", styleLanguage: "rock-punk",
      phraseShape: "burst", environmentResistance: 0.2, baseInfluence: 0.3,
    }),
    mk("r3", {
      species: "lead", soundVariant: "Arcade Lead", styleLanguage: "rock-punk",
      timeFeel: "ahead", environmentResistance: 0.4, baseInfluence: 0.5,
    }),
  ];
}

/** S5 / S8：8 虫混合高压 */
export function bigBand8(): CreaturePreset[] {
  return [
    mk("b0", {
      species: "drum", soundVariant: "Crushed Kit", styleLanguage: "rock-punk",
      rhythmStructure: "repetitive", phraseShape: "dense", primaryInteraction: "persist",
      environmentResistance: 0.4, baseInfluence: 0.5,
    }),
    mk("b1", {
      species: "drum", soundVariant: "Metallic Tick", timeFeel: "swing",
      rhythmStructure: "triplet", phraseShape: "burst", primaryInteraction: "interrupt",
      environmentResistance: 0.6, baseInfluence: 0.4,
    }),
    mk("b2", {
      species: "bass", soundVariant: "Acid Pulse", styleLanguage: "rock-punk",
      timeFeel: "behind", rhythmStructure: "repetitive", phraseShape: "dense",
      primaryInteraction: "follow", secondaryInteraction: "persist",
      environmentResistance: 0.3, baseInfluence: 0.6,
    }),
    mk("b3", {
      species: "bass", soundVariant: "Soft Mono", timeFeel: "swing",
      phraseShape: "long-lines", primaryInteraction: "imitate", secondaryInteraction: "follow",
      environmentResistance: 0.5, baseInfluence: 0.4,
    }),
    mk("b4", {
      species: "chord", soundVariant: "Tape Pad", timeFeel: "behind",
      rhythmStructure: "cross-bar", phraseShape: "sparse", primaryInteraction: "leave-space",
      environmentResistance: 0.2, baseInfluence: 0.3,
    }),
    mk("b5", {
      species: "chord", soundVariant: "Pixel Guitar", styleLanguage: "rock-punk",
      phraseShape: "burst", secondaryInteraction: "imitate",
      environmentResistance: 0.35, baseInfluence: 0.3,
    }),
    mk("b6", {
      species: "lead", timeFeel: "ahead", rhythmStructure: "irregular-group",
      phraseShape: "short-fragments", primaryInteraction: "interrupt", secondaryInteraction: "imitate",
      environmentResistance: 0.7, baseInfluence: 0.6,
    }),
    mk("b7", {
      species: "lead", soundVariant: "Thin Laser", timeFeel: "free-drift",
      rhythmStructure: "polyrhythmic", phraseShape: "long-lines",
      primaryInteraction: "contradict", environmentResistance: 0.8, baseInfluence: 0.5,
    }),
  ];
}

/** S6：和声铺底（drum/bass + 双 chord + lead） */
export function chordBand5(): CreaturePreset[] {
  return [
    mk("c0", {
      species: "drum", soundVariant: "Dusty Break", styleLanguage: "rock-punk",
      phraseShape: "burst", primaryInteraction: "persist", environmentResistance: 0.4,
    }),
    mk("c1", {
      species: "bass", soundVariant: "Square Crawl", styleLanguage: "rock-punk",
      timeFeel: "behind", rhythmStructure: "repetitive", primaryInteraction: "follow",
      environmentResistance: 0.3, baseInfluence: 0.5,
    }),
    mk("c2", {
      species: "chord", soundVariant: "Tape Pad", timeFeel: "behind",
      rhythmStructure: "triplet", phraseShape: "gradual", primaryInteraction: "leave-space",
      secondaryInteraction: "follow", environmentResistance: 0.2, baseInfluence: 0.3,
    }),
    mk("c3", {
      species: "chord", soundVariant: "Pixel Guitar", styleLanguage: "rock-punk",
      phraseShape: "burst", secondaryInteraction: "imitate",
      environmentResistance: 0.35, baseInfluence: 0.3,
    }),
    mk("c4", {
      species: "lead", soundVariant: "Arcade Lead", styleLanguage: "rock-punk",
      timeFeel: "ahead", phraseShape: "short-fragments", primaryInteraction: "respond",
      environmentResistance: 0.5, baseInfluence: 0.5,
    }),
  ];
}

// ---------------- 仿真 harness ----------------

export interface JamResult {
  events: MusicalEvent[];
  rels: RelationshipEvent[];
  frames: JamFrame[];
  eng: JamEngineAPI;
  /** 每小节起始记录的段落类型（getEngineStats 口径） */
  sectionAtBar: string[];
  /** 每小节起始记录的主导虫 id */
  leadAtBar: (string | undefined)[];
}

export interface RunOpts {
  bpm?: number;
  bars?: number;
  env?: Parameters<JamEngineAPI["setEnvironment"]>[0];
  onBeat?: (eng: JamEngineAPI, beat: number) => void;
}

export function runJam(seed: number, band: CreaturePreset[], opts: RunOpts = {}): JamResult {
  const bpm = opts.bpm ?? 120;
  const bars = opts.bars ?? 128;
  const eng = createJamEngine({ bpm, timeSignature: [4, 4], seed });
  if (opts.env) eng.setEnvironment(opts.env);
  for (const c of band) eng.addCreature(c);
  const events: MusicalEvent[] = [];
  const rels: RelationshipEvent[] = [];
  const frames: JamFrame[] = [];
  const sectionAtBar: string[] = [];
  const leadAtBar: (string | undefined)[] = [];
  const totalSteps = Math.round((bars * BPB) / STEP);
  for (let s = 0; s < totalSteps; s++) {
    const beat = s * STEP;
    opts.onBeat?.(eng, beat);
    const f = eng.advance(beat);
    if (s % Math.round(BPB / STEP) === 0) {
      const st = eng.getEngineStats?.();
      sectionAtBar.push(st?.section.type ?? "?");
      leadAtBar.push(st?.leadCreatureId);
    }
    events.push(...f.musicalEvents);
    rels.push(...f.relationshipEvents);
    frames.push(f);
  }
  return { events, rels, frames, eng, sectionAtBar, leadAtBar };
}

export function signature(r: JamResult): string {
  return (
    JSON.stringify(r.events) +
    "|" +
    JSON.stringify(
      r.rels.map((x) => [x.sourceCreatureId, x.targetCreatureId, x.type, x.startBeat, x.label])
    )
  );
}

// ---------------- 统计口径 ----------------

/** 每小节 onset 数 */
export function barOnsets(events: MusicalEvent[], bars: number): number[] {
  const arr: number[] = new Array(bars).fill(0);
  for (const e of events) {
    const b = Math.floor(e.startBeat / BPB);
    if (b >= 0 && b < bars) arr[b]++;
  }
  return arr;
}

export function maxConsecutive(arr: number[], threshold: number): number {
  let best = 0;
  let cur = 0;
  for (const n of arr) {
    if (n >= threshold) {
      cur++;
      best = Math.max(best, cur);
    } else {
      cur = 0;
    }
  }
  return best;
}

/**
 * 快速声部：某虫 ≥notesPerBar 音/小节且持续 ≥sustain 小节。
 * 返回全曲中「同时快速声部」的最大数量。
 */
export function maxSimultaneousFastStreams(
  events: MusicalEvent[],
  bars: number,
  notesPerBar = 8,
  sustain = 4
): number {
  const ids = [...new Set(events.map((e) => e.creatureId))];
  const counts: Record<string, number[]> = {};
  for (const id of ids) counts[id] = barOnsets(events.filter((e) => e.creatureId === id), bars);
  let max = 0;
  for (let b = sustain - 1; b < bars; b++) {
    let c = 0;
    for (const id of ids) {
      let ok = true;
      for (let bb = b - (sustain - 1); bb <= b; bb++) {
        if (counts[id][bb] < notesPerBar) {
          ok = false;
          break;
        }
      }
      if (ok) c++;
    }
    max = Math.max(max, c);
  }
  return max;
}

/** Foundation 在位率：每小节 kick + snare + bass 齐全 */
export function foundationCoverage(events: MusicalEvent[], bars: number): number {
  let ok = 0;
  for (let b = 0; b < bars; b++) {
    const inBar = events.filter((e) => Math.floor(e.startBeat / BPB) === b);
    const kick = inBar.some((e) => e.role === "percussion" && e.midiNotes.includes(36));
    const snare = inBar.some((e) => e.role === "percussion" && e.midiNotes.includes(38));
    const bass = inBar.some((e) => e.role === "bass");
    if (kick && snare && bass) ok++;
  }
  return bars ? ok / bars : 0;
}

/** Fill 长度（拍）：fill 起点到小节末尾的鼓事件跨度最大值 */
export function maxFillSpanBeats(events: MusicalEvent[], fillBeats: number[]): number {
  let max = 0;
  for (const fb of fillBeats) {
    const barEnd = Math.ceil((fb + 1e-9) / BPB) * BPB;
    const ev = events.filter(
      (e) => e.role === "percussion" && e.startBeat >= fb - 1e-9 && e.startBeat < barEnd - 1e-9
    );
    if (ev.length > 1) {
      max = Math.max(
        max,
        Math.max(...ev.map((e) => e.startBeat)) - Math.min(...ev.map((e) => e.startBeat))
      );
    }
  }
  return max;
}

/** Harmony Bed 事件（chordFunction === "harmonic-bed"） */
export function bedEvents(events: MusicalEvent[]): MusicalEvent[] {
  return events.filter((e) => e.chordFunction === "harmonic-bed");
}

/** 指定段落类型中，每小节有 bed 事件覆盖的比例 */
export function bedCoverage(
  events: MusicalEvent[],
  sectionAtBar: string[],
  types: string[]
): { covered: number; total: number } {
  const bed = bedEvents(events);
  let covered = 0;
  let total = 0;
  for (let b = 0; b < sectionAtBar.length; b++) {
    if (!types.includes(sectionAtBar[b])) continue;
    total++;
    if (bed.some((e) => e.startBeat < (b + 1) * BPB && e.startBeat + e.durationBeats > b * BPB)) {
      covered++;
    }
  }
  return { covered, total };
}
