/* ============================================================
   verifier/v1/verify.ts — Pixel Jam Bugs 验收执行器（v1）
   无声仿真 128 小节 × 3 seeds × 3 场景：
     S1 = 4 虫 rock 混合；S2 = 8 虫 bebop 高压；S3 = mixer 静音+solo
   标准见 verifier/v1/criteria.md。
   运行：npx tsx verifier/v1/verify.ts
   ============================================================ */

import { createJamEngine, BAND_PRESETS } from "../../src/engine/index";
import { harmonyAt } from "../../src/engine/harmony";
import type {
  CreaturePreset,
  JamEngineAPI,
  JamFrame,
  MusicalEvent,
  RelationshipEvent,
  Species,
} from "../../src/engine/types";
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../..");
const TSC_CLI = join(ROOT, "node_modules", "typescript", "bin", "tsc");
const RUNS_DIR = join(ROOT, "verifier", "runs");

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

const GM = { kick: 36, snare: 38, clap: 39, closedHat: 42, openHat: 46 };

// ---------------- 乐队 ----------------

function mixedBand(): CreaturePreset[] {
  return BAND_PRESETS.mixed.creatures.map((c, i) => ({
    ...c,
    id: `m${i}`,
    spriteSeed: 100 + i,
  }));
}

function bigBand(): CreaturePreset[] {
  const mk = (i: number, p: Omit<CreaturePreset, "id" | "spriteSeed">): CreaturePreset => ({
    ...p,
    id: `b${i}`,
    spriteSeed: 200 + i,
  });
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

// ---------------- 仿真 harness ----------------

interface JamResult {
  events: MusicalEvent[];
  rels: RelationshipEvent[];
  frames: JamFrame[];
  eng: JamEngineAPI;
}

interface RunOpts {
  env?: Parameters<JamEngineAPI["setEnvironment"]>[0];
  onBeat?: (eng: JamEngineAPI, beat: number) => void;
}

function runJam(seed: number, band: CreaturePreset[], opts: RunOpts): JamResult {
  const eng = createJamEngine({ bpm: 120, timeSignature: [4, 4], seed });
  if (opts.env) eng.setEnvironment(opts.env);
  for (const c of band) eng.addCreature(c);
  const events: MusicalEvent[] = [];
  const rels: RelationshipEvent[] = [];
  const frames: JamFrame[] = [];
  const totalSteps = Math.round((BARS * BPB) / STEP);
  for (let s = 0; s < totalSteps; s++) {
    const beat = s * STEP;
    opts.onBeat?.(eng, beat);
    const f = eng.advance(beat);
    events.push(...f.musicalEvents);
    rels.push(...f.relationshipEvents);
    frames.push(f);
  }
  return { events, rels, frames, eng };
}

function signature(r: JamResult): string {
  return (
    JSON.stringify(r.events) +
    "|" +
    JSON.stringify(
      r.rels.map((x) => [x.sourceCreatureId, x.targetCreatureId, x.type, x.startBeat, x.label])
    )
  );
}

// ---------------- 校验记录 ----------------

interface Check {
  id: string;
  name: string;
  pass: boolean;
  value: string;
}
const checks: Check[] = [];
function check(id: string, name: string, pass: boolean, value: string): void {
  checks.push({ id, name, pass, value });
  console.log(`  [${pass ? "PASS" : "FAIL"}] ${id} ${name} — ${value}`);
}

function speciesOf(e: MusicalEvent): Species {
  return e.role === "percussion"
    ? "drum"
    : e.role === "bass"
      ? "bass"
      : e.role === "chord"
        ? "chord"
        : "lead";
}

/** 每小节 onset 数 */
function barOnsets(events: MusicalEvent[]): number[] {
  const arr: number[] = new Array(BARS).fill(0);
  for (const e of events) {
    const b = Math.floor(e.startBeat / BPB);
    if (b >= 0 && b < BARS) arr[b]++;
  }
  return arr;
}

function maxConsecutive(arr: number[], threshold: number): number {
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

// ================= 场景定义 =================

function s1(seed: number): JamResult {
  return runJam(seed, mixedBand(), {
    env: { stylePosition: 0.15, environmentMode: "fixed", complexity: 0.55, tension: 0.4 },
  });
}

function s2(seed: number): JamResult {
  return runJam(seed, bigBand(), {
    env: {
      stylePosition: 0.85,
      environmentMode: "user-driven",
      complexity: 0.9,
      tension: 0.75,
      assimilationPressure: 0.7,
      heartbeatMode: "audible-on-instability",
    },
  });
}

// ================= C1 可复现 =================

function checkDeterminism(tag: string, scenario: (seed: number) => JamResult): JamResult[] {
  const sigs: string[] = [];
  const runs: JamResult[] = [];
  for (const seed of SEEDS) {
    const r1 = scenario(seed);
    const r2 = scenario(seed);
    check(`C1/${tag}`, `seed=${seed} 同 seed 两次逐字节一致`, signature(r1) === signature(r2),
      signature(r1) === signature(r2) ? "一致" : "不一致");
    sigs.push(signature(r1));
    runs.push(r1);
  }
  check(`C1/${tag}`, "3 seeds 事件序列互异", new Set(sigs).size === 3,
    `${new Set(sigs).size}/3 互异`);
  return runs;
}

// ================= C2 多声部覆盖（S1） =================

function checkVoiceCoverage(runs: JamResult[]): void {
  const per = runs.map((r) => {
    let ok = 0;
    for (let b = 0; b < BARS; b++) {
      // "同时发声"：事件与小节有重叠即算发声（长和弦延音计入）
      const ids = new Set<string>();
      for (const e of r.events) {
        if (e.startBeat < (b + 1) * BPB && e.startBeat + e.durationBeats > b * BPB) {
          ids.add(e.creatureId);
        }
      }
      if (ids.size >= 3) ok++;
    }
    return ok / BARS;
  });
  check("C2/S1", "≥70% 小节有 ≥3 声部同时发声", per.every((p) => p >= 0.7),
    per.map((p) => (p * 100).toFixed(1) + "%").join(" / "));
}

// ================= C3 鼓组完整性 + 锚点（S1） =================

function checkDrums(runs: JamResult[]): void {
  for (const r of runs.slice(0, 1)) {
    const drumIds = [...new Set(r.events.filter((e) => e.role === "percussion").map((e) => e.creatureId))];
    for (const id of drumIds) {
      const ev = r.events.filter((e) => e.creatureId === id);
      let active = 0;
      let complete = 0;
      const anchorSets: Set<number>[] = [];
      for (let b = 0; b < BARS; b++) {
        const inBar = ev.filter((e) => Math.floor(e.startBeat / BPB) === b);
        if (inBar.length === 0) continue;
        active++;
        const hasKick = inBar.some((e) => e.midiNotes.includes(GM.kick));
        const hasBackbeat = inBar.some(
          (e) =>
            e.midiNotes.includes(GM.snare) &&
            [1, 3].includes(Math.floor(((e.startBeat % BPB) + BPB) % BPB))
        );
        const hasHat = inBar.some(
          (e) => e.midiNotes.includes(GM.closedHat) || e.midiNotes.includes(GM.openHat)
        );
        if (hasKick && hasBackbeat && hasHat) complete++;
        const anchors = new Set<number>();
        for (const e of inBar) {
          if (e.velocity >= 95) anchors.add(Math.floor(((e.startBeat % BPB) + BPB) % BPB));
        }
        anchorSets.push(anchors);
      }
      let jacSum = 0;
      let jacN = 0;
      for (let i = 1; i < anchorSets.length; i++) {
        const a = anchorSets[i - 1];
        const c = anchorSets[i];
        const inter = [...a].filter((x) => c.has(x)).length;
        const union = new Set([...a, ...c]).size;
        if (union > 0) {
          jacSum += inter / union;
          jacN++;
        }
      }
      const completeRate = active ? complete / active : 0;
      const jac = jacN ? jacSum / jacN : 1;
      check(`C3/S1/${id}`, "鼓每小节 kick+backbeat+hat 齐全率 ≥0.8", completeRate >= 0.8,
        `${(completeRate * 100).toFixed(1)}% (${complete}/${active})`);
      check(`C3/S1/${id}`, "相邻循环锚点重合率 ≥0.8", jac >= 0.8, jac.toFixed(3));
    }
  }
}

// ================= C4 Bass–Kick 锁定（S1） =================

function checkBassKickLock(runs: JamResult[]): void {
  const per = runs.map((r) => {
    const kicks = r.events.filter(
      (e) => e.role === "percussion" && e.midiNotes.includes(GM.kick) && e.velocity >= 95
    );
    const bass = r.events.filter((e) => e.role === "bass");
    let locked = 0;
    for (const k of kicks) {
      // 容差 0.2 beat：吸收 timeFeel 微时值（抢拍/拖拍 ±1/12），仍紧于一个 16 分
      if (bass.some((b) => Math.abs(b.startBeat - k.startBeat) <= 0.2 + 1e-9)) locked++;
    }
    return kicks.length ? locked / kicks.length : 0;
  });
  check("C4/S1", "Rock 环境 Bass–Kick 锚点锁定率 ≥0.5", per.every((p) => p >= 0.5),
    per.map((p) => p.toFixed(3)).join(" / "));
}

// ================= C5 调内/和弦音比例 =================

function checkTonal(runs: JamResult[], tag: string, gate: boolean): void {
  const per = runs.map((r) => {
    let legal = 0;
    let total = 0;
    for (const e of r.events) {
      if (e.role === "percussion") continue;
      const bar = Math.floor(e.startBeat / BPB);
      const frame = r.frames[Math.min(r.frames.length - 1, Math.round(bar * BPB * (1 / STEP)))];
      const env = frame.environmentState;
      const h = harmonyAt(bar, env.stylePosition, env.style.harmonicMotion);
      const legalPcs = new Set([...h.scale, ...h.chordTones]);
      for (const n of e.midiNotes) {
        total++;
        if (legalPcs.has(((n % 12) + 12) % 12)) legal++;
      }
    }
    return total ? legal / total : 1;
  });
  const pass = per.every((p) => p >= 0.9);
  check(`C5/${tag}`, "≥90% 有音高音符落在当前和弦/调内", gate ? pass : true,
    per.map((p) => (p * 100).toFixed(1) + "%").join(" / ") + (gate ? "" : "（参考值，bebop 含半音趋近）"));
}

// ================= C6 孤立单音 =================

function checkIsolated(runs: JamResult[], tag: string): void {
  const per = runs.map((r) => {
    const bc = r.events.filter((e) => e.role === "bass" || e.role === "chord");
    let isolated = 0;
    for (const e of bc) {
      if (e.midiNotes.length !== 1) continue;
      // 邻音窗口 1 beat：四分音符级连续演奏不算孤立
      const hasNeighbor = bc.some(
        (o) => o !== e && o.creatureId === e.creatureId && Math.abs(o.startBeat - e.startBeat) <= 1.0 + 1e-9
      );
      if (!hasNeighbor) isolated++;
    }
    return bc.length ? isolated / bc.length : 0;
  });
  check(`C6/${tag}`, "Bass/Chord 孤立单音事件占比 <10%", per.every((p) => p < 0.1),
    per.map((p) => (p * 100).toFixed(2) + "%").join(" / "));
}

// ================= C7 Lead 留白 =================

function checkLeadSpace(runs: JamResult[], tag: string): void {
  const all: string[] = [];
  let pass = true;
  for (const r of runs) {
    const leadIds = [...new Set(r.events.filter((e) => e.role === "lead").map((e) => e.creatureId))];
    for (const id of leadIds) {
      let silent = 0;
      for (let b = 0; b < BARS; b++) {
        if (!r.events.some((e) => e.creatureId === id && Math.floor(e.startBeat / BPB) === b)) silent++;
      }
      const ratio = silent / BARS;
      if (ratio < 0.2 || ratio > 0.7) pass = false;
      all.push(`${id}:${(ratio * 100).toFixed(0)}%`);
    }
  }
  check(`C7/${tag}`, "Lead 留白 20–70%", pass, all.join(" / "));
}

// ================= C8 overlay 占比 =================

function checkOverlay(runs: JamResult[], tag: string): void {
  const per = runs.map((r) => {
    const overlay = r.events.filter(
      (e) => e.interaction && e.interaction.type !== "continue"
    ).length;
    return r.events.length ? overlay / r.events.length : 0;
  });
  check(`C8/${tag}`, "overlay 互动改写事件占比 ≤30%", per.every((p) => p <= 0.3),
    per.map((p) => (p * 100).toFixed(1) + "%").join(" / "));
}

// ================= C9 事件合法性 + 段落边界 =================

function checkEventSanity(runs: JamResult[], tag: string): void {
  for (const [i, r] of runs.entries()) {
    const seen = new Set<string>();
    let dup = 0;
    let neg = 0;
    let out = 0;
    for (const e of r.events) {
      const key = `${e.creatureId}|${e.startBeat.toFixed(4)}|${[...e.midiNotes].sort((a, b) => a - b).join(",")}`;
      if (seen.has(key)) dup++;
      seen.add(key);
      if (e.durationBeats <= 0) neg++;
      const range = RANGES[speciesOf(e)];
      for (const n of e.midiNotes) if (n < range.lo || n > range.hi) out++;
    }
    check(`C9/${tag}/s${i}`, "无重复事件（同 creature+startBeat+pitch）", dup === 0, `${dup} 个`);
    check(`C9/${tag}/s${i}`, "无负时长", neg === 0, `${neg} 个`);
    check(`C9/${tag}/s${i}`, "音域合法", out === 0, `${out} 个越界`);
  }
  // 风格/和声切换只在小节边界；stylePosition 每小节步长 ≤0.031
  const r = runs[0];
  let inBarViolation = 0;
  let maxStep = 0;
  let prevBarStyle = "";
  let prevPos = 0;
  let prevBar = -1;
  for (const f of r.frames) {
    const env = f.environmentState;
    const bar = Math.floor(f.beat / BPB);
    const styleJson = JSON.stringify(env.style);
    if (bar === prevBar) {
      if (styleJson !== prevBarStyle || env.stylePosition !== prevPos) inBarViolation++;
    } else {
      if (prevBar >= 0) maxStep = Math.max(maxStep, Math.abs(env.stylePosition - prevPos));
      prevBar = bar;
      prevBarStyle = styleJson;
      prevPos = env.stylePosition;
    }
  }
  check(`C9/${tag}`, "小节内风格向量不变（切换只在边界）", inBarViolation === 0,
    `${inBarViolation} 次违规`);
  check(`C9/${tag}`, "stylePosition 每小节步长 ≤0.031（无硬切）", maxStep <= 0.031,
    maxStep.toFixed(4));
}

// ================= C10 密度治理（S2） =================

function checkDensityControl(runs: JamResult[]): void {
  const per = runs.map((r) => maxConsecutive(barOnsets(r.events), 30));
  check("C10/S2", "无连续 16 小节以上 30+ onsets/bar", per.every((m) => m < 16),
    per.map((m) => `${m} 小节`).join(" / "));
}

// ================= C11 tsc =================

function checkTsc(): void {
  let ok = true;
  let msg = "exit 0";
  try {
    execFileSync(process.execPath, [TSC_CLI, "--noEmit", "-p", "tsconfig.app.json"], {
      cwd: ROOT,
      stdio: "pipe",
    });
  } catch (e) {
    ok = false;
    msg = String(e).slice(0, 300);
  }
  check("C11", "tsc --noEmit -p tsconfig.app.json", ok, msg);
}

// ================= S3 mixer 静音 + solo =================

function checkMixer(): void {
  const removed: { id: string; at: number }[] = [];
  const r = runJam(7, mixedBand(), {
    env: { stylePosition: 0.15, environmentMode: "fixed", complexity: 0.55, tension: 0.4 },
    onBeat: (eng, beat) => {
      if (beat === 32 * BPB) {
        eng.removeCreature("m2");
        eng.removeCreature("m3");
        removed.push({ id: "m2", at: beat }, { id: "m3", at: beat });
      }
      if (beat === 64 * BPB) {
        eng.removeCreature("m0"); // 只留 m1（bass）=> solo
        removed.push({ id: "m0", at: beat });
      }
    },
  });
  for (const rm of removed) {
    const grace = rm.at + 2 * BPB + 1;
    const late = r.events.filter((e) => e.creatureId === rm.id && e.startBeat > grace).length;
    check(`C-S3/${rm.id}`, "静音（remove）后不再产生新事件", late === 0, `宽限后 ${late} 个`);
  }
  const soloStart = 64 * BPB + 2 * BPB + 1;
  const soloEvents = r.events.filter((e) => e.startBeat > soloStart);
  const nonSolo = soloEvents.filter((e) => e.creatureId !== "m1").length;
  check("C-S3", "solo 阶段事件 100% 来自 m1", nonSolo === 0 && soloEvents.length > 0,
    `${soloEvents.length} 个事件，非 m1 共 ${nonSolo} 个`);
  const snap = r.eng.getSnapshot();
  check("C-S3", "快照只反映存留虫（m1）",
    snap.creatures.length === 1 && snap.creatures[0].id === "m1",
    snap.creatures.map((c) => `${c.id}:${c.state}`).join(","));
}

// ================= 主流程 =================

console.log("== S1：4 虫 rock 混合 ==");
const s1Runs = checkDeterminism("S1", s1);
checkVoiceCoverage(s1Runs);
checkDrums(s1Runs);
checkBassKickLock(s1Runs);
checkTonal(s1Runs, "S1", true);
checkIsolated(s1Runs, "S1");
checkLeadSpace(s1Runs, "S1");
checkOverlay(s1Runs, "S1");
checkEventSanity(s1Runs, "S1");

console.log("== S2：8 虫 bebop 高压 ==");
const s2Runs = checkDeterminism("S2", s2);
checkTonal(s2Runs, "S2", false);
checkIsolated(s2Runs, "S2");
checkLeadSpace(s2Runs, "S2");
checkOverlay(s2Runs, "S2");
checkEventSanity(s2Runs, "S2");
checkDensityControl(s2Runs);

console.log("== S3：mixer 静音 + solo ==");
checkMixer();

console.log("== C11：tsc ==");
checkTsc();

const failures = checks.filter((c) => !c.pass).length;
const exitCode = failures === 0 ? 0 : 1;
console.log(exitCode === 0 ? "\nALL CRITERIA PASSED" : `\n${failures} CRITERIA FAILED`);

// ---------------- 运行记录 ----------------
mkdirSync(RUNS_DIR, { recursive: true });
const lines = [
  ``,
  `## ${new Date().toISOString()}`,
  ``,
  `- command: \`npx tsx verifier/v1/verify.ts\``,
  `- exit code: ${exitCode}`,
  `- checks: ${checks.length - failures}/${checks.length} PASS`,
  ``,
  `| id | 结果 | 数值 |`,
  `|----|------|------|`,
  ...checks.map((c) => `| ${c.id} ${c.name} | ${c.pass ? "PASS" : "FAIL"} | ${c.value} |`),
  ``,
];
appendFileSync(join(RUNS_DIR, "history.md"), lines.join("\n"), "utf8");
process.exit(exitCode);
