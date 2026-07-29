
## 2026-07-25T13:55:02.589Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 34/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 71.1% / 71.9% / 75.8% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | FAIL | 3.5% (3/86) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | FAIL | 0.252 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | FAIL | 0.115 / 0.281 / 0.204 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | FAIL | 82.7% / 81.4% / 88.2% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | FAIL | 57.28% / 69.52% / 68.92% |
| C7/S1 Lead 留白 20–70% | FAIL | m2:17% / m2:15% / m2:13% |
| C8/S1 overlay 互动改写事件占比 ≤30% | FAIL | 43.8% / 43.4% / 44.3% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | FAIL | 4 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | FAIL | 4 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 88.3% / 89.3% / 87.1%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | FAIL | 61.39% / 49.35% / 62.52% |
| C7/S2 Lead 留白 20–70% | FAIL | b6:25% / b7:37% / b6:54% / b7:20% / b7:20% / b6:55% |
| C8/S2 overlay 互动改写事件占比 ≤30% | FAIL | 49.0% / 42.7% / 51.4% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | FAIL | 35 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | FAIL | 48 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | FAIL | 20 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0300 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 1 小节 / 2 小节 / 2 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 238 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T13:59:24.321Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 42/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 74.2% / 85.2% / 75.0% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | FAIL | 11.3% (12/106) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | FAIL | 0.280 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | FAIL | 0.385 / 0.516 / 0.457 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | FAIL | 83.5% / 86.8% / 81.1% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 2.61% / 1.10% / 0.98% |
| C7/S1 Lead 留白 20–70% | PASS | m2:30% / m2:29% / m2:25% |
| C8/S1 overlay 互动改写事件占比 ≤30% | FAIL | 37.2% / 38.8% / 38.8% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 85.7% / 84.6% / 84.8%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | FAIL | 1.96% / 12.28% / 5.94% |
| C7/S2 Lead 留白 20–70% | PASS | b6:34% / b7:40% / b6:45% / b7:46% / b6:43% / b7:38% |
| C8/S2 overlay 互动改写事件占比 ≤30% | FAIL | 40.3% / 34.6% / 44.4% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0300 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 1 小节 / 2 小节 / 0 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 236 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T14:03:46.178Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 44/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | FAIL | 64.1% / 66.4% / 71.9% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | FAIL | 44.9% (57/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | FAIL | 0.405 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | FAIL | 0.500 / 0.451 / 0.379 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | FAIL | 83.6% / 79.6% / 82.1% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 1.16% / 4.78% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:52% / m2:42% / m2:34% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 14.8% / 21.2% / 16.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 84.6% / 85.6% / 82.8%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 6.56% / 9.11% / 6.28% |
| C7/S2 Lead 留白 20–70% | PASS | b6:58% / b7:34% / b7:56% / b6:56% / b6:44% / b7:36% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 23.2% / 26.8% / 29.4% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0300 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 1 小节 / 1 小节 / 2 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 239 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T14:09:09.407Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 44/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | FAIL | 53.1% / 35.9% / 62.5% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | FAIL | 73.0% (92/126) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | FAIL | 0.611 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.638 / 0.671 / 0.542 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 96.3% / 98.8% / 97.0% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.27% / 0.00% / 0.29% |
| C7/S1 Lead 留白 20–70% | FAIL | m2:63% / m2:78% / m2:55% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 18.3% / 11.7% / 27.2% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 84.4% / 83.7% / 84.0%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | FAIL | 3.16% / 2.25% / 10.86% |
| C7/S2 Lead 留白 20–70% | PASS | b7:34% / b6:66% / b7:60% / b6:70% / b6:66% / b7:37% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 25.7% / 26.8% / 30.0% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0300 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 2 小节 / 2 小节 / 2 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 397 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T14:11:56.812Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 47/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | FAIL | 50.8% / 46.9% / 53.1% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 98.9% (94/95) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 1.000 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.555 / 0.700 / 0.599 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 96.9% / 98.2% / 98.0% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.13% / 0.62% |
| C7/S1 Lead 留白 20–70% | PASS | m2:37% / m2:52% / m2:30% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 26.7% / 21.1% / 25.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 86.3% / 87.3% / 87.8%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 1.85% / 6.96% / 4.21% |
| C7/S2 Lead 留白 20–70% | PASS | b6:67% / b7:38% / b6:63% / b7:20% / b6:63% / b7:25% |
| C8/S2 overlay 互动改写事件占比 ≤30% | FAIL | 30.3% / 33.8% / 34.5% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0300 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 2 小节 / 3 小节 / 2 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 389 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T14:14:50.670Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 43/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | FAIL | 59.4% / 69.5% / 54.7% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 95.0% (113/119) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | FAIL | 0.636 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | FAIL | 0.584 / 0.379 / 0.594 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 98.4% / 97.7% / 98.5% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.30% / 0.00% / 0.60% |
| C7/S1 Lead 留白 20–70% | FAIL | m2:45% / m2:16% / m2:53% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 22.3% / 22.0% / 17.1% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 88.2% / 90.0% / 87.1%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 4.43% / 2.88% / 4.88% |
| C7/S2 Lead 留白 20–70% | FAIL | b6:73% / b7:33% / b6:70% / b7:24% / b6:59% / b7:26% |
| C8/S2 overlay 互动改写事件占比 ≤30% | FAIL | 21.5% / 29.0% / 30.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0300 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 1 小节 / 4 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 379 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T14:17:23.196Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 47/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | FAIL | 64.1% / 53.1% / 54.7% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 99.0% (98/99) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 1.000 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.563 / 0.586 / 0.675 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 98.7% / 98.0% / 98.1% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:38% / m2:28% / m2:45% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 16.7% / 13.3% / 16.7% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 83.2% / 85.1% / 88.3%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 6.36% / 4.56% / 5.19% |
| C7/S2 Lead 留白 20–70% | PASS | b6:58% / b7:29% / b6:48% / b7:30% / b6:55% / b7:38% |
| C8/S2 overlay 互动改写事件占比 ≤30% | FAIL | 24.5% / 32.7% / 24.5% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0300 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 397 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T14:19:20.683Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 45/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | FAIL | 50.8% / 67.2% / 64.1% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 100.0% (109/109) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 1.000 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | FAIL | 0.429 / 0.388 / 0.388 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.5% / 98.5% / 98.2% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.17% / 0.41% / 0.41% |
| C7/S1 Lead 留白 20–70% | PASS | m2:45% / m2:30% / m2:30% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 15.8% / 20.8% / 17.2% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 86.8% / 85.3% / 87.8%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | FAIL | 6.51% / 10.51% / 7.89% |
| C7/S2 Lead 留白 20–70% | FAIL | b6:77% / b7:62% / b6:84% / b7:77% / b6:93% / b7:84% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 22.9% / 25.4% / 21.0% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0300 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 3 小节 / 2 小节 / 4 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 400 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T14:20:49.560Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 47/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | FAIL | 60.2% / 71.9% / 76.6% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 100.0% (112/112) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.995 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.698 / 0.585 / 0.522 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 98.0% / 98.7% / 97.9% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.25% / 0.83% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:43% / m2:59% / m2:23% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 19.8% / 8.5% / 16.2% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 85.3% / 89.6% / 85.5%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 4.23% / 1.30% / 4.74% |
| C7/S2 Lead 留白 20–70% | FAIL | b6:70% / b7:68% / b7:57% / b6:66% / b6:68% / b7:49% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 18.7% / 24.2% / 22.9% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0300 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 6 小节 / 2 小节 / 5 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 406 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T14:22:23.797Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 48/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 78.1% / 86.7% / 84.4% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 100.0% (109/109) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 1.000 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | FAIL | 0.500 / 0.551 / 0.432 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.8% / 98.1% / 97.9% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.40% / 4.45% / 1.22% |
| C7/S1 Lead 留白 20–70% | PASS | m2:38% / m2:39% / m2:27% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.9% / 11.3% / 18.3% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 86.9% / 86.7% / 87.4%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 6.07% / 9.26% / 3.64% |
| C7/S2 Lead 留白 20–70% | PASS | b6:45% / b7:40% / b6:49% / b7:41% / b6:50% / b7:36% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 25.5% / 25.1% / 21.3% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0300 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 8 小节 / 8 小节 / 2 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 400 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T14:23:27.164Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 48/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 78.1% / 88.3% / 84.4% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 100.0% (109/109) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 1.000 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | FAIL | 0.500 / 0.590 / 0.432 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.8% / 98.7% / 97.9% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.40% / 3.59% / 1.22% |
| C7/S1 Lead 留白 20–70% | PASS | m2:38% / m2:38% / m2:27% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.9% / 14.0% / 18.3% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 86.3% / 90.0% / 89.7%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 3.50% / 7.38% / 5.86% |
| C7/S2 Lead 留白 20–70% | PASS | b6:49% / b7:38% / b6:52% / b7:48% / b6:48% / b7:44% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 24.3% / 25.4% / 25.9% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0300 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 4 小节 / 12 小节 / 4 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 400 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T14:23:51.207Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 48/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 78.1% / 88.3% / 84.4% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 100.0% (109/109) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 1.000 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | FAIL | 0.500 / 0.590 / 0.432 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.8% / 98.7% / 97.9% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.40% / 3.59% / 1.22% |
| C7/S1 Lead 留白 20–70% | PASS | m2:38% / m2:38% / m2:27% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.9% / 14.0% / 18.3% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 86.3% / 90.0% / 89.7%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 3.50% / 7.38% / 5.86% |
| C7/S2 Lead 留白 20–70% | PASS | b6:49% / b7:38% / b6:52% / b7:48% / b6:48% / b7:44% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 24.3% / 25.4% / 25.9% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0300 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 4 小节 / 12 小节 / 4 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 400 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T14:25:22.020Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 86.7% / 71.9% / 73.4% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 97.3% (109/112) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.973 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.729 / 0.514 / 0.506 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 98.1% / 97.5% / 96.5% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.16% / 0.39% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:23% / m2:27% / m2:22% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 20.3% / 13.7% / 18.4% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 84.6% / 89.3% / 82.2%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 6.36% / 4.10% / 6.02% |
| C7/S2 Lead 留白 20–70% | PASS | b6:46% / b7:37% / b6:54% / b7:48% / b6:50% / b7:37% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 23.2% / 29.0% / 24.9% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0300 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 3 小节 / 9 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 262 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T14:25:35.896Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 86.7% / 71.9% / 73.4% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 97.3% (109/112) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.973 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.729 / 0.514 / 0.506 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 98.1% / 97.5% / 96.5% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.16% / 0.39% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:23% / m2:27% / m2:22% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 20.3% / 13.7% / 18.4% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 84.6% / 89.3% / 82.2%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 6.36% / 4.10% / 6.02% |
| C7/S2 Lead 留白 20–70% | PASS | b6:46% / b7:37% / b6:54% / b7:48% / b6:50% / b7:37% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 23.2% / 29.0% / 24.9% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0300 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 3 小节 / 9 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 262 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T14:27:44.208Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 86.7% / 71.9% / 73.4% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 97.3% (109/112) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.973 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.729 / 0.514 / 0.506 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 98.1% / 97.5% / 96.5% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.16% / 0.39% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:23% / m2:27% / m2:22% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 20.3% / 13.7% / 18.4% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 84.6% / 89.3% / 82.2%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 6.36% / 4.10% / 6.02% |
| C7/S2 Lead 留白 20–70% | PASS | b6:46% / b7:37% / b6:54% / b7:48% / b6:50% / b7:37% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 23.2% / 29.0% / 24.9% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0300 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 3 小节 / 9 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 262 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T14:33:18.267Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 39/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 94.5% / 85.2% / 88.3% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 99.2% (126/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.844 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.804 / 0.670 / 0.666 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | FAIL | 89.7% / 89.9% / 91.4% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 2.98% / 9.42% / 4.63% |
| C7/S1 Lead 留白 20–70% | FAIL | m2:7% / m2:8% / m2:12% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 19.7% / 18.2% / 18.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | FAIL | 2 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | FAIL | 4 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | FAIL | 5 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 90.2% / 92.3% / 92.9%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | FAIL | 23.86% / 37.31% / 34.03% |
| C7/S2 Lead 留白 20–70% | FAIL | b6:80% / b7:46% / b6:54% / b7:65% / b6:38% / b7:77% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 10.2% / 8.5% / 9.4% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | FAIL | 3 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | FAIL | 3 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | FAIL | 3 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 2 小节 / 2 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 355 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T14:33:59.721Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 39/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 94.5% / 85.2% / 88.3% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 99.2% (126/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.844 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.804 / 0.670 / 0.666 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | FAIL | 89.7% / 89.9% / 91.4% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 2.98% / 9.42% / 4.63% |
| C7/S1 Lead 留白 20–70% | FAIL | m2:7% / m2:8% / m2:12% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 19.7% / 18.2% / 18.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | FAIL | 2 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | FAIL | 4 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | FAIL | 5 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 90.2% / 92.3% / 92.9%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | FAIL | 23.86% / 37.31% / 34.03% |
| C7/S2 Lead 留白 20–70% | FAIL | b6:80% / b7:46% / b6:54% / b7:65% / b6:38% / b7:77% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 10.2% / 8.5% / 9.4% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | FAIL | 3 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | FAIL | 3 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | FAIL | 3 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 2 小节 / 2 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 355 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T14:46:03.386Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 40/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 85.9% / 89.8% / 90.6% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 100.0% (127/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.901 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.669 / 0.734 / 0.859 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 92.9% / 94.4% / 94.4% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 3.00% / 3.08% / 1.72% |
| C7/S1 Lead 留白 20–70% | FAIL | m2:16% / m2:12% / m2:13% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 21.4% / 10.1% / 16.0% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | FAIL | 1 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | FAIL | 2 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | FAIL | 1 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 87.4% / 91.1% / 92.9%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | FAIL | 27.82% / 35.21% / 35.54% |
| C7/S2 Lead 留白 20–70% | FAIL | b6:35% / b7:77% / b6:77% / b7:54% / b6:33% / b7:83% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 9.3% / 5.3% / 7.3% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | FAIL | 3 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | FAIL | 3 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | FAIL | 1 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 1 小节 / 2 小节 / 1 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 331 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T14:59:01.057Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 46/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 85.9% / 89.8% / 94.5% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 100.0% (127/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.901 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.666 / 0.732 / 0.790 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 92.9% / 94.4% / 95.6% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 3.00% / 3.08% / 2.74% |
| C7/S1 Lead 留白 20–70% | FAIL | m2:16% / m2:12% / m2:6% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 21.4% / 10.1% / 15.2% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 87.4% / 91.1% / 92.9%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | FAIL | 27.82% / 35.21% / 35.54% |
| C7/S2 Lead 留白 20–70% | FAIL | b6:35% / b7:77% / b6:77% / b7:54% / b6:33% / b7:83% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 9.3% / 5.3% / 7.4% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 1 小节 / 1 小节 / 1 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 331 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T15:02:27.975Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 78.1% / 82.0% / 80.5% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 95.3% (121/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.788 / 0.946 / 0.884 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 91.8% / 95.3% / 94.8% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:25% / m2:26% / m2:24% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 23.4% / 13.1% / 15.4% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 81.5% / 84.2% / 85.1%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:21% / b7:25% / b6:23% / b7:23% / b6:22% / b7:24% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 15.8% / 16.1% / 14.8% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 7 小节 / 5 小节 / 9 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 399 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T15:05:22.250Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 78.1% / 82.0% / 80.5% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 95.3% (121/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.788 / 0.946 / 0.884 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 91.8% / 95.3% / 94.8% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:25% / m2:26% / m2:24% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 23.4% / 13.1% / 15.4% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 81.3% / 82.4% / 86.3%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:27% / b7:23% / b6:26% / b7:23% / b6:25% / b7:25% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 20.4% / 17.4% / 15.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 6 小节 / 13 小节 / 15 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 399 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-25T15:05:39Z — extra seeds spot check
- 命令：npx tsx scripts/extraSeeds.ts（seeds 0,1,2,42,99,2026 × S1/S2，检查 dup/isolated/lead-silence）
- 退出码：0（6/6 PASS）

## 2026-07-26T04:49:13.830Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 78.1% / 82.0% / 80.5% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 95.3% (121/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.788 / 0.946 / 0.884 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 91.8% / 95.3% / 94.8% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:25% / m2:26% / m2:24% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 23.4% / 13.1% / 15.4% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 81.3% / 82.4% / 86.3%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:27% / b7:23% / b6:26% / b7:23% / b6:25% / b7:25% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 20.4% / 17.4% / 15.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 6 小节 / 13 小节 / 15 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 399 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T04:59:42.464Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 82.8% / 81.3% / 79.7% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 99.2% (126/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.843 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.558 / 0.682 / 0.862 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 94.5% / 94.8% / 94.7% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:27% / m2:25% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 17.5% / 13.2% / 14.2% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 82.3% / 88.9% / 82.3%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:30% / b7:26% / b6:30% / b7:23% / b6:29% / b7:23% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 18.4% / 19.3% / 17.7% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 11 小节 / 10 小节 / 11 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 355 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:03:45.576Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 48/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 90.6% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 96.9% (123/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.849 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.799 / 0.780 / 0.738 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 96.3% / 95.6% / 95.1% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:25% / m2:25% / m2:26% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 15.8% / 17.4% / 15.7% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 87.9% / 88.7% / 89.9%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:25% / b7:30% / b6:23% / b7:32% / b6:21% / b7:23% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 12.2% / 14.6% / 19.0% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | FAIL | 11 小节 / 16 小节 / 13 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 392 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:04:21.052Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 47/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 92.2% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 96.9% (123/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.821 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.841 / 0.760 / 0.795 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 95.5% / 95.3% / 96.5% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:27% / m2:24% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 20.1% / 12.4% / 22.7% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 86.7% / 88.3% / 90.9%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | FAIL | b6:30% / b7:27% / b6:20% / b7:30% / b6:30% / b7:23% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 17.0% / 18.4% / 18.7% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | FAIL | 8 小节 / 16 小节 / 11 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 392 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:06:26.147Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 93.0% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 96.9% (123/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.821 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.841 / 0.760 / 0.684 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 95.5% / 95.3% / 95.1% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:27% / m2:25% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 20.1% / 12.4% / 21.2% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 89.4% / 87.4% / 91.6%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:32% / b7:25% / b6:30% / b7:24% / b6:33% / b7:25% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 13.7% / 23.2% / 17.3% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 2 小节 / 4 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 392 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:09:37.008Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 48/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 93.0% / 93.8% / 92.2% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 100.0% (127/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | FAIL | 0.774 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.827 / 0.736 / 0.813 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 95.4% / 96.0% / 93.6% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:25% / m2:27% / m2:27% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 18.3% / 15.6% / 18.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 89.1% / 88.9% / 89.4%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:26% / b7:24% / b6:27% / b6:35% / b7:25% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 15.9% / 17.0% / 17.3% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 2 小节 / 4 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 345 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:10:09.093Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 93.0% / 93.8% / 92.2% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 100.0% (127/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.821 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.827 / 0.736 / 0.813 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 95.4% / 96.0% / 93.6% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:25% / m2:27% / m2:27% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 18.3% / 15.6% / 18.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 89.1% / 88.9% / 89.4%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:26% / b7:24% / b6:27% / b6:35% / b7:25% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 15.9% / 17.0% / 17.3% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 2 小节 / 4 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 345 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:12:08.860Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 92.2% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 80.3% (102/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.911 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.741 / 0.791 / 0.730 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 95.6% / 95.1% / 96.7% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:27% / m2:23% / m2:26% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 19.3% / 16.0% / 17.4% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 89.6% / 87.3% / 90.8%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:29% / b7:27% / b7:23% / b6:26% / b6:29% / b7:27% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 19.6% / 22.2% / 19.4% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 2 小节 / 2 小节 / 2 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 345 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:13:49.483Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 93.0% / 91.4% / 92.2% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 90.6% (115/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.825 / 0.672 / 0.809 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 96.0% / 96.5% / 96.2% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:24% / m2:26% / m2:25% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.3% / 17.0% / 16.3% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 83.6% / 88.8% / 88.7%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.12% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:33% / b7:25% / b7:25% / b6:27% / b6:26% / b7:25% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 20.7% / 18.9% / 17.0% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 3 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 206 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:16:27.986Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 93.0% / 91.4% / 92.2% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 90.6% (115/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.825 / 0.672 / 0.809 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 96.0% / 96.5% / 96.2% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:24% / m2:26% / m2:25% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.3% / 17.0% / 16.3% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 83.6% / 88.8% / 88.7%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.12% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:33% / b7:25% / b7:25% / b6:27% / b6:26% / b7:25% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 20.7% / 18.9% / 17.0% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 3 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 206 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:20:40.274Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.35× / 1.23× / 1.19× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 99.2% / 96.1% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.25拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 1 小节 / 2 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 29.4 vs 19.3 (52%) / 29.0 vs 20.5 (41%) / 25.3 vs 17.8 (42%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 1 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 26.0 → 26.4（1.4%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1729 事件，窗口=608 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.565 voices=5 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 26.0 → 25.5（1.7%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1702 事件，窗口=640 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.534 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.3 → 26.3（3.6%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1715 事件，窗口=646 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.543 voices=6 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:21:07.084Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.35× / 1.23× / 1.19× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 99.2% / 96.1% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.25拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 1 小节 / 2 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 29.4 vs 19.3 (52%) / 29.0 vs 20.5 (41%) / 25.3 vs 17.8 (42%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 1 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 26.0 → 26.4（1.4%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1729 事件，窗口=608 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.565 voices=5 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 26.0 → 25.5（1.7%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1702 事件，窗口=640 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.534 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.3 → 26.3（3.6%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1715 事件，窗口=646 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.543 voices=6 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:21:58.025Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 93.0% / 91.4% / 92.2% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 90.6% (115/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.825 / 0.672 / 0.809 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 96.0% / 96.5% / 96.2% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:24% / m2:26% / m2:25% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.3% / 17.0% / 16.3% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 83.6% / 88.8% / 88.7%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.12% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:33% / b7:25% / b7:25% / b6:27% / b6:26% / b7:25% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 20.7% / 18.9% / 17.0% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 3 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 206 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:22:14.264Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 93.0% / 91.4% / 92.2% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 90.6% (115/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.825 / 0.672 / 0.809 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 96.0% / 96.5% / 96.2% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:24% / m2:26% / m2:25% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.3% / 17.0% / 16.3% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 83.6% / 88.8% / 88.7%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.12% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:33% / b7:25% / b7:25% / b6:27% / b6:26% / b7:25% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 20.7% / 18.9% / 17.0% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 3 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 206 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:22:47.998Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 93.0% / 91.4% / 92.2% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 90.6% (115/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.825 / 0.672 / 0.809 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 96.0% / 96.5% / 96.2% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:24% / m2:26% / m2:25% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.3% / 17.0% / 16.3% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 83.6% / 88.8% / 88.7%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.12% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:33% / b7:25% / b7:25% / b6:27% / b6:26% / b7:25% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 20.7% / 18.9% / 17.0% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 3 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 206 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:23:07.913Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.35× / 1.23× / 1.19× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 99.2% / 96.1% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.25拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 1 小节 / 2 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 29.4 vs 19.3 (52%) / 29.0 vs 20.5 (41%) / 25.3 vs 17.8 (42%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 1 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 26.0 → 26.4（1.4%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1729 事件，窗口=608 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.565 voices=5 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 26.0 → 25.5（1.7%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1702 事件，窗口=640 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.534 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.3 → 26.3（3.6%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1715 事件，窗口=646 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.543 voices=6 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:31:34.116Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 93.0% / 91.4% / 92.2% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 90.6% (115/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.825 / 0.672 / 0.809 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 96.0% / 96.5% / 96.2% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:24% / m2:26% / m2:25% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.3% / 17.0% / 16.3% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 83.6% / 88.8% / 88.7%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.12% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:33% / b7:25% / b7:25% / b6:27% / b6:26% / b7:25% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 20.7% / 18.9% / 17.0% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 3 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 206 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:31:54.516Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.35× / 1.23× / 1.19× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 99.2% / 96.1% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.25拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 1 小节 / 2 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 29.4 vs 19.3 (52%) / 29.0 vs 20.5 (41%) / 25.3 vs 17.8 (42%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 1 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 26.0 → 26.4（1.4%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1729 事件，窗口=608 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.565 voices=5 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 26.0 → 25.5（1.7%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1702 事件，窗口=640 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.534 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.3 → 26.3（3.6%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1715 事件，窗口=646 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.543 voices=6 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:53:35.848Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 93.0% / 91.4% / 92.2% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 90.6% (115/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.825 / 0.672 / 0.809 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 96.0% / 96.5% / 96.2% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:24% / m2:26% / m2:25% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.3% / 17.0% / 16.3% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 83.6% / 88.8% / 88.7%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.12% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:33% / b7:25% / b7:25% / b6:27% / b6:26% / b7:25% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 20.7% / 18.9% / 17.0% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 3 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 206 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:53:56.802Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.35× / 1.23× / 1.19× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 99.2% / 96.1% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.25拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 1 小节 / 2 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 29.4 vs 19.3 (52%) / 29.0 vs 20.5 (41%) / 25.3 vs 17.8 (42%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 1 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 26.0 → 26.4（1.4%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1729 事件，窗口=608 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.565 voices=5 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 26.0 → 25.5（1.7%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1702 事件，窗口=640 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.534 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.3 → 26.3（3.6%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1715 事件，窗口=646 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.543 voices=6 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-26T05:54:10.481Z

- command: `npx tsx verifier/v3/verify.ts`
- exit code: 0
- checks: 10/10 PASS

| id | 结果 | 数值 |
|----|------|------|
| B1-1..3/4/4 4/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 64 样本全合法 |
| B1-1..3/3/4 3/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 48 样本全合法 |
| B1-1..3/6/8 6/8 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 96 样本全合法 |
| B1-4 边界：0→1 / 分子-ε→分子 / 溢出钳制 / 负→1 / 浮点拍取整 | PASS | 9 例精确相等 |
| B1-5 subdivIndex 16 分位置 0..3 | PASS | 5 例精确相等 |
| B1-6 formatBarBeatLabel(167, 2.5, 4/4) | PASS | BAR 167 · 3/4 |
| B1-7 随机 fuzz 3 拍号 × 2000 样本 | PASS | 6000/6000 合法 |
| R1 verifier v1 全绿 | PASS | exit=0 |
| R2 verifier v2 全绿 | PASS | exit=0 |
| R3 tsc --noEmit -p tsconfig.app.json | PASS | exit=0 |

## 2026-07-27T09:31:44.898Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 93.0% / 92.2% / 93.0% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 87.4% (111/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.937 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.932 / 0.837 / 0.702 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 94.4% / 95.9% / 97.5% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:27% / m2:26% / m2:26% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 14.2% / 16.3% / 20.3% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 86.0% / 86.9% / 86.8%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:27% / b7:30% / b7:27% / b6:31% / b6:29% / b7:25% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 27.5% / 18.1% / 17.9% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 3 小节 / 4 小节 / 4 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 383 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T09:36:29.740Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 1
- checks: 48/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.23× / 1.35× / 1.18× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 96.1% / 99.2% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.00拍 / 1.25拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 96.9% / 99.2% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 2 小节 / 3 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.58拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 27.3 vs 19.3 (41%) / 29.1 vs 17.8 (63%) / 27.6 vs 15.7 (76%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | FAIL | 2 只 / 1 只 / 1 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.5 → 25.5（0.2%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1648 事件，窗口=582 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.527 voices=5 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.1 → 25.5（1.6%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1658 事件，窗口=594 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.540 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.1 → 25.9（3.1%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1637 事件，窗口=618 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.546 voices=4 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T09:56:06.610Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 93.0% / 93.8% / 92.2% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 93.7% (119/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.877 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.858 / 0.851 / 0.758 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 96.4% / 96.2% / 96.5% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:24% / m2:25% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 16.8% / 13.5% / 17.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 86.9% / 86.0% / 86.3%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.53% / 0.26% |
| C7/S2 Lead 留白 20–70% | PASS | b6:33% / b7:23% / b6:30% / b7:24% / b6:27% / b7:26% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 18.9% / 23.3% / 17.6% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 4 小节 / 2 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 396 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T09:56:40.560Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.24× / 1.28× / 1.30× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 95.3% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.25拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 97.7% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 2 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 27.1 vs 22.3 (21%) / 28.1 vs 19.3 (45%) / 26.8 vs 18.0 (49%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.7 → 26.0（0.9%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1650 事件，窗口=589 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.529 voices=5 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.5 → 25.8（1.3%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1647 事件，窗口=596 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.553 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.5 → 25.5（0.1%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1619 事件，窗口=595 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.526 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:14:16.837Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 93.0% / 93.8% / 92.2% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 91.3% (116/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.929 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.766 / 0.847 / 0.782 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.0% / 96.2% / 93.4% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:25% / m2:24% / m2:24% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 14.0% / 13.6% / 15.8% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 88.1% / 87.8% / 87.1%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.58% / 0.51% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:23% / b6:32% / b7:25% / b6:29% / b7:26% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 20.3% / 19.6% / 21.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 3 小节 / 4 小节 / 2 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 396 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:14:38.341Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 1
- checks: 48/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.26× / 1.28× / 1.30× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 95.3% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.25拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 99.2% / 97.7% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 1 小节 / 2 小节 / 3 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.58拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | FAIL | 26.5 vs 22.7 (17%) / 27.1 vs 18.7 (45%) / 26.0 vs 20.3 (28%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 26.0 → 25.2（2.9%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1598 事件，窗口=595 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.551 voices=5 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.5 → 25.7（0.7%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1640 事件，窗口=603 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.484 voices=7 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.1 → 25.2（0.6%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1616 事件，窗口=605 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.560 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:14:56.726Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 93.0% / 93.8% / 92.2% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 91.3% (116/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.929 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.766 / 0.847 / 0.782 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.0% / 96.2% / 93.4% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:25% / m2:24% / m2:24% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 14.0% / 13.6% / 15.8% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 88.1% / 87.8% / 87.1%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.58% / 0.51% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:23% / b6:32% / b7:25% / b6:29% / b7:26% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 20.3% / 19.6% / 21.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 3 小节 / 4 小节 / 2 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 396 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:15:18.756Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 1
- checks: 48/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.26× / 1.28× / 1.30× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 95.3% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.25拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 99.2% / 97.7% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 1 小节 / 2 小节 / 3 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.58拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | FAIL | 26.5 vs 22.7 (17%) / 27.1 vs 18.7 (45%) / 26.0 vs 20.3 (28%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 26.0 → 25.2（2.9%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1598 事件，窗口=595 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.551 voices=5 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.5 → 25.7（0.7%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1640 事件，窗口=603 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.484 voices=7 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.1 → 25.2（0.6%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1616 事件，窗口=605 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.560 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:15:32.396Z

- command: `npx tsx verifier/v3/verify.ts`
- exit code: 1
- checks: 9/10 PASS

| id | 结果 | 数值 |
|----|------|------|
| B1-1..3/4/4 4/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 64 样本全合法 |
| B1-1..3/3/4 3/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 48 样本全合法 |
| B1-1..3/6/8 6/8 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 96 样本全合法 |
| B1-4 边界：0→1 / 分子-ε→分子 / 溢出钳制 / 负→1 / 浮点拍取整 | PASS | 9 例精确相等 |
| B1-5 subdivIndex 16 分位置 0..3 | PASS | 5 例精确相等 |
| B1-6 formatBarBeatLabel(167, 2.5, 4/4) | PASS | BAR 167 · 3/4 |
| B1-7 随机 fuzz 3 拍号 × 2000 样本 | PASS | 6000/6000 合法 |
| R1 verifier v1 全绿 | PASS | exit=0 |
| R2 verifier v2 全绿 | FAIL | exit=1 |
| R3 tsc --noEmit -p tsconfig.app.json | PASS | exit=0 |

## 2026-07-27T10:15:45.854Z

- command: `npx tsx verifier/v4/verify.ts`
- exit code: 1
- checks: 17/20 PASS

| id | 结果 | 数值 |
|----|------|------|
| D1 notices 三类互动事件 + 环形缓冲 ≤12 + id 单调 | PASS | kinds=system/section/interaction/harmony/motif-transform/motif-transfer snapMax=12 单调=true |
| D2 Motif Token 跨虫传播（含跨物种） | PASS | transfers=46 跨物种=32 载体=contour/rhythm/ending |
| D3 互动冷却：同 pair 传播间隔 ≥2 小节 | PASS | minGap=7 小节 |
| D4 Phrase Identity：动机寿命 4—16 小节（rest 顺延 ≤20） | PASS | retired=107 ≥4小节=100% 中位=16 |
| D5 每轮迭代只改变一个维度 | PASS | variations=40 kinds=contour/accent/space/rhythm-shift/inversion/density/ending |
| E1 单一 Global Tonal Context（rootPc 恒定 / mode 合法 / 每小节一条） | PASS | modes=major root恒定=true bars=128 |
| E2 自动和声探索发生 | PASS | 探索次数=14/13/7 |
| E3 Resolution Path：探索后 8 小节内回 Tonic ≥90% | PASS | 34/34 = 100% |
| E4 探索短期性：连续 exploring ≤2 小节 | PASS | max=2 小节 |
| E5 seed 可复现（tonalLog 一致） | PASS | 5541 chars 一致 |
| E6 Phrase Grammar：Ending/Opening 落和弦音 ≥60% | PASS | ending=12/20 opening=13/20 |
| E7 和声探索事件进 notices（kind=harmony） | PASS | explore=34 return=34 |
| F1 Punk Groove × Bebop Lead：lead 三连身份 + rock 鼓骨架 | PASS | lead离网格=0.302 bass=0.050 四踩=0.07 backbeat=0.98 |
| F4 身份不平均：lead ≥0.03 且 bass ≤0.02 | FAIL | lead=0.302 bass=0.050 |
| F2 House Groove × Jazz Comping：四踩 + offbeat 开镲 + 切分 comping | PASS | 四踩=1.00(95bars) openHat=351 切分=0.29 stabs=68 |
| F3 Techno Groove × Rock Riff：四踩 + rock bass 正拍 riff 身份 | PASS | 四踩=1.00 bass正拍=0.49 |
| R1 verifier v1 全绿 | PASS | exit=0 |
| R2 verifier v2 全绿 | FAIL | exit=1 |
| R3 verifier v3 全绿 | FAIL | exit=1 |
| R4 tsc --noEmit | PASS | exit=0 |

## 2026-07-27T10:17:42.554Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 1
- checks: 48/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.24× / 1.28× / 1.30× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 95.3% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.25拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 99.2% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 2 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.58拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | FAIL | 26.1 vs 22.3 (17%) / 27.5 vs 18.2 (52%) / 25.4 vs 22.0 (15%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.6 → 25.3（1.1%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1664 事件，窗口=587 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.552 voices=5 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.5 → 25.0（2.0%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1635 事件，窗口=584 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.567 voices=4 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.3 → 25.1（1.0%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1591 事件，窗口=578 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.560 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:20:38.840Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 1
- checks: 48/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.28× / 1.18× / 1.27× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 0 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | FAIL | 92.2% / 91.4% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.00拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 26.3 vs 16.7 (58%) / 26.4 vs 17.5 (51%) / 25.9 vs 18.7 (39%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.4 → 25.6（5.2%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1576 事件，窗口=591 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.511 voices=5 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.7 → 24.5（1.0%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1553 事件，窗口=564 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.512 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.2 → 24.4（0.9%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1559 事件，窗口=598 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.530 voices=6 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:22:05.944Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 1
- checks: 48/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.28× / 1.18× / 1.27× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 0 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | FAIL | 92.2% / 91.4% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.00拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 26.3 vs 16.7 (58%) / 26.4 vs 17.5 (51%) / 25.9 vs 18.7 (39%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.4 → 25.6（5.2%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1576 事件，窗口=591 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.511 voices=5 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.7 → 24.5（1.0%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1553 事件，窗口=564 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.512 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.2 → 24.4（0.9%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1559 事件，窗口=598 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.530 voices=6 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:26:01.979Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 1
- checks: 48/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.29× / 1.18× / 1.27× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 0 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | FAIL | 92.2% / 91.4% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.00拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 26.3 vs 16.7 (58%) / 26.4 vs 17.5 (51%) / 25.9 vs 18.7 (39%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.4 → 24.8（1.7%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1562 事件，窗口=571 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.576 voices=4 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.0 → 24.5（1.9%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1598 事件，窗口=588 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.528 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.2 → 24.2（0.1%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1499 事件，窗口=532 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.546 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:29:36.201Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.14× / 1.19× / 1.21× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 0 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.50拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 26.3 vs 16.7 (58%) / 26.4 vs 17.5 (51%) / 25.9 vs 18.7 (39%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.4 → 24.8（1.7%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1562 事件，窗口=571 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.576 voices=4 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.0 → 24.5（1.9%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1598 事件，窗口=588 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.528 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.2 → 24.2（0.1%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1499 事件，窗口=532 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.546 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:30:02.052Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 93.0% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 87.4% (111/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.823 / 0.841 / 0.604 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.1% / 98.0% / 96.7% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:27% / m2:26% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.9% / 9.8% / 10.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 87.2% / 87.6% / 87.5%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:27% / b6:28% / b7:25% / b7:24% / b6:33% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 19.8% / 21.4% / 15.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 4 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 340 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:30:22.743Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 93.0% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 87.4% (111/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.823 / 0.841 / 0.604 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.1% / 98.0% / 96.7% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:27% / m2:26% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.9% / 9.8% / 10.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 87.2% / 87.6% / 87.5%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:27% / b6:28% / b7:25% / b7:24% / b6:33% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 19.8% / 21.4% / 15.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 4 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 340 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:30:44.172Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.14× / 1.19× / 1.21× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 0 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.50拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 26.3 vs 16.7 (58%) / 26.4 vs 17.5 (51%) / 25.9 vs 18.7 (39%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.4 → 24.8（1.7%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1562 事件，窗口=571 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.576 voices=4 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.0 → 24.5（1.9%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1598 事件，窗口=588 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.528 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.2 → 24.2（0.1%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1499 事件，窗口=532 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.546 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:31:02.501Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 93.0% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 87.4% (111/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.823 / 0.841 / 0.604 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.1% / 98.0% / 96.7% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:27% / m2:26% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.9% / 9.8% / 10.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 87.2% / 87.6% / 87.5%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:27% / b6:28% / b7:25% / b7:24% / b6:33% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 19.8% / 21.4% / 15.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 4 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 340 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:31:23.949Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.14× / 1.19× / 1.21× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 0 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.50拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 26.3 vs 16.7 (58%) / 26.4 vs 17.5 (51%) / 25.9 vs 18.7 (39%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.4 → 24.8（1.7%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1562 事件，窗口=571 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.576 voices=4 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.0 → 24.5（1.9%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1598 事件，窗口=588 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.528 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.2 → 24.2（0.1%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1499 事件，窗口=532 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.546 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:31:37.438Z

- command: `npx tsx verifier/v3/verify.ts`
- exit code: 0
- checks: 10/10 PASS

| id | 结果 | 数值 |
|----|------|------|
| B1-1..3/4/4 4/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 64 样本全合法 |
| B1-1..3/3/4 3/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 48 样本全合法 |
| B1-1..3/6/8 6/8 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 96 样本全合法 |
| B1-4 边界：0→1 / 分子-ε→分子 / 溢出钳制 / 负→1 / 浮点拍取整 | PASS | 9 例精确相等 |
| B1-5 subdivIndex 16 分位置 0..3 | PASS | 5 例精确相等 |
| B1-6 formatBarBeatLabel(167, 2.5, 4/4) | PASS | BAR 167 · 3/4 |
| B1-7 随机 fuzz 3 拍号 × 2000 样本 | PASS | 6000/6000 合法 |
| R1 verifier v1 全绿 | PASS | exit=0 |
| R2 verifier v2 全绿 | PASS | exit=0 |
| R3 tsc --noEmit -p tsconfig.app.json | PASS | exit=0 |

## 2026-07-27T10:31:51.043Z

- command: `npx tsx verifier/v4/verify.ts`
- exit code: 0
- checks: 20/20 PASS

| id | 结果 | 数值 |
|----|------|------|
| D1 notices 三类互动事件 + 环形缓冲 ≤12 + id 单调 | PASS | kinds=system/section/interaction/harmony/motif-transform/motif-transfer snapMax=12 单调=true |
| D2 Motif Token 跨虫传播（含跨物种） | PASS | transfers=28 跨物种=20 载体=rhythm/contour/ending |
| D3 互动冷却：同 pair 传播间隔 ≥2 小节 | PASS | minGap=8 小节 |
| D4 Phrase Identity：动机寿命 4—16 小节（rest 顺延 ≤20） | PASS | retired=96 ≥4小节=100% 中位=16 |
| D5 每轮迭代只改变一个维度 | PASS | variations=35 kinds=accent/inversion/space/density/ending/contour/rhythm-shift |
| E1 单一 Global Tonal Context（rootPc 恒定 / mode 合法 / 每小节一条） | PASS | modes=major root恒定=true bars=128 |
| E2 自动和声探索发生 | PASS | 探索次数=12/6/7 |
| E3 Resolution Path：探索后 8 小节内回 Tonic ≥90% | PASS | 25/25 = 100% |
| E4 探索短期性：连续 exploring ≤2 小节 | PASS | max=2 小节 |
| E5 seed 可复现（tonalLog 一致） | PASS | 5534 chars 一致 |
| E6 Phrase Grammar：Ending/Opening 落和弦音 ≥60% | PASS | ending=12/20 opening=13/20 |
| E7 和声探索事件进 notices（kind=harmony） | PASS | explore=25 return=25 |
| F1 Punk Groove × Bebop Lead：lead 三连身份 + rock 鼓骨架 | PASS | lead离网格=0.299 bass=0.069 四踩=0.11 backbeat=0.98 |
| F4 身份不平均：lead ≥0.03 且 ≥2×bass（bass 保持直线 riff） | PASS | lead=0.299 bass=0.069 |
| F2 House Groove × Jazz Comping：四踩 + offbeat 开镲 + 切分 comping | PASS | 四踩=1.00(95bars) openHat=299 切分=0.24 stabs=45 |
| F3 Techno Groove × Rock Riff：四踩 + rock bass 正拍 riff 身份 | PASS | 四踩=1.00 bass正拍=0.49 |
| R1 verifier v1 全绿 | PASS | exit=0 |
| R2 verifier v2 全绿 | PASS | exit=0 |
| R3 verifier v3 全绿 | PASS | exit=0 |
| R4 tsc --noEmit | PASS | exit=0 |

## 2026-07-27T10:35:53.668Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 93.0% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 87.4% (111/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.823 / 0.841 / 0.604 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.1% / 98.0% / 96.7% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:27% / m2:26% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.9% / 9.8% / 10.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 87.2% / 87.6% / 87.5%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:27% / b6:28% / b7:25% / b7:24% / b6:33% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 19.8% / 21.4% / 15.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 4 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 340 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:36:15.412Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.14× / 1.19× / 1.21× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 0 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.50拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 26.3 vs 16.7 (58%) / 26.4 vs 17.5 (51%) / 25.9 vs 18.7 (39%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.4 → 24.8（1.7%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1562 事件，窗口=571 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.576 voices=4 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.0 → 24.5（1.9%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1598 事件，窗口=588 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.528 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.2 → 24.2（0.1%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1499 事件，窗口=532 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.546 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:36:33.873Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 93.0% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 87.4% (111/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.823 / 0.841 / 0.604 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.1% / 98.0% / 96.7% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:27% / m2:26% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.9% / 9.8% / 10.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 87.2% / 87.6% / 87.5%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:27% / b6:28% / b7:25% / b7:24% / b6:33% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 19.8% / 21.4% / 15.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 4 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 340 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:36:55.592Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.14× / 1.19× / 1.21× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 0 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.50拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 26.3 vs 16.7 (58%) / 26.4 vs 17.5 (51%) / 25.9 vs 18.7 (39%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.4 → 24.8（1.7%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1562 事件，窗口=571 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.576 voices=4 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.0 → 24.5（1.9%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1598 事件，窗口=588 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.528 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.2 → 24.2（0.1%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1499 事件，窗口=532 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.546 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-27T10:37:09.441Z

- command: `npx tsx verifier/v3/verify.ts`
- exit code: 0
- checks: 10/10 PASS

| id | 结果 | 数值 |
|----|------|------|
| B1-1..3/4/4 4/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 64 样本全合法 |
| B1-1..3/3/4 3/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 48 样本全合法 |
| B1-1..3/6/8 6/8 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 96 样本全合法 |
| B1-4 边界：0→1 / 分子-ε→分子 / 溢出钳制 / 负→1 / 浮点拍取整 | PASS | 9 例精确相等 |
| B1-5 subdivIndex 16 分位置 0..3 | PASS | 5 例精确相等 |
| B1-6 formatBarBeatLabel(167, 2.5, 4/4) | PASS | BAR 167 · 3/4 |
| B1-7 随机 fuzz 3 拍号 × 2000 样本 | PASS | 6000/6000 合法 |
| R1 verifier v1 全绿 | PASS | exit=0 |
| R2 verifier v2 全绿 | PASS | exit=0 |
| R3 tsc --noEmit -p tsconfig.app.json | PASS | exit=0 |

## 2026-07-27T10:37:23.016Z

- command: `npx tsx verifier/v4/verify.ts`
- exit code: 0
- checks: 20/20 PASS

| id | 结果 | 数值 |
|----|------|------|
| D1 notices 三类互动事件 + 环形缓冲 ≤12 + id 单调 | PASS | kinds=system/section/interaction/harmony/motif-transform/motif-transfer snapMax=12 单调=true |
| D2 Motif Token 跨虫传播（含跨物种） | PASS | transfers=28 跨物种=20 载体=rhythm/contour/ending |
| D3 互动冷却：同 pair 传播间隔 ≥2 小节 | PASS | minGap=8 小节 |
| D4 Phrase Identity：动机寿命 4—16 小节（rest 顺延 ≤20） | PASS | retired=96 ≥4小节=100% 中位=16 |
| D5 每轮迭代只改变一个维度 | PASS | variations=35 kinds=accent/inversion/space/density/ending/contour/rhythm-shift |
| E1 单一 Global Tonal Context（rootPc 恒定 / mode 合法 / 每小节一条） | PASS | modes=major root恒定=true bars=128 |
| E2 自动和声探索发生 | PASS | 探索次数=12/6/7 |
| E3 Resolution Path：探索后 8 小节内回 Tonic ≥90% | PASS | 25/25 = 100% |
| E4 探索短期性：连续 exploring ≤2 小节 | PASS | max=2 小节 |
| E5 seed 可复现（tonalLog 一致） | PASS | 5534 chars 一致 |
| E6 Phrase Grammar：Ending/Opening 落和弦音 ≥60% | PASS | ending=12/20 opening=13/20 |
| E7 和声探索事件进 notices（kind=harmony） | PASS | explore=25 return=25 |
| F1 Punk Groove × Bebop Lead：lead 三连身份 + rock 鼓骨架 | PASS | lead离网格=0.299 bass=0.069 四踩=0.11 backbeat=0.98 |
| F4 身份不平均：lead ≥0.03 且 ≥2×bass（bass 保持直线 riff） | PASS | lead=0.299 bass=0.069 |
| F2 House Groove × Jazz Comping：四踩 + offbeat 开镲 + 切分 comping | PASS | 四踩=1.00(95bars) openHat=299 切分=0.24 stabs=45 |
| F3 Techno Groove × Rock Riff：四踩 + rock bass 正拍 riff 身份 | PASS | 四踩=1.00 bass正拍=0.49 |
| R1 verifier v1 全绿 | PASS | exit=0 |
| R2 verifier v2 全绿 | PASS | exit=0 |
| R3 verifier v3 全绿 | PASS | exit=0 |
| R4 tsc --noEmit | PASS | exit=0 |

## 2026-07-28T01:30:50.978Z

- command: `npx tsx verifier/v4/verify.ts`
- exit code: 1
- checks: 16/20 PASS

| id | 结果 | 数值 |
|----|------|------|
| D1 notices 三类互动事件 + 环形缓冲 ≤12 + id 单调 | PASS | kinds=system/section/interaction/harmony/motif-transform/motif-transfer snapMax=12 单调=true |
| D2 Motif Token 跨虫传播（含跨物种） | PASS | transfers=28 跨物种=20 载体=rhythm/contour/ending |
| D3 互动冷却：同 pair 传播间隔 ≥2 小节 | PASS | minGap=8 小节 |
| D4 Phrase Identity：动机寿命 4—16 小节（rest 顺延 ≤20） | PASS | retired=96 ≥4小节=100% 中位=16 |
| D5 每轮迭代只改变一个维度 | PASS | variations=35 kinds=accent/inversion/space/density/ending/contour/rhythm-shift |
| E1 单一 Global Tonal Context（rootPc 恒定 / mode 合法 / 每小节一条） | PASS | modes=major root恒定=true bars=128 |
| E2 自动和声探索发生 | PASS | 探索次数=12/6/7 |
| E3 Resolution Path：探索后 8 小节内回 Tonic ≥90% | PASS | 25/25 = 100% |
| E4 探索短期性：连续 exploring ≤2 小节 | PASS | max=2 小节 |
| E5 seed 可复现（tonalLog 一致） | PASS | 5534 chars 一致 |
| E6 Phrase Grammar：Ending/Opening 落和弦音 ≥60% | PASS | ending=12/20 opening=13/20 |
| E7 和声探索事件进 notices（kind=harmony） | PASS | explore=25 return=25 |
| F1 Punk Groove × Bebop Lead：lead 三连身份 + rock 鼓骨架 | PASS | lead离网格=0.299 bass=0.069 四踩=0.11 backbeat=0.98 |
| F4 身份不平均：lead ≥0.03 且 ≥2×bass（bass 保持直线 riff） | PASS | lead=0.299 bass=0.069 |
| F2 House Groove × Jazz Comping：四踩 + offbeat 开镲 + 切分 comping | PASS | 四踩=1.00(95bars) openHat=299 切分=0.24 stabs=45 |
| F3 Techno Groove × Rock Riff：四踩 + rock bass 正拍 riff 身份 | PASS | 四踩=1.00 bass正拍=0.49 |
| R1 verifier v1 全绿 | FAIL | exit=null |
| R2 verifier v2 全绿 | FAIL | exit=null |
| R3 verifier v3 全绿 | FAIL | exit=null |
| R4 tsc --noEmit | FAIL | exit=null |

## 2026-07-28T02:12:03.511Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 48/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 93.0% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 87.4% (111/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.823 / 0.841 / 0.604 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.1% / 98.0% / 96.7% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:27% / m2:26% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.9% / 9.8% / 10.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 87.2% / 87.6% / 87.5%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:27% / b6:28% / b7:25% / b7:24% / b6:33% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 19.8% / 21.4% / 15.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 4 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 340 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | FAIL | Error: spawnSync npx ENOENT |

## 2026-07-28T02:12:10.640Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 1
- checks: 48/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.14× / 1.19× / 1.21× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 0 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.50拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 26.3 vs 16.7 (58%) / 26.4 vs 17.5 (51%) / 25.9 vs 18.7 (39%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.4 → 24.8（1.7%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1562 事件，窗口=571 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.576 voices=4 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.0 → 24.5（1.9%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1598 事件，窗口=588 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.528 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.2 → 24.2（0.1%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1499 事件，窗口=532 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.546 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | FAIL | Error: spawnSync npx ENOENT |

## 2026-07-28T02:12:11.510Z

- command: `npx tsx verifier/v3/verify.ts`
- exit code: 1
- checks: 7/10 PASS

| id | 结果 | 数值 |
|----|------|------|
| B1-1..3/4/4 4/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 64 样本全合法 |
| B1-1..3/3/4 3/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 48 样本全合法 |
| B1-1..3/6/8 6/8 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 96 样本全合法 |
| B1-4 边界：0→1 / 分子-ε→分子 / 溢出钳制 / 负→1 / 浮点拍取整 | PASS | 9 例精确相等 |
| B1-5 subdivIndex 16 分位置 0..3 | PASS | 5 例精确相等 |
| B1-6 formatBarBeatLabel(167, 2.5, 4/4) | PASS | BAR 167 · 3/4 |
| B1-7 随机 fuzz 3 拍号 × 2000 样本 | PASS | 6000/6000 合法 |
| R1 verifier v1 全绿 | FAIL | exit=null |
| R2 verifier v2 全绿 | FAIL | exit=null |
| R3 tsc --noEmit -p tsconfig.app.json | FAIL | exit=null |

## 2026-07-28T02:12:28.193Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 1
- checks: 48/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 93.0% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 87.4% (111/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.823 / 0.841 / 0.604 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.1% / 98.0% / 96.7% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:27% / m2:26% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.9% / 9.8% / 10.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 87.2% / 87.6% / 87.5%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:27% / b6:28% / b7:25% / b7:24% / b6:33% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 19.8% / 21.4% / 15.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 4 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 340 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | FAIL | Error: spawnSync npx ENOENT |

## 2026-07-28T02:12:35.542Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 1
- checks: 48/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.14× / 1.19× / 1.21× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 0 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.50拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 26.3 vs 16.7 (58%) / 26.4 vs 17.5 (51%) / 25.9 vs 18.7 (39%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.4 → 24.8（1.7%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1562 事件，窗口=571 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.576 voices=4 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.0 → 24.5（1.9%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1598 事件，窗口=588 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.528 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.2 → 24.2（0.1%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1499 事件，窗口=532 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.546 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | FAIL | Error: spawnSync npx ENOENT |

## 2026-07-28T02:12:36.242Z

- command: `npx tsx verifier/v3/verify.ts`
- exit code: 1
- checks: 7/10 PASS

| id | 结果 | 数值 |
|----|------|------|
| B1-1..3/4/4 4/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 64 样本全合法 |
| B1-1..3/3/4 3/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 48 样本全合法 |
| B1-1..3/6/8 6/8 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 96 样本全合法 |
| B1-4 边界：0→1 / 分子-ε→分子 / 溢出钳制 / 负→1 / 浮点拍取整 | PASS | 9 例精确相等 |
| B1-5 subdivIndex 16 分位置 0..3 | PASS | 5 例精确相等 |
| B1-6 formatBarBeatLabel(167, 2.5, 4/4) | PASS | BAR 167 · 3/4 |
| B1-7 随机 fuzz 3 拍号 × 2000 样本 | PASS | 6000/6000 合法 |
| R1 verifier v1 全绿 | FAIL | exit=null |
| R2 verifier v2 全绿 | FAIL | exit=null |
| R3 tsc --noEmit -p tsconfig.app.json | FAIL | exit=null |

## 2026-07-28T02:12:45.668Z

- command: `npx tsx verifier/v4/verify.ts`
- exit code: 1
- checks: 17/20 PASS

| id | 结果 | 数值 |
|----|------|------|
| D1 notices 三类互动事件 + 环形缓冲 ≤12 + id 单调 | PASS | kinds=system/section/interaction/harmony/motif-transform/motif-transfer snapMax=12 单调=true |
| D2 Motif Token 跨虫传播（含跨物种） | PASS | transfers=28 跨物种=20 载体=rhythm/contour/ending |
| D3 互动冷却：同 pair 传播间隔 ≥2 小节 | PASS | minGap=8 小节 |
| D4 Phrase Identity：动机寿命 4—16 小节（rest 顺延 ≤20） | PASS | retired=96 ≥4小节=100% 中位=16 |
| D5 每轮迭代只改变一个维度 | PASS | variations=35 kinds=accent/inversion/space/density/ending/contour/rhythm-shift |
| E1 单一 Global Tonal Context（rootPc 恒定 / mode 合法 / 每小节一条） | PASS | modes=major root恒定=true bars=128 |
| E2 自动和声探索发生 | PASS | 探索次数=12/6/7 |
| E3 Resolution Path：探索后 8 小节内回 Tonic ≥90% | PASS | 25/25 = 100% |
| E4 探索短期性：连续 exploring ≤2 小节 | PASS | max=2 小节 |
| E5 seed 可复现（tonalLog 一致） | PASS | 5534 chars 一致 |
| E6 Phrase Grammar：Ending/Opening 落和弦音 ≥60% | PASS | ending=12/20 opening=13/20 |
| E7 和声探索事件进 notices（kind=harmony） | PASS | explore=25 return=25 |
| F1 Punk Groove × Bebop Lead：lead 三连身份 + rock 鼓骨架 | PASS | lead离网格=0.299 bass=0.069 四踩=0.11 backbeat=0.98 |
| F4 身份不平均：lead ≥0.03 且 ≥2×bass（bass 保持直线 riff） | PASS | lead=0.299 bass=0.069 |
| F2 House Groove × Jazz Comping：四踩 + offbeat 开镲 + 切分 comping | PASS | 四踩=1.00(95bars) openHat=299 切分=0.24 stabs=45 |
| F3 Techno Groove × Rock Riff：四踩 + rock bass 正拍 riff 身份 | PASS | 四踩=1.00 bass正拍=0.49 |
| R1 verifier v1 全绿 | FAIL | exit=1 |
| R2 verifier v2 全绿 | FAIL | exit=1 |
| R3 verifier v3 全绿 | FAIL | exit=1 |
| R4 tsc --noEmit | PASS | exit=0 |

## 2026-07-28T02:14:31.213Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 93.0% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 87.4% (111/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.823 / 0.841 / 0.604 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.1% / 98.0% / 96.7% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:27% / m2:26% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.9% / 9.8% / 10.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 87.2% / 87.6% / 87.5%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:27% / b6:28% / b7:25% / b7:24% / b6:33% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 19.8% / 21.4% / 15.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 4 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 340 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-28T02:14:42.490Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.14× / 1.19× / 1.21× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 0 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.50拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 26.3 vs 16.7 (58%) / 26.4 vs 17.5 (51%) / 25.9 vs 18.7 (39%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.4 → 24.8（1.7%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1562 事件，窗口=571 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.576 voices=4 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.0 → 24.5（1.9%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1598 事件，窗口=588 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.528 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.2 → 24.2（0.1%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1499 事件，窗口=532 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.546 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-28T02:14:50.069Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 93.0% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 87.4% (111/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.823 / 0.841 / 0.604 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.1% / 98.0% / 96.7% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:27% / m2:26% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.9% / 9.8% / 10.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 87.2% / 87.6% / 87.5%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:27% / b6:28% / b7:25% / b7:24% / b6:33% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 19.8% / 21.4% / 15.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 4 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 340 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-28T02:14:58.702Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.14× / 1.19× / 1.21× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 0 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.50拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 26.3 vs 16.7 (58%) / 26.4 vs 17.5 (51%) / 25.9 vs 18.7 (39%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.4 → 24.8（1.7%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1562 事件，窗口=571 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.576 voices=4 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.0 → 24.5（1.9%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1598 事件，窗口=588 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.528 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.2 → 24.2（0.1%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1499 事件，窗口=532 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.546 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-28T02:15:04.837Z

- command: `npx tsx verifier/v3/verify.ts`
- exit code: 0
- checks: 10/10 PASS

| id | 结果 | 数值 |
|----|------|------|
| B1-1..3/4/4 4/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 64 样本全合法 |
| B1-1..3/3/4 3/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 48 样本全合法 |
| B1-1..3/6/8 6/8 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 96 样本全合法 |
| B1-4 边界：0→1 / 分子-ε→分子 / 溢出钳制 / 负→1 / 浮点拍取整 | PASS | 9 例精确相等 |
| B1-5 subdivIndex 16 分位置 0..3 | PASS | 5 例精确相等 |
| B1-6 formatBarBeatLabel(167, 2.5, 4/4) | PASS | BAR 167 · 3/4 |
| B1-7 随机 fuzz 3 拍号 × 2000 样本 | PASS | 6000/6000 合法 |
| R1 verifier v1 全绿 | PASS | exit=0 |
| R2 verifier v2 全绿 | PASS | exit=0 |
| R3 tsc --noEmit -p tsconfig.app.json | PASS | exit=0 |

## 2026-07-28T02:15:10.854Z

- command: `npx tsx verifier/v4/verify.ts`
- exit code: 0
- checks: 20/20 PASS

| id | 结果 | 数值 |
|----|------|------|
| D1 notices 三类互动事件 + 环形缓冲 ≤12 + id 单调 | PASS | kinds=system/section/interaction/harmony/motif-transform/motif-transfer snapMax=12 单调=true |
| D2 Motif Token 跨虫传播（含跨物种） | PASS | transfers=28 跨物种=20 载体=rhythm/contour/ending |
| D3 互动冷却：同 pair 传播间隔 ≥2 小节 | PASS | minGap=8 小节 |
| D4 Phrase Identity：动机寿命 4—16 小节（rest 顺延 ≤20） | PASS | retired=96 ≥4小节=100% 中位=16 |
| D5 每轮迭代只改变一个维度 | PASS | variations=35 kinds=accent/inversion/space/density/ending/contour/rhythm-shift |
| E1 单一 Global Tonal Context（rootPc 恒定 / mode 合法 / 每小节一条） | PASS | modes=major root恒定=true bars=128 |
| E2 自动和声探索发生 | PASS | 探索次数=12/6/7 |
| E3 Resolution Path：探索后 8 小节内回 Tonic ≥90% | PASS | 25/25 = 100% |
| E4 探索短期性：连续 exploring ≤2 小节 | PASS | max=2 小节 |
| E5 seed 可复现（tonalLog 一致） | PASS | 5534 chars 一致 |
| E6 Phrase Grammar：Ending/Opening 落和弦音 ≥60% | PASS | ending=12/20 opening=13/20 |
| E7 和声探索事件进 notices（kind=harmony） | PASS | explore=25 return=25 |
| F1 Punk Groove × Bebop Lead：lead 三连身份 + rock 鼓骨架 | PASS | lead离网格=0.299 bass=0.069 四踩=0.11 backbeat=0.98 |
| F4 身份不平均：lead ≥0.03 且 ≥2×bass（bass 保持直线 riff） | PASS | lead=0.299 bass=0.069 |
| F2 House Groove × Jazz Comping：四踩 + offbeat 开镲 + 切分 comping | PASS | 四踩=1.00(95bars) openHat=299 切分=0.24 stabs=45 |
| F3 Techno Groove × Rock Riff：四踩 + rock bass 正拍 riff 身份 | PASS | 四踩=1.00 bass正拍=0.49 |
| R1 verifier v1 全绿 | PASS | exit=0 |
| R2 verifier v2 全绿 | PASS | exit=0 |
| R3 verifier v3 全绿 | PASS | exit=0 |
| R4 tsc --noEmit | PASS | exit=0 |

## 2026-07-28T02:43:40.414Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 93.0% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 87.4% (111/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.823 / 0.841 / 0.604 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.1% / 98.0% / 96.7% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:27% / m2:26% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.9% / 9.8% / 10.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 87.2% / 87.6% / 87.5%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:27% / b6:28% / b7:25% / b7:24% / b6:33% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 19.8% / 21.4% / 15.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 4 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 340 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-28T02:43:52.275Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.14× / 1.19× / 1.21× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 0 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.50拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 26.3 vs 16.7 (58%) / 26.4 vs 17.5 (51%) / 25.9 vs 18.7 (39%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.4 → 24.8（1.7%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1562 事件，窗口=571 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.576 voices=4 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.0 → 24.5（1.9%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1598 事件，窗口=588 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.528 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.2 → 24.2（0.1%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1499 事件，窗口=532 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.546 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-28T02:43:58.990Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 93.0% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 87.4% (111/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.823 / 0.841 / 0.604 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.1% / 98.0% / 96.7% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:27% / m2:26% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.9% / 9.8% / 10.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 87.2% / 87.6% / 87.5%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:27% / b6:28% / b7:25% / b7:24% / b6:33% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 19.8% / 21.4% / 15.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 4 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 340 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-28T02:44:07.430Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.14× / 1.19× / 1.21× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 0 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.50拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 26.3 vs 16.7 (58%) / 26.4 vs 17.5 (51%) / 25.9 vs 18.7 (39%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.4 → 24.8（1.7%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1562 事件，窗口=571 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.576 voices=4 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.0 → 24.5（1.9%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1598 事件，窗口=588 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.528 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.2 → 24.2（0.1%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1499 事件，窗口=532 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.546 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-28T02:44:12.027Z

- command: `npx tsx verifier/v3/verify.ts`
- exit code: 0
- checks: 10/10 PASS

| id | 结果 | 数值 |
|----|------|------|
| B1-1..3/4/4 4/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 64 样本全合法 |
| B1-1..3/3/4 3/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 48 样本全合法 |
| B1-1..3/6/8 6/8 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 96 样本全合法 |
| B1-4 边界：0→1 / 分子-ε→分子 / 溢出钳制 / 负→1 / 浮点拍取整 | PASS | 9 例精确相等 |
| B1-5 subdivIndex 16 分位置 0..3 | PASS | 5 例精确相等 |
| B1-6 formatBarBeatLabel(167, 2.5, 4/4) | PASS | BAR 167 · 3/4 |
| B1-7 随机 fuzz 3 拍号 × 2000 样本 | PASS | 6000/6000 合法 |
| R1 verifier v1 全绿 | PASS | exit=0 |
| R2 verifier v2 全绿 | PASS | exit=0 |
| R3 tsc --noEmit -p tsconfig.app.json | PASS | exit=0 |

## 2026-07-28T02:44:16.864Z

- command: `npx tsx verifier/v4/verify.ts`
- exit code: 0
- checks: 20/20 PASS

| id | 结果 | 数值 |
|----|------|------|
| D1 notices 三类互动事件 + 环形缓冲 ≤12 + id 单调 | PASS | kinds=system/section/interaction/harmony/motif-transform/motif-transfer snapMax=12 单调=true |
| D2 Motif Token 跨虫传播（含跨物种） | PASS | transfers=28 跨物种=20 载体=rhythm/contour/ending |
| D3 互动冷却：同 pair 传播间隔 ≥2 小节 | PASS | minGap=8 小节 |
| D4 Phrase Identity：动机寿命 4—16 小节（rest 顺延 ≤20） | PASS | retired=96 ≥4小节=100% 中位=16 |
| D5 每轮迭代只改变一个维度 | PASS | variations=35 kinds=accent/inversion/space/density/ending/contour/rhythm-shift |
| E1 单一 Global Tonal Context（rootPc 恒定 / mode 合法 / 每小节一条） | PASS | modes=major root恒定=true bars=128 |
| E2 自动和声探索发生 | PASS | 探索次数=12/6/7 |
| E3 Resolution Path：探索后 8 小节内回 Tonic ≥90% | PASS | 25/25 = 100% |
| E4 探索短期性：连续 exploring ≤2 小节 | PASS | max=2 小节 |
| E5 seed 可复现（tonalLog 一致） | PASS | 5534 chars 一致 |
| E6 Phrase Grammar：Ending/Opening 落和弦音 ≥60% | PASS | ending=12/20 opening=13/20 |
| E7 和声探索事件进 notices（kind=harmony） | PASS | explore=25 return=25 |
| F1 Punk Groove × Bebop Lead：lead 三连身份 + rock 鼓骨架 | PASS | lead离网格=0.299 bass=0.069 四踩=0.11 backbeat=0.98 |
| F4 身份不平均：lead ≥0.03 且 ≥2×bass（bass 保持直线 riff） | PASS | lead=0.299 bass=0.069 |
| F2 House Groove × Jazz Comping：四踩 + offbeat 开镲 + 切分 comping | PASS | 四踩=1.00(95bars) openHat=299 切分=0.24 stabs=45 |
| F3 Techno Groove × Rock Riff：四踩 + rock bass 正拍 riff 身份 | PASS | 四踩=1.00 bass正拍=0.49 |
| R1 verifier v1 全绿 | PASS | exit=0 |
| R2 verifier v2 全绿 | PASS | exit=0 |
| R3 verifier v3 全绿 | PASS | exit=0 |
| R4 tsc --noEmit | PASS | exit=0 |

## 2026-07-28T02:48:03.480Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 93.0% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 87.4% (111/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.823 / 0.841 / 0.604 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.1% / 98.0% / 96.7% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:27% / m2:26% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.9% / 9.8% / 10.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 87.2% / 87.6% / 87.5%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:27% / b6:28% / b7:25% / b7:24% / b6:33% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 19.8% / 21.4% / 15.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 4 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 340 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-28T02:48:10.971Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.14× / 1.19× / 1.21× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 0 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.50拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 26.3 vs 16.7 (58%) / 26.4 vs 17.5 (51%) / 25.9 vs 18.7 (39%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.4 → 24.8（1.7%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1562 事件，窗口=571 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.576 voices=4 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.0 → 24.5（1.9%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1598 事件，窗口=588 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.528 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.2 → 24.2（0.1%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1499 事件，窗口=532 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.546 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-28T02:48:17.188Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 93.0% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 87.4% (111/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.823 / 0.841 / 0.604 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.1% / 98.0% / 96.7% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:27% / m2:26% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.9% / 9.8% / 10.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 87.2% / 87.6% / 87.5%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:27% / b6:28% / b7:25% / b7:24% / b6:33% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 19.8% / 21.4% / 15.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 4 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 340 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-28T02:48:24.567Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.14× / 1.19× / 1.21× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 0 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.50拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 26.3 vs 16.7 (58%) / 26.4 vs 17.5 (51%) / 25.9 vs 18.7 (39%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.4 → 24.8（1.7%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1562 事件，窗口=571 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.576 voices=4 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.0 → 24.5（1.9%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1598 事件，窗口=588 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.528 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.2 → 24.2（0.1%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1499 事件，窗口=532 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.546 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-28T02:48:29.166Z

- command: `npx tsx verifier/v3/verify.ts`
- exit code: 0
- checks: 10/10 PASS

| id | 结果 | 数值 |
|----|------|------|
| B1-1..3/4/4 4/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 64 样本全合法 |
| B1-1..3/3/4 3/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 48 样本全合法 |
| B1-1..3/6/8 6/8 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 96 样本全合法 |
| B1-4 边界：0→1 / 分子-ε→分子 / 溢出钳制 / 负→1 / 浮点拍取整 | PASS | 9 例精确相等 |
| B1-5 subdivIndex 16 分位置 0..3 | PASS | 5 例精确相等 |
| B1-6 formatBarBeatLabel(167, 2.5, 4/4) | PASS | BAR 167 · 3/4 |
| B1-7 随机 fuzz 3 拍号 × 2000 样本 | PASS | 6000/6000 合法 |
| R1 verifier v1 全绿 | PASS | exit=0 |
| R2 verifier v2 全绿 | PASS | exit=0 |
| R3 tsc --noEmit -p tsconfig.app.json | PASS | exit=0 |

## 2026-07-28T02:48:34.520Z

- command: `npx tsx verifier/v4/verify.ts`
- exit code: 0
- checks: 20/20 PASS

| id | 结果 | 数值 |
|----|------|------|
| D1 notices 三类互动事件 + 环形缓冲 ≤12 + id 单调 | PASS | kinds=system/section/interaction/harmony/motif-transform/motif-transfer snapMax=12 单调=true |
| D2 Motif Token 跨虫传播（含跨物种） | PASS | transfers=28 跨物种=20 载体=rhythm/contour/ending |
| D3 互动冷却：同 pair 传播间隔 ≥2 小节 | PASS | minGap=8 小节 |
| D4 Phrase Identity：动机寿命 4—16 小节（rest 顺延 ≤20） | PASS | retired=96 ≥4小节=100% 中位=16 |
| D5 每轮迭代只改变一个维度 | PASS | variations=35 kinds=accent/inversion/space/density/ending/contour/rhythm-shift |
| E1 单一 Global Tonal Context（rootPc 恒定 / mode 合法 / 每小节一条） | PASS | modes=major root恒定=true bars=128 |
| E2 自动和声探索发生 | PASS | 探索次数=12/6/7 |
| E3 Resolution Path：探索后 8 小节内回 Tonic ≥90% | PASS | 25/25 = 100% |
| E4 探索短期性：连续 exploring ≤2 小节 | PASS | max=2 小节 |
| E5 seed 可复现（tonalLog 一致） | PASS | 5534 chars 一致 |
| E6 Phrase Grammar：Ending/Opening 落和弦音 ≥60% | PASS | ending=12/20 opening=13/20 |
| E7 和声探索事件进 notices（kind=harmony） | PASS | explore=25 return=25 |
| F1 Punk Groove × Bebop Lead：lead 三连身份 + rock 鼓骨架 | PASS | lead离网格=0.299 bass=0.069 四踩=0.11 backbeat=0.98 |
| F4 身份不平均：lead ≥0.03 且 ≥2×bass（bass 保持直线 riff） | PASS | lead=0.299 bass=0.069 |
| F2 House Groove × Jazz Comping：四踩 + offbeat 开镲 + 切分 comping | PASS | 四踩=1.00(95bars) openHat=299 切分=0.24 stabs=45 |
| F3 Techno Groove × Rock Riff：四踩 + rock bass 正拍 riff 身份 | PASS | 四踩=1.00 bass正拍=0.49 |
| R1 verifier v1 全绿 | PASS | exit=0 |
| R2 verifier v2 全绿 | PASS | exit=0 |
| R3 verifier v3 全绿 | PASS | exit=0 |
| R4 tsc --noEmit | PASS | exit=0 |

## 2026-07-28T03:54:27.978Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 93.0% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 87.4% (111/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.823 / 0.841 / 0.604 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.1% / 98.0% / 96.7% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:27% / m2:26% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.9% / 9.8% / 10.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 87.2% / 87.6% / 87.5%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:27% / b6:28% / b7:25% / b7:24% / b6:33% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 19.8% / 21.4% / 15.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 4 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 340 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-28T03:54:39.554Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.14× / 1.19× / 1.21× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 0 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.50拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 26.3 vs 16.7 (58%) / 26.4 vs 17.5 (51%) / 25.9 vs 18.7 (39%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.4 → 24.8（1.7%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1562 事件，窗口=571 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.576 voices=4 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.0 → 24.5（1.9%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1598 事件，窗口=588 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.528 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.2 → 24.2（0.1%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1499 事件，窗口=532 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.546 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-28T03:54:50.219Z

- command: `npx tsx verifier/v1/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S1 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S1 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S1 ≥70% 小节有 ≥3 声部同时发声 | PASS | 92.2% / 92.2% / 93.0% |
| C3/S1/m0 鼓每小节 kick+backbeat+hat 齐全率 ≥0.8 | PASS | 87.4% (111/127) |
| C3/S1/m0 相邻循环锚点重合率 ≥0.8 | PASS | 0.889 |
| C4/S1 Rock 环境 Bass–Kick 锚点锁定率 ≥0.5 | PASS | 0.823 / 0.841 / 0.604 |
| C5/S1 ≥90% 有音高音符落在当前和弦/调内 | PASS | 97.1% / 98.0% / 96.7% |
| C6/S1 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S1 Lead 留白 20–70% | PASS | m2:26% / m2:27% / m2:26% |
| C8/S1 overlay 互动改写事件占比 ≤30% | PASS | 12.9% / 9.8% / 10.5% |
| C9/S1/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s0 无负时长 | PASS | 0 个 |
| C9/S1/s0 音域合法 | PASS | 0 个越界 |
| C9/S1/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s1 无负时长 | PASS | 0 个 |
| C9/S1/s1 音域合法 | PASS | 0 个越界 |
| C9/S1/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S1/s2 无负时长 | PASS | 0 个 |
| C9/S1/s2 音域合法 | PASS | 0 个越界 |
| C9/S1 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S1 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C1/S2 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S2 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/S2 ≥90% 有音高音符落在当前和弦/调内 | PASS | 87.2% / 87.6% / 87.5%（参考值，bebop 含半音趋近） |
| C6/S2 Bass/Chord 孤立单音事件占比 <10% | PASS | 0.00% / 0.00% / 0.00% |
| C7/S2 Lead 留白 20–70% | PASS | b6:31% / b7:27% / b6:28% / b7:25% / b7:24% / b6:33% |
| C8/S2 overlay 互动改写事件占比 ≤30% | PASS | 19.8% / 21.4% / 15.1% |
| C9/S2/s0 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s0 无负时长 | PASS | 0 个 |
| C9/S2/s0 音域合法 | PASS | 0 个越界 |
| C9/S2/s1 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s1 无负时长 | PASS | 0 个 |
| C9/S2/s1 音域合法 | PASS | 0 个越界 |
| C9/S2/s2 无重复事件（同 creature+startBeat+pitch） | PASS | 0 个 |
| C9/S2/s2 无负时长 | PASS | 0 个 |
| C9/S2/s2 音域合法 | PASS | 0 个越界 |
| C9/S2 小节内风格向量不变（切换只在边界） | PASS | 0 次违规 |
| C9/S2 stylePosition 每小节步长 ≤0.031（无硬切） | PASS | 0.0000 |
| C10/S2 无连续 16 小节以上 30+ onsets/bar | PASS | 4 小节 / 3 小节 / 3 小节 |
| C-S3/m2 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m3 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3/m0 静音（remove）后不再产生新事件 | PASS | 宽限后 0 个 |
| C-S3 solo 阶段事件 100% 来自 m1 | PASS | 340 个事件，非 m1 共 0 个 |
| C-S3 快照只反映存留虫（m1） | PASS | m1:active |
| C11 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-28T03:55:01.961Z

- command: `npx tsx verifier/v2/verify.ts`
- exit code: 0
- checks: 49/49 PASS

| id | 结果 | 数值 |
|----|------|------|
| C1/S4@180 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@180 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C1/S4@120 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S4@120 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C2/S4 每秒事件数 180BPM 相对 120BPM 增长 ≤1.5× | PASS | 1.14× / 1.19× / 1.21× |
| C2/S4 同时快速声部 ≤1 | PASS | 1 / 1 / 0 |
| C2/S4 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C2/S4 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.25拍 / 1.25拍 / 1.50拍 |
| C2/S4 段尾 fill 确实发生（>0 次/128 小节） | PASS | 18 / 18 / 18 |
| C1/S5 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S5 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C3/S5 同时快速声部 ≤1 | PASS | 1 / 1 / 1 |
| C3/S5 foundation（kick+snare+bass）≥95% 小节在位 | PASS | 98.4% / 98.4% / 98.4% |
| C3/S5 无连续 16 小节 30+ onsets/bar | PASS | 2 小节 / 1 小节 / 2 小节 |
| C3/S5 fill 长度 ≤0.5 小节（2 拍） | PASS | 1.75拍 / 1.75拍 / 1.75拍 |
| C1/S6 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S6 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C4/S6 Main/Variation/Solo bed 覆盖率 ≥80% | PASS | 100.0% / 100.0% / 100.0% |
| C4/S6 bed 事件 ≥3 个不同音高 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6 bed 根音与 Harmony Plan 当前 slot 一致 | PASS | 0 违规 / 0 违规 / 0 违规 |
| C4/S6b 高复杂度场景 bed 覆盖率仍 ≥80%（不被密度治理删除） | PASS | 100.0% / 100.0% / 100.0% |
| C1/E seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/E 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C5/E Main 与 Break 平均 onsets/bar 差 ≥20% | PASS | 26.3 vs 16.7 (58%) / 26.4 vs 17.5 (51%) / 25.9 vs 18.7 (39%) |
| C5/E 主导轮换仍发生（≥2 只主导虫，≥2/3 seeds） | PASS | 2 只 / 2 只 / 2 只 |
| C1/S8 seed=7 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=1337 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 seed=90210 同 seed 两次逐字节一致 | PASS | 一致 |
| C1/S8 3 seeds 事件序列互异 | PASS | 3/3 互异 |
| C6/S8/s0 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.4 → 24.8（1.7%） |
| C6/S8/s0 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1562 事件，窗口=571 |
| C6/S8/s0 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.576 voices=4 |
| C6/S8/s1 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 25.0 → 24.5（1.9%） |
| C6/S8/s1 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1598 事件，窗口=588 |
| C6/S8/s1 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.528 voices=5 |
| C6/S8/s2 前后 256 小节 onsets/bar 均值差 <30%（无漂移） | PASS | 24.2 → 24.2（0.1%） |
| C6/S8/s2 最后 64 小节仍有事件且 24 小节缓冲有界（pending 不发散） | PASS | tail=1499 事件，窗口=532 |
| C6/S8/s2 末态快照稳定（stability∈[0,1]，activeVoiceCount≤8） | PASS | stability=0.546 voices=5 |
| C7 tsc --noEmit -p tsconfig.app.json | PASS | exit 0 |

## 2026-07-28T03:55:08.719Z

- command: `npx tsx verifier/v3/verify.ts`
- exit code: 0
- checks: 10/10 PASS

| id | 结果 | 数值 |
|----|------|------|
| B1-1..3/4/4 4/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 64 样本全合法 |
| B1-1..3/3/4 3/4 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 48 样本全合法 |
| B1-1..3/6/8 6/8 全拍 1/16 扫描输出整数拍且钳制合法 | PASS | 96 样本全合法 |
| B1-4 边界：0→1 / 分子-ε→分子 / 溢出钳制 / 负→1 / 浮点拍取整 | PASS | 9 例精确相等 |
| B1-5 subdivIndex 16 分位置 0..3 | PASS | 5 例精确相等 |
| B1-6 formatBarBeatLabel(167, 2.5, 4/4) | PASS | BAR 167 · 3/4 |
| B1-7 随机 fuzz 3 拍号 × 2000 样本 | PASS | 6000/6000 合法 |
| R1 verifier v1 全绿 | PASS | exit=0 |
| R2 verifier v2 全绿 | PASS | exit=0 |
| R3 tsc --noEmit -p tsconfig.app.json | PASS | exit=0 |

## 2026-07-28T03:55:16.332Z

- command: `npx tsx verifier/v4/verify.ts`
- exit code: 0
- checks: 20/20 PASS

| id | 结果 | 数值 |
|----|------|------|
| D1 notices 三类互动事件 + 环形缓冲 ≤12 + id 单调 | PASS | kinds=system/section/interaction/harmony/motif-transform/motif-transfer snapMax=12 单调=true |
| D2 Motif Token 跨虫传播（含跨物种） | PASS | transfers=28 跨物种=20 载体=rhythm/contour/ending |
| D3 互动冷却：同 pair 传播间隔 ≥2 小节 | PASS | minGap=8 小节 |
| D4 Phrase Identity：动机寿命 4—16 小节（rest 顺延 ≤20） | PASS | retired=96 ≥4小节=100% 中位=16 |
| D5 每轮迭代只改变一个维度 | PASS | variations=35 kinds=accent/inversion/space/density/ending/contour/rhythm-shift |
| E1 单一 Global Tonal Context（rootPc 恒定 / mode 合法 / 每小节一条） | PASS | modes=major root恒定=true bars=128 |
| E2 自动和声探索发生 | PASS | 探索次数=12/6/7 |
| E3 Resolution Path：探索后 8 小节内回 Tonic ≥90% | PASS | 25/25 = 100% |
| E4 探索短期性：连续 exploring ≤2 小节 | PASS | max=2 小节 |
| E5 seed 可复现（tonalLog 一致） | PASS | 5534 chars 一致 |
| E6 Phrase Grammar：Ending/Opening 落和弦音 ≥60% | PASS | ending=12/20 opening=13/20 |
| E7 和声探索事件进 notices（kind=harmony） | PASS | explore=25 return=25 |
| F1 Punk Groove × Bebop Lead：lead 三连身份 + rock 鼓骨架 | PASS | lead离网格=0.299 bass=0.069 四踩=0.11 backbeat=0.98 |
| F4 身份不平均：lead ≥0.03 且 ≥2×bass（bass 保持直线 riff） | PASS | lead=0.299 bass=0.069 |
| F2 House Groove × Jazz Comping：四踩 + offbeat 开镲 + 切分 comping | PASS | 四踩=1.00(95bars) openHat=299 切分=0.24 stabs=45 |
| F3 Techno Groove × Rock Riff：四踩 + rock bass 正拍 riff 身份 | PASS | 四踩=1.00 bass正拍=0.49 |
| R1 verifier v1 全绿 | PASS | exit=0 |
| R2 verifier v2 全绿 | PASS | exit=0 |
| R3 verifier v3 全绿 | PASS | exit=0 |
| R4 tsc --noEmit | PASS | exit=0 |
