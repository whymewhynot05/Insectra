# Verifier v4 — 阶段 D/E/F 验收标准（动机与互动 / 调式与和声探索 / 多风格融合）

运行：`npx tsx verifier/v4/verify.ts`（含 v1/v2/v3 全量回归）

对应方案条款：§15 Motif Token、§16 互动稀疏化与冷却、§17 Phrase Identity、
§18 Global Tonal Context、§19 多风格融合层、§23 Verifier 扩展。

## D：互动与迭代（§15-§17）
| id | 检查项 | 阈值 |
|----|--------|------|
| D1 | notices 环形缓冲 ≤12 且 id 单调；三类互动事件均有记录 | motif-transfer / motif-transform / interaction 均 >0 |
| D2 | Motif Token 跨虫传播（128 小节 × 3 种子合计） | ≥6 次，且 ≥1 次跨物种（Rhythm/Contour/Ending Transfer） |
| D3 | 互动冷却：同一有序 pair 的连续传播间隔 | ≥2 小节 |
| D4 | Phrase Identity：核心动机寿命 | 退役动机 ≥90% 存活 ≥4 小节；中位寿命 ≤20 小节 |
| D5 | 每轮迭代只改变一个维度 | variationLog 非空且 kind ∈ 7 种合法维度 |

## E：Tonal Context 与自动和声探索（§18）
| id | 检查项 | 阈值 |
|----|--------|------|
| E1 | 同一时间只存在一个 Global Tonal Context | 每小节 1 条 tonalLog；rootPc 全程恒定；mode ∈ 4 种调式 |
| E2 | 自动和声探索发生 | 128 小节内 exploring 小节 >0（3 种子合计 ≥3 次探索） |
| E3 | Resolution Path：探索后可靠回 Tonic | 探索起点后 8 小节内回到 tonic 的比例 ≥90% |
| E4 | 探索短期性（maxModalColorBars） | 连续 exploring ≤2 小节 |
| E5 | seed 可复现 | 同种子两次运行 tonalLog 完全一致 |
| E6 | Phrase Grammar：Opening/Ending 音高功能 | ending 末音 ≥60% 落和弦音；opening 首音 ≥60% 落和弦音 |
| E7 | 和声探索事件进 notices | kind="harmony" >0，且 explore 后出现"回到 Tonic" |

## F：多风格融合（§19 三个标杆组合）
| id | 检查项 | 阈值 |
|----|--------|------|
| F1 | Punk Groove × Bebop Lead | lead 离四分网格率 ≥ bass + 0.04（bebop 三连身份）；鼓非四踩且 backbeat 覆盖 ≥60% 小节 |
| F2 | House Groove × Jazz Comping | 四踩小节 ≥90%；offbeat 开镲 ≥1/小节；jazz chord 切分 stab 率 ≥12% |
| F3 | Techno Groove × Rock Riff | 四踩小节 ≥85%；rock bass 正拍率 ≥0.4（riff 身份，非 walking） |
| F4 | 身份不平均：同环境中不同原生风格可区分 | F1 中 lead 离网格率 ≥0.03 且 ≥2×bass |

## R：回归
| id | 检查项 |
|----|--------|
| R1 | verifier v1 全绿 |
| R2 | verifier v2 全绿 |
| R3 | verifier v3 全绿 |
| R4 | tsc --noEmit -p tsconfig.app.json |
