/* ============================================================
   verifier/v4/verify.ts — 阶段 D/E/F 验收（§15-§19 + §23）
   标准见 verifier/v4/criteria.md。
   运行：npx tsx verifier/v4/verify.ts
   ============================================================ */

import { spawnSync } from "node:child_process";
import { appendFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runJam, bigBand8 } from "../common/harness";
import { BENCHMARK_COMBOS } from "../../src/engine/style";
import { VARIATION_KINDS } from "../../src/engine/motifToken";
import { MODE_PROFILES } from "../../src/engine/tonal";
import { applyPhraseGrammar, type RelNote } from "../../src/engine/phrases";
import { Rng } from "../../src/engine/prng";
import type { HarmonySlot } from "../../src/engine/harmonyPlan";
import type {
  CreaturePreset,
  MusicalEvent,
  Species,
  StyleId,
} from "../../src/engine/types";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../..");
const RUNS_DIR = join(ROOT, "verifier", "runs");
const SEEDS = [7, 1337, 90210];

interface Check {
  id: string;
  name: string;
  pass: boolean;
  value: string;
}
const checks: Check[] = [];
function check(id: string, name: string, pass: boolean, value: string) {
  checks.push({ id, name, pass, value });
  console.log(`  [${pass ? "PASS" : "FAIL"}] ${id} ${name} — ${value}`);
}

const mk = (id: string, p: Partial<CreaturePreset>): CreaturePreset =>
  ({
    name: id.toUpperCase(),
    species: "lead",
    soundVariant: "Glass FM",
    styleLanguage: "rock-punk",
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

/* ==================== D：互动与迭代（§15-§17） ==================== */
console.log("== D：Motif Token / 冷却 / Phrase Identity ==");

const dRuns = SEEDS.map((seed) =>
  runJam(seed, bigBand8(), {
    bpm: 140,
    bars: 128,
    env: { stylePosition: 0.5, environmentMode: "fixed", complexity: 0.7, tension: 0.5 },
  })
);
const dStats = dRuns.map((r) => r.eng.getEngineStats!());

{
  const kinds = new Set<string>();
  let maxSnap = 0;
  let monotonic = true;
  for (const st of dStats) {
    for (const n of st.noticeLog) kinds.add(n.kind);
    let prev = -1;
    for (const n of st.noticeLog) {
      if (n.id <= prev) monotonic = false;
      prev = n.id;
    }
  }
  for (const r of dRuns) maxSnap = Math.max(maxSnap, r.eng.getSnapshot().notices.length);
  const need = ["motif-transfer", "motif-transform", "interaction"];
  const missing = need.filter((k) => !kinds.has(k));
  check(
    "D1",
    "notices 三类互动事件 + 环形缓冲 ≤12 + id 单调",
    missing.length === 0 && maxSnap <= 12 && monotonic,
    `kinds=${[...kinds].join("/")} snapMax=${maxSnap} 单调=${monotonic}`
  );
}

{
  const speciesOf = new Map<string, Species>();
  for (const c of bigBand8()) speciesOf.set(c.id, c.species);
  const all = dStats.flatMap((s) => s.motifTransfers);
  const crossSpecies = all.filter(
    (t) => speciesOf.get(t.sourceCreatureId) !== speciesOf.get(t.targetCreatureId)
  );
  check(
    "D2",
    "Motif Token 跨虫传播（含跨物种）",
    all.length >= 6 && crossSpecies.length >= 1,
    `transfers=${all.length} 跨物种=${crossSpecies.length} 载体=${[...new Set(all.map((t) => t.kind))].join("/")}`
  );
}

{
  let minGap = Infinity;
  for (const st of dStats) {
    const t = st.motifTransfers;
    for (let i = 1; i < t.length; i++) {
      if (
        t[i - 1].sourceCreatureId === t[i].sourceCreatureId &&
        t[i - 1].targetCreatureId === t[i].targetCreatureId
      ) {
        minGap = Math.min(minGap, t[i].bar - t[i - 1].bar);
      }
    }
  }
  check(
    "D3",
    "互动冷却：同 pair 传播间隔 ≥2 小节",
    minGap >= 2,
    `minGap=${minGap === Infinity ? "n/a" : minGap} 小节`
  );
}

{
  const retired = dStats.flatMap((s) =>
    s.motifLifecycle.filter((m) => m.retiredBar !== undefined)
  );
  const ages = retired.map((m) => m.retiredBar! - m.createdBar).sort((a, b) => a - b);
  const okRatio = ages.filter((a) => a >= 4).length / Math.max(1, ages.length);
  const median = ages[Math.floor(ages.length / 2)] ?? 0;
  check(
    "D4",
    "Phrase Identity：动机寿命 4—16 小节（rest 顺延 ≤20）",
    ages.length >= 6 && okRatio >= 0.9 && median <= 20,
    `retired=${ages.length} ≥4小节=${(okRatio * 100).toFixed(0)}% 中位=${median}`
  );
}

{
  const all = dStats.flatMap((s) => s.variationLog);
  const legal = all.filter((v) => (VARIATION_KINDS as readonly string[]).includes(v.kind));
  check(
    "D5",
    "每轮迭代只改变一个维度",
    all.length >= 6 && legal.length === all.length,
    `variations=${all.length} kinds=${[...new Set(all.map((v) => v.kind))].join("/")}`
  );
}

/* ==================== E：Tonal Context 与和声探索（§18） ==================== */
console.log("== E：Global Tonal Context / 和声探索 ==");

{
  const modes = new Set<string>();
  let rootConstant = true;
  let onePerBar = true;
  for (const st of dStats) {
    const roots = new Set(st.tonalLog.map((t) => t.rootPc));
    if (roots.size !== 1) rootConstant = false;
    if (st.tonalLog.length !== 128) onePerBar = false;
    for (const t of st.tonalLog) modes.add(t.mode);
  }
  const legalMode = [...modes].every((m) => m in MODE_PROFILES);
  check(
    "E1",
    "单一 Global Tonal Context（rootPc 恒定 / mode 合法 / 每小节一条）",
    rootConstant && onePerBar && legalMode,
    `modes=${[...modes].join("/")} root恒定=${rootConstant} bars=${dStats[0].tonalLog.length}`
  );
}

const explorationCounts = dStats.map((st) => {
  let n = 0;
  for (let i = 0; i < st.tonalLog.length; i++) {
    if (st.tonalLog[i].exploring && (i === 0 || !st.tonalLog[i - 1].exploring)) n++;
  }
  return n;
});
check(
  "E2",
  "自动和声探索发生",
  explorationCounts.reduce((a, b) => a + b, 0) >= 3,
  `探索次数=${explorationCounts.join("/")}`
);

{
  let att = 0;
  let ok = 0;
  for (const st of dStats) {
    const log = st.tonalLog;
    for (let i = 0; i < log.length; i++) {
      if (log[i].exploring && (i === 0 || !log[i - 1].exploring)) {
        att++;
        if (log.slice(i, i + 8).some((t) => !t.exploring && t.fn === "tonic")) ok++;
      }
    }
  }
  const rate = ok / Math.max(1, att);
  check("E3", "Resolution Path：探索后 8 小节内回 Tonic ≥90%", att > 0 && rate >= 0.9, `${ok}/${att} = ${(rate * 100).toFixed(0)}%`);
}

{
  let maxRun = 0;
  for (const st of dStats) {
    let cur = 0;
    for (const t of st.tonalLog) {
      cur = t.exploring ? cur + 1 : 0;
      maxRun = Math.max(maxRun, cur);
    }
  }
  check("E4", "探索短期性：连续 exploring ≤2 小节", maxRun <= 2 && maxRun >= 1, `max=${maxRun} 小节`);
}

{
  const a = runJam(4242, bigBand8(), { bpm: 132, bars: 64, env: { stylePosition: 0.4, environmentMode: "fixed" } });
  const b = runJam(4242, bigBand8(), { bpm: 132, bars: 64, env: { stylePosition: 0.4, environmentMode: "fixed" } });
  const sa = JSON.stringify(a.eng.getEngineStats!().tonalLog);
  const sb = JSON.stringify(b.eng.getEngineStats!().tonalLog);
  check("E5", "seed 可复现（tonalLog 一致）", sa === sb, `${sa.length} chars ${sa === sb ? "一致" : "不一致"}`);
}

{
  // Phrase Grammar 函数级验收：Ending 末音 / Opening 首音向和弦音收敛
  const slot: HarmonySlot = {
    bar: 0,
    rootPc: 0,
    chordPcs: [0, 4, 7],
    scalePcs: [0, 2, 4, 5, 7, 9, 11],
    label: "C I",
  };
  const chordRel = [0, 4, 7, 12, 16, 19, -12, -8, -5];
  let endOk = 0;
  let openOk = 0;
  const N = 20;
  for (let i = 0; i < N; i++) {
    const rng = new Rng(100 + i);
    const notes: RelNote[] = [];
    for (let k = 0; k < 10; k++) {
      notes.push({
        offsetBeats: k * 0.75,
        durationBeats: 0.5,
        pitchOffset: [2, 9, 11, 5, 1, 6, 10, 3, 8, 2][k], // 全非和弦音
        velocity: 90,
        accent: k === 0,
      });
    }
    const out = applyPhraseGrammar(notes, "lead", slot, slot, rng);
    const last = out[out.length - 1];
    const first = out[0];
    if (chordRel.includes(last.pitchOffset)) endOk++;
    if (chordRel.includes(first.pitchOffset)) openOk++;
  }
  check(
    "E6",
    "Phrase Grammar：Ending/Opening 落和弦音 ≥60%",
    endOk / N >= 0.6 && openOk / N >= 0.6,
    `ending=${endOk}/${N} opening=${openOk}/${N}`
  );
}

{
  const harmonyNotices = dStats.flatMap((s) => s.noticeLog.filter((n) => n.kind === "harmony"));
  const explore = harmonyNotices.filter((n) => n.text.includes("探索")).length;
  const home = harmonyNotices.filter((n) => n.text.includes("Tonic")).length;
  check(
    "E7",
    "和声探索事件进 notices（kind=harmony）",
    explore >= 1 && home >= 1,
    `explore=${explore} return=${home}`
  );
}

/* ==================== F：多风格融合（§19 标杆组合） ==================== */
console.log("== F：多风格融合层 ==");

function comboBand(idx: number, extraChord = false): { band: CreaturePreset[]; env: StyleId } {
  const combo = BENCHMARK_COMBOS[idx];
  const defs: [Species, string, string][] = [
    ["drum", "D", "Crushed Kit"],
    ["bass", "B", "Acid Pulse"],
    ["chord", "C", "Pixel Guitar"],
    ["lead", "L", "Arcade Lead"],
  ];
  if (extraChord) defs.push(["chord", "C2", "Tape Pad"]);
  const band = defs.map(([sp, p, sv]) =>
    mk(`${p}-01`, {
      species: sp,
      soundVariant: sv,
      environmentResistance: 0.7, // 高抵抗力：身份层可测
      nativeStyleId:
        (combo.nativeOverrides as Partial<Record<Species, StyleId>>)[sp] ??
        combo.environmentStyle,
    } as Partial<CreaturePreset>)
  );
  return { band, env: combo.environmentStyle };
}

function runCombo(idx: number, seed: number, bpm: number, bars: number, extraChord = false) {
  const { band, env } = comboBand(idx, extraChord);
  return runJam(seed, band, {
    bpm,
    bars,
    onBeat: (eng, beat) => {
      if (beat === 0) eng.setEnvironmentStyle?.(env);
    },
  });
}

/** 离四分网格率（三连音/摆动身份的可测指标） */
const offQuarter = (evs: MusicalEvent[]): number =>
  evs.filter((e) => Math.abs(e.startBeat * 4 - Math.round(e.startBeat * 4)) > 1e-6)
    .length / Math.max(1, evs.length);

function fourFloorRatio(events: MusicalEvent[]): { ratio: number; bars: number } {
  const kickBeats = new Map<number, Set<number>>();
  for (const e of events.filter((e) => e.midiNotes[0] === 36)) {
    const bar = Math.floor(e.startBeat / 4);
    if (!kickBeats.has(bar)) kickBeats.set(bar, new Set());
    kickBeats.get(bar)!.add(Math.round((e.startBeat % 4) * 100) / 100);
  }
  let ff = 0;
  for (const [, beats] of kickBeats) if ([0, 1, 2, 3].every((b) => beats.has(b))) ff++;
  return { ratio: ff / Math.max(1, kickBeats.size), bars: kickBeats.size };
}

{ // F1 + F4：Punk Groove × Bebop Lead
  const r = runCombo(0, 11, 140, 96);
  const lead = r.events.filter((e) => e.creatureId === "L-01");
  const bass = r.events.filter((e) => e.creatureId === "B-01");
  const lq = offQuarter(lead);
  const bq = offQuarter(bass);
  const ff = fourFloorRatio(r.events);
  const backbeatBars = new Set(
    r.events
      .filter((e) => e.midiNotes[0] === 38 && Math.abs((e.startBeat % 2) - 1) < 0.01)
      .map((e) => Math.floor(e.startBeat / 4))
  );
  const bbRatio = backbeatBars.size / 96;
  check(
    "F1",
    "Punk Groove × Bebop Lead：lead 三连身份 + rock 鼓骨架",
    lq >= bq + 0.04 && ff.ratio < 0.5 && bbRatio >= 0.6,
    `lead离网格=${lq.toFixed(3)} bass=${bq.toFixed(3)} 四踩=${ff.ratio.toFixed(2)} backbeat=${bbRatio.toFixed(2)}`
  );
  check(
    "F4",
    "身份不平均：lead ≥0.03 且 ≥2×bass（bass 保持直线 riff）",
    lq >= 0.03 && lq >= bq * 2 && bq <= 0.1,
    `lead=${lq.toFixed(3)} bass=${bq.toFixed(3)}`
  );
}

{ // F2：House Groove × Jazz Comping（双 chord：bed owner + comping）
  const r = runCombo(1, 12, 124, 96, true);
  const ff = fourFloorRatio(r.events);
  const openHats = r.events.filter((e) => e.midiNotes[0] === 46).length;
  const stabs = r.events.filter(
    (e) => e.creatureId.startsWith("C2") && e.layer !== "bed"
  );
  const offbeat =
    stabs.filter((e) => Math.abs(e.startBeat % 1) > 0.01).length / Math.max(1, stabs.length);
  check(
    "F2",
    "House Groove × Jazz Comping：四踩 + offbeat 开镲 + 切分 comping",
    ff.ratio >= 0.9 && openHats >= 96 && offbeat >= 0.12 && stabs.length >= 24,
    `四踩=${ff.ratio.toFixed(2)}(${ff.bars}bars) openHat=${openHats} 切分=${offbeat.toFixed(2)} stabs=${stabs.length}`
  );
}

{ // F3：Techno Groove × Rock Riff
  const r = runCombo(2, 13, 130, 96);
  const ff = fourFloorRatio(r.events);
  const bass = r.events.filter((e) => e.creatureId === "B-01");
  const onBeat =
    bass.filter((e) => Math.abs(e.startBeat % 1) < 0.01).length / Math.max(1, bass.length);
  check(
    "F3",
    "Techno Groove × Rock Riff：四踩 + rock bass 正拍 riff 身份",
    ff.ratio >= 0.85 && onBeat >= 0.4,
    `四踩=${ff.ratio.toFixed(2)} bass正拍=${onBeat.toFixed(2)}`
  );
}

/* ==================== R：回归 ==================== */
console.log("== R：v1/v2/v3 回归 ==");
function runNodeScript(id: string, name: string, entry: string, args: string[] = []) {
  const r = spawnSync(process.execPath, [entry, ...args], {
    cwd: ROOT,
    stdio: "inherit",
    shell: false,
  });
  check(id, name, r.status === 0, `exit=${r.status}`);
}
const tsxCli = join(ROOT, "node_modules", "tsx", "dist", "cli.mjs");
const tscCli = join(ROOT, "node_modules", "typescript", "bin", "tsc");
runNodeScript("R1", "verifier v1 全绿", tsxCli, ["verifier/v1/verify.ts"]);
runNodeScript("R2", "verifier v2 全绿", tsxCli, ["verifier/v2/verify.ts"]);
runNodeScript("R3", "verifier v3 全绿", tsxCli, ["verifier/v3/verify.ts"]);
runNodeScript("R4", "tsc --noEmit", tscCli, ["--noEmit", "-p", "tsconfig.app.json"]);

/* ---------- 汇总 + 运行记录 ---------- */
const failures = checks.filter((c) => !c.pass).length;
const exitCode = failures === 0 ? 0 : 1;
console.log(exitCode === 0 ? "\nALL CRITERIA PASSED" : `\n${failures} CRITERIA FAILED`);

mkdirSync(RUNS_DIR, { recursive: true });
const lines = [
  ``,
  `## ${new Date().toISOString()}`,
  ``,
  `- command: \`npx tsx verifier/v4/verify.ts\``,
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
