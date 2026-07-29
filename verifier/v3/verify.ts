/* ============================================================
   verifier/v3/verify.ts — 整数拍读数单测 + 引擎回归（v1/v2）
   标准见 verifier/v3/criteria.md。
   运行：npx tsx verifier/v3/verify.ts
   ============================================================ */

import { spawnSync } from "node:child_process";
import { appendFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  formatBarBeatLabel,
  formatBeatLabel,
  integerBeat,
  subdivIndex,
} from "../../src/lib/beat";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../..");
const RUNS_DIR = join(ROOT, "verifier/runs");

interface Check {
  id: string;
  name: string;
  pass: boolean;
  value: string;
}
const checks: Check[] = [];
function check(id: string, name: string, pass: boolean, value: string) {
  checks.push({ id, name, pass, value });
  console.log(`${pass ? "PASS" : "FAIL"}  ${id} ${name}  (${value})`);
}

const TS_LIST: [number, number][] = [
  [4, 4],
  [3, 4],
  [6, 8],
];

/* ---------- B1：整数拍格式化 ---------- */
console.log("== B1：整数拍格式化（src/lib/beat.ts） ==");

// B1-1/B1-2/B1-3：全拍范围 1/16 步进扫描
for (const ts of TS_LIST) {
  const beats = ts[0];
  let ok = true;
  let bad = "";
  for (let b = 0; b < beats; b += 1 / 16) {
    const ib = integerBeat(b, ts);
    if (!Number.isInteger(ib) || ib < 1 || ib > beats) {
      ok = false;
      bad = `b=${b.toFixed(4)}→${ib}`;
      break;
    }
    const label = formatBeatLabel(b, ts);
    const m = label.match(/^(\d+)\/(\d+)$/);
    if (!m || Number(m[1]) !== ib || Number(m[2]) !== beats) {
      ok = false;
      bad = `label=${label}`;
      break;
    }
  }
  check(`B1-1..3/${ts.join("/")}`, `${ts.join("/")} 全拍 1/16 扫描输出整数拍且钳制合法`, ok, ok ? `${beats * 16} 样本全合法` : bad);
}

// B1-4：边界
{
  const cases: [number, [number, number], number][] = [
    [0, [4, 4], 1],
    [3.999, [4, 4], 4],
    [4.0, [4, 4], 4], // 溢出钳制
    [5.999, [6, 8], 6],
    [6.0, [6, 8], 6],
    [-0.5, [3, 4], 1],
    [2.25, [3, 4], 3],
    [3.25, [4, 4], 4],
    [3.5, [4, 4], 4],
  ];
  const bad = cases.filter(([b, ts, want]) => integerBeat(b, ts) !== want);
  check(
    "B1-4",
    "边界：0→1 / 分子-ε→分子 / 溢出钳制 / 负→1 / 浮点拍取整",
    bad.length === 0,
    bad.length === 0 ? `${cases.length} 例精确相等` : JSON.stringify(bad)
  );
}

// B1-5：16 分指示
{
  const cases: [number, number][] = [
    [3.0, 0],
    [3.25, 1],
    [3.5, 2],
    [3.75, 3],
    [3.999, 3],
  ];
  const bad = cases.filter(([b, want]) => subdivIndex(b) !== want);
  check("B1-5", "subdivIndex 16 分位置 0..3", bad.length === 0, bad.length === 0 ? "5 例精确相等" : JSON.stringify(bad));
}

// B1-6：完整读数
{
  const got = formatBarBeatLabel(167, 2.5, [4, 4]);
  check("B1-6", "formatBarBeatLabel(167, 2.5, 4/4)", got === "BAR 167 · 3/4", got);
}

// B1-7：随机 fuzz
{
  let rng = 42;
  const rand = () => {
    rng = (rng * 1103515245 + 12345) & 0x7fffffff;
    return rng / 0x7fffffff;
  };
  let badCount = 0;
  for (const ts of TS_LIST) {
    const beats = ts[0];
    for (let i = 0; i < 2000; i++) {
      const b = rand() * (beats + 2) - 1; // -1 .. beats+1
      const ib = integerBeat(b, ts);
      if (!Number.isInteger(ib) || ib < 1 || ib > beats) badCount++;
    }
  }
  check("B1-7", "随机 fuzz 3 拍号 × 2000 样本", badCount === 0, badCount === 0 ? "6000/6000 合法" : `${badCount} 非法`);
}

/* ---------- R：引擎回归 ---------- */
console.log("== R：引擎回归 ==");
function runScript(id: string, name: string, entry: string, args: string[]) {
  const r = spawnSync(process.execPath, [entry, ...args], {
    cwd: ROOT,
    stdio: "inherit",
    shell: false,
  });
  check(id, name, r.status === 0, `exit=${r.status}`);
}
const TSX_CLI = join(ROOT, "node_modules", "tsx", "dist", "cli.mjs");
const TSC_CLI = join(ROOT, "node_modules", "typescript", "bin", "tsc");
runScript("R1", "verifier v1 全绿", TSX_CLI, ["verifier/v1/verify.ts"]);
runScript("R2", "verifier v2 全绿", TSX_CLI, ["verifier/v2/verify.ts"]);
runScript("R3", "tsc --noEmit -p tsconfig.app.json", TSC_CLI, ["--noEmit", "-p", "tsconfig.app.json"]);

/* ---------- 汇总 + 运行记录 ---------- */
const failures = checks.filter((c) => !c.pass).length;
const exitCode = failures === 0 ? 0 : 1;
console.log(exitCode === 0 ? "\nALL CRITERIA PASSED" : `\n${failures} CRITERIA FAILED`);

mkdirSync(RUNS_DIR, { recursive: true });
const lines = [
  ``,
  `## ${new Date().toISOString()}`,
  ``,
  `- command: \`npx tsx verifier/v3/verify.ts\``,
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
