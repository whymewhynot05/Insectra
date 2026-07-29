/* ============================================================
   verifier/v2/verify.ts — 阶段 A-C 验收执行器（v2）
   场景（方案 §23，复用 verifier/common/harness 场景工具）：
     S4 = 4 虫 rock @180 BPM（基线 @120 对比）
     S5 = 8 虫混合 @180 BPM
     S6 = 和声铺底 @160 BPM（双 chord 虫）+ S6b 高复杂度 8 虫
     E  = 段落能量 + 主导轮换 @120
     S8 = 512 小节长时间稳定 @150
   标准见 verifier/v2/criteria.md。
   运行：npx tsx verifier/v2/verify.ts
   ============================================================ */

import type { JamEngineAPI } from "../../src/engine/types";
import {
  BPB,
  SEEDS,
  barOnsets,
  bedCoverage,
  bedEvents,
  bigBand8,
  chordBand5,
  foundationCoverage,
  maxConsecutive,
  maxFillSpanBeats,
  maxSimultaneousFastStreams,
  rockBand4,
  runJam,
  signature,
  type JamResult,
} from "../common/harness";
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../..");
const TSC_CLI = join(ROOT, "node_modules", "typescript", "bin", "tsc");
const RUNS_DIR = join(ROOT, "verifier", "runs");

const BARS = 128;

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

// ---------------- 场景定义 ----------------

type Env = Parameters<JamEngineAPI["setEnvironment"]>[0];

const S4_ENV: Env = { stylePosition: 0.1, environmentMode: "fixed", complexity: 0.6, tension: 0.4 };
const S5_ENV: Env = { stylePosition: 0.5, environmentMode: "fixed", complexity: 0.7, tension: 0.5 };
const S6_ENV: Env = { stylePosition: 0.3, environmentMode: "fixed", complexity: 0.6, tension: 0.4 };
const S6B_ENV: Env = {
  stylePosition: 0.7, environmentMode: "user-driven", complexity: 0.95, tension: 0.8,
};
const ENERGY_ENV: Env = {
  stylePosition: 0.3, environmentMode: "fixed", complexity: 0.6, tension: 0.4,
};
const S8_ENV: Env = {
  stylePosition: 0.5, environmentMode: "auto-breathe", complexity: 0.7, tension: 0.5,
};

const s4 = (seed: number, bpm: number): JamResult =>
  runJam(seed, rockBand4(), { bpm, bars: BARS, env: S4_ENV });
const s5 = (seed: number): JamResult =>
  runJam(seed, bigBand8(), { bpm: 180, bars: BARS, env: S5_ENV });
const s6 = (seed: number): JamResult =>
  runJam(seed, chordBand5(), { bpm: 160, bars: BARS, env: S6_ENV });
const s6b = (seed: number): JamResult =>
  runJam(seed, bigBand8(), { bpm: 160, bars: BARS, env: S6B_ENV });
const sEnergy = (seed: number): JamResult =>
  runJam(seed, bigBand8(), { bpm: 120, bars: BARS, env: ENERGY_ENV });
const s8 = (seed: number): JamResult =>
  runJam(seed, bigBand8(), { bpm: 150, bars: 512, env: S8_ENV });

// ================= C1 可复现（含新场景，逐字节一致） =================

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

// ================= S4 高 BPM 稳定（4 虫 rock @180） =================

function checkS4(): void {
  const runs180 = checkDeterminism("S4@180", (seed) => s4(seed, 180));
  const runs120 = checkDeterminism("S4@120", (seed) => s4(seed, 120));

  // 每秒事件数：180 BPM 相对 120 BPM 基线增长 ≤1.5×
  const ratios = runs180.map((r180, i) => {
    const r120 = runs120[i];
    const eps = (r: JamResult, bpm: number) =>
      r.events.length / ((BARS * BPB) / (bpm / 60));
    return eps(r180, 180) / eps(r120, 120);
  });
  check("C2/S4", "每秒事件数 180BPM 相对 120BPM 增长 ≤1.5×",
    ratios.every((r) => r <= 1.5), ratios.map((r) => r.toFixed(2) + "×").join(" / "));

  // 同时快速声部（≥8 音/小节持续 4 小节）≤1
  const fast = runs180.map((r) => maxSimultaneousFastStreams(r.events, BARS));
  check("C2/S4", "同时快速声部 ≤1", fast.every((f) => f <= 1), fast.join(" / "));

  // Foundation（kick+snare+bass）≥95% 小节在位
  const found = runs180.map((r) => foundationCoverage(r.events, BARS));
  check("C2/S4", "foundation（kick+snare+bass）≥95% 小节在位",
    found.every((f) => f >= 0.95), found.map((f) => (f * 100).toFixed(1) + "%").join(" / "));

  // Fill 长度 ≤0.5 小节（2 拍）
  const spans = runs180.map((r) => maxFillSpanBeats(r.events, r.eng.getEngineStats!().fillBeats));
  const fillCount = runs180.map((r) => r.eng.getEngineStats!().fillBeats.length);
  check("C2/S4", "fill 长度 ≤0.5 小节（2 拍）",
    spans.every((s) => s <= 2 + 1e-9), spans.map((s) => s.toFixed(2) + "拍").join(" / "));
  check("C2/S4", "段尾 fill 确实发生（>0 次/128 小节）",
    fillCount.every((n) => n > 0), fillCount.join(" / "));
}

// ================= S5 高 BPM 高压（8 虫 @180） =================

function checkS5(): void {
  const runs = checkDeterminism("S5", s5);

  const fast = runs.map((r) => maxSimultaneousFastStreams(r.events, BARS));
  check("C3/S5", "同时快速声部 ≤1", fast.every((f) => f <= 1), fast.join(" / "));

  const found = runs.map((r) => foundationCoverage(r.events, BARS));
  check("C3/S5", "foundation（kick+snare+bass）≥95% 小节在位",
    found.every((f) => f >= 0.95), found.map((f) => (f * 100).toFixed(1) + "%").join(" / "));

  const streak = runs.map((r) => maxConsecutive(barOnsets(r.events, BARS), 30));
  check("C3/S5", "无连续 16 小节 30+ onsets/bar",
    streak.every((s) => s < 16), streak.map((s) => `${s} 小节`).join(" / "));

  const spans = runs.map((r) => maxFillSpanBeats(r.events, r.eng.getEngineStats!().fillBeats));
  check("C3/S5", "fill 长度 ≤0.5 小节（2 拍）",
    spans.every((s) => s <= 2 + 1e-9), spans.map((s) => s.toFixed(2) + "拍").join(" / "));
}

// ================= S6 和声铺底（@160，含 chord 虫场景） =================

const BED_SECTIONS = ["main", "variation", "solo"];

function checkS6(): void {
  const runs = checkDeterminism("S6", s6);

  // Main/Variation/Solo bed 覆盖率 ≥80%
  const cov = runs.map((r) => bedCoverage(r.events, r.sectionAtBar, BED_SECTIONS));
  check("C4/S6", "Main/Variation/Solo bed 覆盖率 ≥80%",
    cov.every((c) => c.total > 0 && c.covered / c.total >= 0.8),
    cov.map((c) => `${((c.covered / c.total) * 100).toFixed(1)}%`).join(" / "));

  // bed 事件 ≥3 个不同音高
  const badPitch = runs.map(
    (r) =>
      bedEvents(r.events).filter((e) => {
        const b = Math.floor(e.startBeat / BPB);
        if (!BED_SECTIONS.includes(r.sectionAtBar[b])) return false;
        return new Set(e.midiNotes).size < 3;
      }).length
  );
  check("C4/S6", "bed 事件 ≥3 个不同音高", badPitch.every((n) => n === 0),
    badPitch.map((n) => `${n} 违规`).join(" / "));

  // bed 根音与 Harmony Plan 当前 slot 一致（voicing 含 slot 根音 pc）
  const badRoot = runs.map((r) => {
    const log = r.eng.getEngineStats!().harmonyLog;
    return bedEvents(r.events).filter((e) => {
      const b = Math.floor(e.startBeat / BPB);
      if (!BED_SECTIONS.includes(r.sectionAtBar[b])) return false;
      const pcs = new Set(e.midiNotes.map((n) => ((n % 12) + 12) % 12));
      return log[b] && !pcs.has(log[b].rootPc);
    }).length;
  });
  check("C4/S6", "bed 根音与 Harmony Plan 当前 slot 一致", badRoot.every((n) => n === 0),
    badRoot.map((n) => `${n} 违规`).join(" / "));

  // 高复杂度场景（S6b：8 虫 complexity 0.95）bed 仍 ≥80%：不被密度治理删除
  const covB = SEEDS.map((seed) => {
    const r = s6b(seed);
    return bedCoverage(r.events, r.sectionAtBar, BED_SECTIONS);
  });
  check("C4/S6b", "高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除）",
    covB.every((c) => c.total > 0 && c.covered / c.total >= 0.8),
    covB.map((c) => `${((c.covered / c.total) * 100).toFixed(1)}%`).join(" / "));
}

// ================= 段落能量 + 主导轮换 =================

function checkEnergy(): void {
  const runs = checkDeterminism("E", sEnergy);

  // 同 seed 下 Main 与 Break 平均 onsets/bar 差 ≥20%
  const diffs = runs.map((r) => {
    const pb = barOnsets(r.events, BARS);
    const avg = (t: string) => {
      const a = pb.filter((_, b) => r.sectionAtBar[b] === t);
      return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
    };
    const main = avg("main");
    const brk = avg("break");
    return { main, brk, diff: brk > 0 ? (main - brk) / brk : 0 };
  });
  check("C5/E", "Main 与 Break 平均 onsets/bar 差 ≥20%",
    diffs.every((d) => d.main > 0 && d.brk > 0 && d.diff >= 0.2),
    diffs.map((d) => `${d.main.toFixed(1)} vs ${d.brk.toFixed(1)} (${(d.diff * 100).toFixed(0)}%)`).join(" / "));

  // 主导轮换仍发生（≥2 只不同主导虫，至少 2/3 seeds）
  const rotations = runs.map((r) => new Set(r.leadAtBar.filter((x): x is string => !!x)).size);
  check("C5/E", "主导轮换仍发生（≥2 只主导虫，≥2/3 seeds）",
    rotations.filter((n) => n >= 2).length >= 2,
    rotations.map((n) => `${n} 只`).join(" / "));
}

// ================= S8：512 小节长时间稳定 =================

function checkLongRun(): void {
  const runs = checkDeterminism("S8", s8);

  for (const [i, r] of runs.entries()) {
    const pb = barOnsets(r.events, 512);
    const m1 = pb.slice(0, 256).reduce((a, b) => a + b, 0) / 256;
    const m2 = pb.slice(256).reduce((a, b) => a + b, 0) / 256;
    const drift = m1 > 0 ? Math.abs(m2 - m1) / m1 : 1;
    check(`C6/S8/s${i}`, "前后 256 小节 onsets/bar 均值差 <30%（无漂移）",
      drift < 0.3, `${m1.toFixed(1)} → ${m2.toFixed(1)}（${(drift * 100).toFixed(1)}%）`);

    // 状态不发散：最后 64 小节仍有音乐活动；缓冲窗口有界
    const tail = pb.slice(448).reduce((a, b) => a + b, 0);
    const windowEvents = r.eng.getEventsInRange(512 * BPB - 24 * BPB, 512 * BPB).length;
    check(`C6/S8/s${i}`, "最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散）",
      tail > 0 && windowEvents > 0 && windowEvents < 24 * 60,
      `tail=${tail} 事件，窗口=${windowEvents}`);

    const snap = r.eng.getSnapshot();
    const st = snap.environment.stability;
    check(`C6/S8/s${i}`, "末态快照稳定（stability∈[0,1]，activeVoiceCount≤8）",
      st >= 0 && st <= 1 && snap.metrics.activeVoiceCount <= 8,
      `stability=${st.toFixed(3)} voices=${snap.metrics.activeVoiceCount}`);
  }
}

// ================= C7 tsc =================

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
  check("C7", "tsc --noEmit -p tsconfig.app.json", ok, msg);
}

// ================= 主流程 =================

console.log("== S4：4 虫 rock @180 BPM（基线 @120） ==");
checkS4();

console.log("== S5：8 虫混合 @180 BPM ==");
checkS5();

console.log("== S6：和声铺底 @160 BPM ==");
checkS6();

console.log("== E：段落能量 + 主导轮换 ==");
checkEnergy();

console.log("== S8：512 小节长时间稳定 ==");
checkLongRun();

console.log("== C7：tsc ==");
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
  `- command: \`npx tsx verifier/v2/verify.ts\``,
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
