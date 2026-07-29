# Verifier v3 — 验收标准（整数拍读数 + 引擎回归）

对应任务：BAR:BEAT 读数整数拍修复 + 舞台视觉整改（feat-stage2）。
舞台视觉为渲染层改动，无声验收聚焦可测部分：读数纯函数 + 引擎零回归。

## B1：整数拍格式化（`src/lib/beat.ts` 单测）

| id | 标准 | 阈值 |
|----|------|------|
| B1-1 | `integerBeat(beatInBar, ts)`：任意浮点输入输出整数拍 | 1 ≤ 拍 ≤ 拍号分子 |
| B1-2 | `formatBeatLabel` 输出 `N/M` 形式，N 为整数、M=拍号分子 | 正则 `^([1-9]\d*)/M$` 且 N≤M |
| B1-3 | 覆盖 4/4、3/4、6/8：全拍范围扫描（0..分子，步进 1/16）全部合法 | 100% |
| B1-4 | 边界：`beatInBar=0`→1；`分子-0.001`→分子；`分子`（溢出）→钳制到分子；负数→1 | 精确相等 |
| B1-5 | 16 分指示：`subdivIndex(3.0)=0 / 3.25=1 / 3.5=2 / 3.75=3` | 精确相等 |
| B1-6 | 完整读数：`formatBarBeatLabel(167, 2.5, [4,4])` → `BAR 167 · 3/4` | 精确相等 |
| B1-7 | 随机 fuzz：3 拍号 × 2000 随机浮点（-1..分子+1）全部合法 | 100% |

## R：引擎回归（不许破坏）

| id | 标准 | 阈值 |
|----|------|------|
| R1 | `npx tsx verifier/v1/verify.ts` | exit code 0 |
| R2 | `npx tsx verifier/v2/verify.ts` | exit code 0 |
| R3 | `npx tsc --noEmit -p tsconfig.app.json` | exit code 0 |
