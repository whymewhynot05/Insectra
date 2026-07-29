# Verifier v1 验收标准

场景：S1 = 4 虫 rock 混合（stylePosition 0.15 fixed）；S2 = 8 虫 bebop 高压（stylePosition 0.85 user-driven，complexity 0.9 / tension 0.75）；S3 = mixer 静音+solo（引擎级 removeCreature 反映）。
统一 128 小节、4/4、seeds = [7, 1337, 90210]。

| # | 标准 | 阈值 | 场景 | 依据 |
|---|------|------|------|------|
| 1 | 同 seed 两次运行事件序列逐字节一致；3 seeds 互异 | 全等 / 3/3 互异 | S1,S2 | §2.2 §23.1 |
| 2 | ≥70% 小节有 ≥3 声部同时发声 | ≥0.70 | S1 | §5 §11.4 |
| 3 | 鼓每小节 kick+backbeat+hat 齐全；相邻循环锚点重合率 | 齐全率≥0.8；Jaccard≥0.8 | S1 | §6.1 §8.1 |
| 4 | Rock 环境 Bass–Kick 锚点锁定率 | ≥0.5 | S1 | §6.2 跟随鼓重音 |
| 5 | 有音高音符落在当前和弦/调内比例 | ≥90% | S1（S2 报告参考值） | §8 §24.1 |
| 6 | Bass/Chord 孤立单音事件占比 | <10% | S1,S2 | §6.2 §6.3 |
| 7 | Lead 留白（无 onset 小节占比） | 20%–70% | S1,S2 | §6.4 §9.4 |
| 8 | overlay 互动改写事件占比（非 continue/新动机） | ≤30% | S1,S2 | §24.1 大多数时间发展已有动机 |
| 9 | 无重复事件（同 creature+startBeat+pitch）；无负时长；音域合法；风格/和声切换只发生在小节边界、stylePosition 每小节步长≤0.031 | 全部成立 | S1,S2 | §23.1 §8.4 |
| 10 | 8 虫场景密度治理：不出现连续数十小节 30+ onsets/bar | 最长连续 <16 小节 | S2 | §11 §23.3 |
| 11 | `npx tsc --noEmit -p tsconfig.app.json` | 退出码 0 | — | 工程约束 |

S3 附加：被 remove 的虫在淡出宽限（2 小节 +1 beat）后不再产生新事件；solo 阶段（只剩 1 虫）事件 100% 来自该虫；快照 state 正确反映 exiting→移除。
