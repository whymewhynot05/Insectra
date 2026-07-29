# Verifier v2 — 阶段 A-C 验收标准（听感核心）

对应《下一阶段综合优化方案》§3—§14 + §21，场景见 §23。
执行器：`npx tsx verifier/v2/verify.ts`（复用 `verifier/common/harness.ts` 场景工具）。
所有场景 128 小节（S8 为 512 小节）× 3 seeds（7 / 1337 / 90210），退出码 0 = 全绿。

## 场景

| 场景 | 配置 |
|------|------|
| S4 | 4 虫 rock（drum/bass/chord/lead）@180 BPM，基线 @120 BPM 同 seed 对比 |
| S5 | 8 虫混合（2 drum/2 bass/2 chord/2 lead）@180 BPM |
| S6 | 和声铺底（drum/bass + 双 chord + lead）@160 BPM；S6b = 8 虫 complexity 0.95 高压 |
| E  | 8 虫 @120 BPM 固定风格位（段落能量 + 主导轮换） |
| S8 | 8 虫 @150 BPM auto-breathe，512 小节长跑 |

## 检查项

### C1 可复现（每场景）
- 同 seed 两次运行事件+关系流逐字节一致（含 S4@180 / S4@120 / S5 / S6 / E / S8 全部新场景）；
- 3 seeds 事件序列互异。

### C2 S4 高 BPM 稳定（§3/§6/§7/§8）
- 每秒事件数：180 BPM 相对 120 BPM 基线增长 ≤1.5×；
- 同时快速声部（≥8 音/小节持续 4 小节）≤1；
- foundation（kick+snare+bass）≥95% 小节在位；
- fill 长度 ≤0.5 小节（2 拍，fill 起点到小节末鼓事件跨度）；
- 段尾 fill 确实发生（>0 次/128 小节）。

### C3 S5 高 BPM 高压（§3/§6/§7）
- 同时快速声部 ≤1；
- foundation ≥95% 小节在位；
- 无连续 16 小节 30+ onsets/bar；
- fill 长度 ≤0.5 小节。

### C4 S6 和声铺底（§10—§13）
- Main/Variation/Solo 段 bed 覆盖率 ≥80%（每小节有 bed 事件，Break/Intro 豁免）；
- bed 事件 ≥3 个不同音高；
- bed voicing 音高集合含 Harmony Plan 当前 slot 根音 pc（换和弦一致）；
- S6b 高复杂度场景 bed 覆盖率仍 ≥80%（bed 属 foundation，不被密度治理删除）。

### C5 段落能量（§14）+ 主导轮换
- 同 seed 下 Main 与 Break 平均 onsets/bar 差 ≥20%；
- 主导轮换仍发生：≥2 只不同主导虫（≥2/3 seeds）。

### C6 S8 长时间稳定（512 小节）
- 前 256 vs 后 256 小节 onsets/bar 均值差 <30%（事件统计无漂移）；
- 最后 64 小节仍有事件，24 小节缓冲窗口有界（pendingEvents 不发散）；
- 末态快照 stability∈[0,1]、activeVoiceCount≤8（状态不发散）。

### C7 类型检查
- `npx tsc --noEmit -p tsconfig.app.json` exit 0。
