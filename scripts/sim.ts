/* scripts/sim.ts — 无声长时仿真（§23.2 / §23.3）
   128 小节 × 3 seeds × 两种场景：
   A. 4 虫 mixed 预设（含离场 / 塑形操作）；B. 8 虫高复杂度。
   运行：npx tsx scripts/sim.ts */

import { createJamEngine, BAND_PRESETS } from "../src/engine/index";
import type {
  CreaturePreset,
  JamEngineAPI,
  MusicalEvent,
  Species,
} from "../src/engine/types";

const BARS = 128;
const BPB = 4;
const STEP = 0.25;
const SEEDS = [7, 1337, 90210];

const RANGES: Record<Species, { lo: number; hi: number }> = {
  drum: { lo: 36, hi: 49 },
  bass: { lo: 28, hi: 52 },
  chord: { lo: 48, hi: 72 },
  lead: { lo: 60, hi: 84 },
};

function mixedBand(): CreaturePreset[] {
  return BAND_PRESETS.mixed.creatures.map((c, i) => ({
    ...c,
    id: `m${i}`,
    spriteSeed: 100 + i,
  }));
}

function bigBand(): CreaturePreset[] {
  const mk = (
    i: number,
    p: Omit<CreaturePreset, "id" | "spriteSeed">
  ): CreaturePreset => ({ ...p, id: `b${i}`, spriteSeed: 200 + i });
  return [
    mk(0, {
      name: "DRUM-01", species: "drum", soundVariant: "Crushed Kit",
      styleLanguage: "rock-punk", timeFeel: "on-beat", rhythmStructure: "repetitive",
      phraseShape: "dense", primaryInteraction: "persist", secondaryInteraction: "respond",
      environmentResistance: 0.4, baseInfluence: 0.5,
    }),
    mk(1, {
      name: "DRUM-02", species: "drum", soundVariant: "Metallic Tick",
      styleLanguage: "bebop", timeFeel: "swing", rhythmStructure: "triplet",
      phraseShape: "burst", primaryInteraction: "respond", secondaryInteraction: "interrupt",
      environmentResistance: 0.6, baseInfluence: 0.4,
    }),
    mk(2, {
      name: "BASS-01", species: "bass", soundVariant: "Acid Pulse",
      styleLanguage: "rock-punk", timeFeel: "behind", rhythmStructure: "repetitive",
      phraseShape: "dense", primaryInteraction: "follow", secondaryInteraction: "persist",
      environmentResistance: 0.3, baseInfluence: 0.6,
    }),
    mk(3, {
      name: "BASS-02", species: "bass", soundVariant: "Soft Mono",
      styleLanguage: "bebop", timeFeel: "swing", rhythmStructure: "syncopated",
      phraseShape: "long-lines", primaryInteraction: "imitate", secondaryInteraction: "follow",
      environmentResistance: 0.5, baseInfluence: 0.4,
    }),
    mk(4, {
      name: "CHORD-01", species: "chord", soundVariant: "Tape Pad",
      styleLanguage: "bebop", timeFeel: "behind", rhythmStructure: "cross-bar",
      phraseShape: "sparse", primaryInteraction: "leave-space", secondaryInteraction: "respond",
      environmentResistance: 0.2, baseInfluence: 0.3,
    }),
    mk(5, {
      name: "CHORD-02", species: "chord", soundVariant: "Pixel Guitar",
      styleLanguage: "rock-punk", timeFeel: "on-beat", rhythmStructure: "syncopated",
      phraseShape: "burst", primaryInteraction: "respond", secondaryInteraction: "imitate",
      environmentResistance: 0.35, baseInfluence: 0.3,
    }),
    mk(6, {
      name: "LEAD-01", species: "lead", soundVariant: "Glass FM",
      styleLanguage: "bebop", timeFeel: "ahead", rhythmStructure: "irregular-group",
      phraseShape: "short-fragments", primaryInteraction: "interrupt", secondaryInteraction: "imitate",
      environmentResistance: 0.7, baseInfluence: 0.6,
    }),
    mk(7, {
      name: "LEAD-02", species: "lead", soundVariant: "Thin Laser",
      styleLanguage: "bebop", timeFeel: "free-drift", rhythmStructure: "polyrhythmic",
      phraseShape: "long-lines", primaryInteraction: "contradict", secondaryInteraction: "respond",
      environmentResistance: 0.8, baseInfluence: 0.5,
    }),
  ];
}

interface RunResult {
  events: MusicalEvent[];
  relCount: number;
  silenceRatio: number;
  stabMean: number;
  stabMin: number;
  maxFullBars: number;
  firstHalfDensity: number;
  secondHalfDensity: number;
  lateEventsAfterExit: number;
  snapshotCreatureIds: string[];
  signature: string;
}

interface RunOptions {
  env?: Parameters<JamEngineAPI["setEnvironment"]>[0];
  onBeat?: (eng: JamEngineAPI, beat: number) => void;
}

const removedMarker: { id?: string; atBeat: number } = { atBeat: 0 };

function run(seed: number, band: CreaturePreset[], opts: RunOptions): RunResult {
  const eng = createJamEngine({ bpm: 120, timeSignature: [4, 4], seed });
  if (opts.env) eng.setEnvironment(opts.env);
  for (const c of band) eng.addCreature(c);

  const events: MusicalEvent[] = [];
  let relCount = 0;
  let silentSteps = 0;
  let steps = 0;
  let stabSum = 0;
  let stabMin = 1;
  const barOnsets: number[] = new Array(BARS).fill(0);

  const totalSteps = Math.round((BARS * BPB) / STEP);
  for (let s = 0; s < totalSteps; s++) {
    const beat = s * STEP;
    opts.onBeat?.(eng, beat);
    const frame = eng.advance(beat);
    events.push(...frame.musicalEvents);
    relCount += frame.relationshipEvents.length;
    steps++;
    if (frame.musicalEvents.length === 0) silentSteps++;
    const stab = frame.environmentState.stability;
    stabSum += stab;
    if (stab < stabMin) stabMin = stab;
    const bar = Math.floor(beat / BPB);
    if (bar < BARS) barOnsets[bar] += frame.musicalEvents.length;
  }

  let maxFullBars = 0;
  let cur = 0;
  for (const n of barOnsets) {
    if (n >= 16) {
      cur++;
      maxFullBars = Math.max(maxFullBars, cur);
    } else {
      cur = 0;
    }
  }
  const half = Math.floor(BARS / 2);
  const firstHalf = barOnsets.slice(0, half).reduce((a, b) => a + b, 0) / half;
  const secondHalf = barOnsets.slice(half).reduce((a, b) => a + b, 0) / half;

  let lateEventsAfterExit = 0;
  if (removedMarker.id !== undefined) {
    const graceEnd = removedMarker.atBeat + 2 * BPB + 1;
    lateEventsAfterExit = events.filter(
      (e) => e.creatureId === removedMarker.id && e.startBeat > graceEnd
    ).length;
  }

  const signature =
    JSON.stringify(events) +
    "|" +
    JSON.stringify(
      eng
        .getRelationshipEventsInRange(0, BARS * BPB)
        .map((r) => [r.sourceCreatureId, r.targetCreatureId, r.type, r.startBeat, r.label])
    );

  return {
    events,
    relCount,
    silenceRatio: silentSteps / steps,
    stabMean: stabSum / steps,
    stabMin,
    maxFullBars,
    firstHalfDensity: firstHalf,
    secondHalfDensity: secondHalf,
    lateEventsAfterExit,
    snapshotCreatureIds: eng.getSnapshot().creatures.map((c) => c.id),
    signature,
  };
}

// ---------------- 校验 ----------------

let failures = 0;
function check(name: string, ok: boolean, detail: string): void {
  const tag = ok ? "PASS" : "FAIL";
  if (!ok) failures++;
  console.log(`  [${tag}] ${name} — ${detail}`);
}

function validateEvents(events: MusicalEvent[], label: string): void {
  const neg = events.filter((e) => e.durationBeats <= 0).length;
  check(`${label}: 无负时长`, neg === 0, `非正时长事件 ${neg} 个`);
  let outOfRange = 0;
  for (const e of events) {
    const sp: Species =
      e.role === "percussion"
        ? "drum"
        : e.role === "bass"
          ? "bass"
          : e.role === "chord"
            ? "chord"
            : "lead";
    const r = RANGES[sp];
    for (const n of e.midiNotes) {
      if (n < r.lo || n > r.hi) outOfRange++;
    }
  }
  check(`${label}: 音高在合法音域`, outOfRange === 0, `越界音符 ${outOfRange} 个`);
}

function reportAndCheck(tag: string, r: RunResult): void {
  console.log(
    `  ${tag}: events=${r.events.length} rel=${r.relCount} ` +
      `silence=${(r.silenceRatio * 100).toFixed(1)}% ` +
      `stab(mean/min)=${r.stabMean.toFixed(3)}/${r.stabMin.toFixed(3)} ` +
      `maxFullBars=${r.maxFullBars} density(1st/2nd)=${r.firstHalfDensity.toFixed(1)}/${r.secondHalfDensity.toFixed(1)}`
  );
  check(`${tag}: 留白比例 > 5%`, r.silenceRatio > 0.05, `${(r.silenceRatio * 100).toFixed(2)}%`);
  check(
    `${tag}: 无持续 16 小节满密度`,
    r.maxFullBars < 16,
    `最长连续满密度 ${r.maxFullBars} 小节`
  );
  check(`${tag}: 稳定度均值 > 0.4`, r.stabMean > 0.4, r.stabMean.toFixed(3));
  check(
    `${tag}: 密度不失控增长`,
    r.secondHalfDensity < r.firstHalfDensity * 2.5,
    `${r.firstHalfDensity.toFixed(1)} -> ${r.secondHalfDensity.toFixed(1)} onsets/bar`
  );
}

// ================= 场景 A：4 虫 mixed 预设 =================
console.log("== 场景 A：4 虫 mixed 预设（含离场 / 塑形） ==");
const scenarioASigs: string[] = [];
for (const seed of SEEDS) {
  const doRun = () => {
    removedMarker.id = undefined;
    return run(seed, mixedBand(), {
      env: { stylePosition: 0.5, environmentMode: "auto-breathe", complexity: 0.6, tension: 0.5 },
      onBeat: (eng, beat) => {
        if (beat === 20 * BPB) eng.shapeCreature("m1", "more-space");
        if (beat === 40 * BPB) eng.shapeCreature("m2", "more-respond");
        if (beat === 60 * BPB) {
          eng.removeCreature("m2"); // LEAD-01 离场
          removedMarker.id = "m2";
          removedMarker.atBeat = beat;
        }
      },
    });
  };
  const r1 = doRun();
  const r2 = doRun(); // 同 seed 第二次
  check(
    `A seed=${seed}: 同 seed 两次逐字节一致`,
    r1.signature === r2.signature,
    r1.signature === r2.signature ? "一致" : "不一致"
  );
  reportAndCheck(`A seed=${seed}`, r1);
  validateEvents(r1.events, `A seed=${seed}`);
  check(
    `A seed=${seed}: 离场虫不再产生新事件`,
    r1.lateEventsAfterExit === 0,
    `退出宽限后仍有 ${r1.lateEventsAfterExit} 个事件`
  );
  check(
    `A seed=${seed}: 离场虫从快照消失`,
    !r1.snapshotCreatureIds.includes("m2"),
    r1.snapshotCreatureIds.join(",")
  );
  scenarioASigs.push(r1.signature);
}
check(
  "A: 不同 seed 事件序列不同",
  new Set(scenarioASigs).size === scenarioASigs.length,
  `${new Set(scenarioASigs).size}/${scenarioASigs.length} 互异`
);

// ================= 场景 B：8 虫高复杂度 =================
console.log("== 场景 B：8 虫高复杂度 ==");
const scenarioBSigs: string[] = [];
for (const seed of SEEDS) {
  const doRun = () =>
    run(seed, bigBand(), {
      env: {
        stylePosition: 0.8,
        environmentMode: "user-driven",
        complexity: 0.9,
        tension: 0.75,
        assimilationPressure: 0.7,
        heartbeatMode: "audible-on-instability",
      },
    });
  const r1 = doRun();
  const r2 = doRun();
  check(
    `B seed=${seed}: 同 seed 两次逐字节一致`,
    r1.signature === r2.signature,
    r1.signature === r2.signature ? "一致" : "不一致"
  );
  reportAndCheck(`B seed=${seed}`, r1);
  validateEvents(r1.events, `B seed=${seed}`);
  scenarioBSigs.push(r1.signature);
}
check(
  "B: 不同 seed 事件序列不同",
  new Set(scenarioBSigs).size === scenarioBSigs.length,
  `${new Set(scenarioBSigs).size}/${scenarioBSigs.length} 互异`
);

// 导出查询 sanity：最近 8 小节滚动缓冲可用（§15.1）
{
  const eng = createJamEngine({ bpm: 120, timeSignature: [4, 4], seed: 42 });
  for (const c of mixedBand()) eng.addCreature(c);
  for (let s = 0; s < 32 * BPB * 4; s++) eng.advance(s * STEP);
  const last8 = eng.getEventsInRange(24 * BPB, 32 * BPB);
  const rel8 = eng.getRelationshipEventsInRange(24 * BPB, 32 * BPB);
  check("导出: 最近 8 小节事件缓冲非空", last8.length > 0, `${last8.length} 个音乐事件`);
  check("导出: 关系事件可查询", rel8.length > 0, `${rel8.length} 个关系事件`);
  const snap = eng.getSnapshot();
  check(
    "快照: bar/beatInBar 推导正确",
    snap.bar === 31 && Math.abs(snap.beatInBar - 3.75) < 1e-9,
    `bar=${snap.bar} beatInBar=${snap.beatInBar}`
  );
  check(
    "快照: CreatureView 含 state/layer",
    snap.creatures.every((c) => !!c.state && !!c.layer),
    snap.creatures.map((c) => `${c.id}:${c.state}/${c.layer}`).join(" ")
  );
}

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
