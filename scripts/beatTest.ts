/* ============================================================
   beatTest.ts — src/lib/beat.ts 独立单测（tsx 运行）
   运行：npx tsx scripts/beatTest.ts
   覆盖 4/4、3/4、6/8 的显示拍与 16 分格边界。
   背景：引擎 beatInBar 以四分音符为单位（6/8 每小节 3 个四分），
   显示拍必须以拍号分母为单位，否则 6/8 永远停在 3/6。
   ============================================================ */

import {
  formatBarBeatLabel,
  formatBeatLabel,
  integerBeat,
  subdivCount,
  subdivIndex,
} from "../src/lib/beat";

let failures = 0;
let checks = 0;

function eq(actual: unknown, expected: unknown, label: string): void {
  checks += 1;
  if (actual !== expected) {
    failures += 1;
    console.error(`FAIL ${label}: expected ${String(expected)}, got ${String(actual)}`);
  } else {
    console.log(`ok   ${label} = ${String(actual)}`);
  }
}

/* ---------- 4/4：每显示拍 4 个 16 分 ---------- */
const TS44: [number, number] = [4, 4];
eq(integerBeat(0, TS44), 1, "4/4 beat@0");
eq(integerBeat(0.25, TS44), 1, "4/4 beat@0.25");
eq(integerBeat(0.5, TS44), 1, "4/4 beat@0.5");
eq(integerBeat(0.999999, TS44), 1, "4/4 beat@0.999999");
eq(integerBeat(1, TS44), 2, "4/4 beat@1");
eq(integerBeat(2.75, TS44), 3, "4/4 beat@2.75");
eq(integerBeat(3.75, TS44), 4, "4/4 beat@3.75");
eq(integerBeat(4, TS44), 4, "4/4 beat@4 (clamp)");
eq(integerBeat(-0.5, TS44), 1, "4/4 beat@-0.5 (clamp)");
eq(formatBeatLabel(2.75, TS44), "3/4", "4/4 label@2.75");
eq(subdivCount(4), 4, "subdivCount /4");
eq(subdivIndex(0, 4), 0, "4/4 subdiv@0");
eq(subdivIndex(0.25, 4), 1, "4/4 subdiv@0.25");
eq(subdivIndex(0.5, 4), 2, "4/4 subdiv@0.5");
eq(subdivIndex(0.74, 4), 2, "4/4 subdiv@0.74");
eq(subdivIndex(0.75, 4), 3, "4/4 subdiv@0.75");
eq(subdivIndex(2.75, 4), 3, "4/4 subdiv@2.75");
eq(subdivIndex(3.99, 4), 3, "4/4 subdiv@3.99 (clamp)");

/* ---------- 3/4：分子 3，每显示拍 4 个 16 分 ---------- */
const TS34: [number, number] = [3, 4];
eq(integerBeat(0, TS34), 1, "3/4 beat@0");
eq(integerBeat(0.5, TS34), 1, "3/4 beat@0.5");
eq(integerBeat(1, TS34), 2, "3/4 beat@1");
eq(integerBeat(2.75, TS34), 3, "3/4 beat@2.75");
eq(integerBeat(3, TS34), 3, "3/4 beat@3 (clamp)");
eq(formatBeatLabel(1.5, TS34), "2/3", "3/4 label@1.5");
eq(formatBarBeatLabel(7, 2.5, TS34), "BAR 007 · 3/3", "3/4 bar-beat label");

/* ---------- 6/8：显示拍=八分音符 1..6，每显示拍 2 个 16 分 ---------- */
const TS68: [number, number] = [6, 8];
eq(integerBeat(0, TS68), 1, "6/8 beat@0");
eq(integerBeat(0.25, TS68), 1, "6/8 beat@0.25 (16 分仍第 1 拍)");
eq(integerBeat(0.5, TS68), 2, "6/8 beat@0.5 (八分=0.5 四分)");
eq(integerBeat(1, TS68), 3, "6/8 beat@1");
eq(integerBeat(1.5, TS68), 4, "6/8 beat@1.5");
eq(integerBeat(2, TS68), 5, "6/8 beat@2");
eq(integerBeat(2.5, TS68), 6, "6/8 beat@2.5");
eq(integerBeat(2.75, TS68), 6, "6/8 beat@2.75");
eq(integerBeat(3, TS68), 6, "6/8 beat@3 (clamp)");
eq(formatBeatLabel(2.75, TS68), "6/6", "6/8 label@2.75 —— 修复前停在 3/6");
eq(formatBarBeatLabel(0, 0, TS68), "BAR 000 · 1/6", "6/8 bar-beat label@0");
eq(subdivCount(8), 2, "subdivCount /8");
eq(subdivIndex(0, 8), 0, "6/8 subdiv@0");
eq(subdivIndex(0.25, 8), 1, "6/8 subdiv@0.25");
eq(subdivIndex(0.5, 8), 0, "6/8 subdiv@0.5 (新显示拍归零)");
eq(subdivIndex(0.75, 8), 1, "6/8 subdiv@0.75");
eq(subdivIndex(2.75, 8), 1, "6/8 subdiv@2.75");
eq(subdivIndex(2.99, 8), 1, "6/8 subdiv@2.99 (clamp)");

/* ---------- 浮点误差边界（16 分步进累加） ---------- */
let acc = 0;
for (let i = 0; i < 11; i++) acc += 0.25; // ≈ 2.75，可能有浮点尾差
eq(integerBeat(acc, TS68), 6, "6/8 beat@累加2.75 (float-safe)");
eq(subdivIndex(acc, 8), 1, "6/8 subdiv@累加2.75 (float-safe)");
let acc2 = 0;
for (let i = 0; i < 8; i++) acc2 += 0.25; // ≈ 2.0
eq(integerBeat(acc2, TS44), 3, "4/4 beat@累加2.0 (float-safe)");

console.log(`\n${checks} checks, ${failures} failures`);
if (failures > 0) process.exit(1);
