# Pixel Jam Bugs — Verifier

无声验收套件：对 `src/engine` 的规则驱动 Jam 核心做可复现的统计验收（方案 §23）。

## 运行

```bash
npx tsx verifier/v1/verify.ts   # v1：乐队感基础验收（50 项）
npx tsx verifier/v2/verify.ts   # v2：阶段 A-C 听感核心验收（53 项）
npx tsx verifier/v3/verify.ts   # v3：整数拍读数单测 + v1/v2 回归
npx tsx verifier/v4/verify.ts   # v4：阶段 D/E/F（动机传播 / 调式和声探索 / 多风格融合）+ 全量回归
```

- 退出码 0 = 全部标准通过；1 = 有 FAIL。
- 每次运行自动把「时间戳 / 命令 / 退出码 / 关键数值」追加到 `verifier/runs/history.md`（含失败记录）。

## 结构

- `common/harness.ts` — v1/v2 共享场景工具（乐队构造 / runJam / 签名 / 统计口径）
- `v1/criteria.md` — v1 验收标准（11 条，含阈值与依据章节）
- `v1/verify.ts` — 执行器：128 小节 × 3 seeds × 3 场景（4 虫 rock 混合 / 8 虫 bebop 高压 / mixer 静音+solo）
- `v2/criteria.md` — v2 验收标准（阶段 A-C：高 BPM 稳定 / Harmony Bed / 段落能量 / 512 小节长跑）
- `v2/verify.ts` — 执行器：S4（4 虫 rock @180 vs @120 基线）/ S5（8 虫 @180）/ S6（和声铺底 @160）/ E（段落能量+主导轮换）/ S8（512 小节稳定）
- `v3/verify.ts` — 整数拍读数（src/lib/beat）+ v1/v2/tsc 回归
- `v4/criteria.md` — v4 验收标准（§15-§19：Motif Token / 冷却 / Phrase Identity / Tonal Context / 风格融合）
- `v4/verify.ts` — 执行器：D（notices/传播/冷却/动机寿命/单维度变奏）/ E（调式/探索/回归 Tonic/Phrase Grammar）/ F（三个标杆组合）/ R（v1-v3+tsc 回归）
- `runs/` — 历史运行记录
