# Insectra 统一 Jam 事件、舞台投影、关系成长与故事总结方案

> 状态：设计方案
> 适用范围：现有 Web 前端、Jam Core、舞台 UI、关系反馈、Seed 复现
> 不包含：Windows 原生 MIDI 接入、Electron/原生桌面、AI 文本生成
> 核心原则：**一次音乐事实，一个已提交 `JamEvent`，多个只读投影。**

---

## 1. 结论

原始方案方向正确，但不能直接在现有项目旁边再增加一套独立 `JamEventBus`。

Insectra 当前已经存在三条相关数据流：

1. `MusicalEvent`：音符、起拍、时值、力度等实际演奏数据，是音频调度与 MIDI 导出的事实源。
2. `RelationshipEvent`：回应、改写、打断、接管等实时关系提示，目前主要驱动气泡和关系线。
3. `JamNotice`：动机传播、互动、段落、和声和系统提示，目前同时驱动 Feed 与部分舞台反馈。

其中 `RelationshipEvent` 与 `JamNotice` 已经出现语义重复。例如同一次动机传播会同时调用 `pushRel()` 和 `pushNotice()`；普通互动也会同时生成关系事件和通知。继续在旁边增加第四条 `JamEvent` 流，会进一步增加重复、不同步和回放歧义。

因此推荐的最终结构是：

```text
Interaction Resolver
        │
        ▼
InteractionDecision          内部决策，不向 UI 暴露
        │ 到达 effectiveBeat
        ▼
Music Commit                 真正修改乐句并进入调度
        │
        ▼
Committed JamEvent           已经发生的语义事实
   ├── Relationship Reducer  累积关系
   ├── JamEventLog           保存历史
   ├── Stage Projector       生成舞台提示
   ├── Feed Projector        生成双语动态
   └── Story Summarizer      生成乐队故事
```

`MusicalEvent` 不被 `JamEvent` 替代。前者回答“具体播放了哪些音”，后者回答“这些虫子之间发生了什么”。

---

## 2. 目标与非目标

### 2.1 目标

- 让舞台、关系、Feed、故事和复现使用同一个语义事实源。
- 明确区分“引擎做出了决定”和“音乐变化真正生效”。
- 保持相同 seed、相同版本、相同乐队配置下结果可复现。
- 让用户能看懂节奏锁定、动机传播、回答、打断、主奏交接和和声回归。
- 避免 UI 重新分析 MIDI 或推断音乐行为。
- 在不引入 AI 文本模型的情况下生成可靠的 Jam 故事。
- 保持事件和关系数据有界，满足 512 小节长时间运行要求。

### 2.2 非目标

- 不做通用消息中间件或跨进程事件总线。
- 不让动画回调反向控制 Jam Core。
- 不让关系系统直接生成或改写音符。
- 不用 `JamEvent` 保存完整 MIDI、音频或动画帧。
- 不在第一阶段实现完整音乐回放播放器。
- 不增加 Windows MIDI 设置 UI 或原生桌面能力。

---

## 3. 当前实现盘点

### 3.1 `MusicalEvent`：应当保留

当前位置：`src/engine/types.ts`

当前字段包括：

- `creatureId`
- `midiNotes`
- `startBeat`
- `durationBeats`
- `velocity`
- `motifId`
- `sourceMotifId`
- `interaction`

它被调度器转换为 `PerformanceEvent` 并交给音频后端，同时服务 MIDI/WAV 导出。这是精确音乐事实，不应被故事型事件替代。

### 3.2 `RelationshipEvent`：功能正确，但与通知重复

当前位置：`src/engine/types.ts`

当前类型包括：

```text
listen
respond
imitate
rewrite
take-over
interrupt
resist-environment
push-style
```

它通过 `pendingRel` 在合法拍点释放，进入 `EngineMemory.relationship`，并由 `jamStore.handleFrame()` 转换为气泡。

优点：

- 已经跟随引擎拍点释放。
- 不依赖 React 动画时间决定音乐事实。
- 有短期滚动内存，可供近期行为读取。

问题：

- `label` 是展示文本，不是稳定的结构化证据。
- 部分事件缺少目标虫。
- 同一音乐互动还会额外生成 `JamNotice`。
- 无法直接支持关系 Reducer 和可靠故事总结。

### 3.3 `JamNotice`：已经是统一事件的雏形

当前位置：`src/engine/types.ts`、`src/engine/index.ts`

当前类型：

```text
motif-transfer
motif-transform
interaction
section
harmony
system
```

当前行为：

- `pushNotice()` 生成单调递增 ID。
- 快照保留最近 12 条。
- `noticeLog` 保留最近 256 条。
- Feed 读取通知。
- StageCanvas 读取通知，并对 `motif-transfer` 绘制传播线和目标高亮。

主要缺陷：

- `beat` 表示创建时刻还是生效时刻并不明确。
- `text/textEn` 在引擎内生成，展示与事实耦合。
- 只有通用 `kind`，无法区分 answer、interrupt、takeover 等具体互动。
- 动机证据、变换维度和结果动机未进入通知。
- 和 `RelationshipEvent` 构成两个事实源。

### 3.4 Motif Token 已经可以直接复用

当前位置：`src/engine/motifToken.ts`

现有 `MotifToken` 已包含：

- `rhythmShape`
- `pitchContour`
- `accentShape`
- `endingShape`
- `sourceCreatureId`
- `generation`

不需要再创建第二份独立 `MotifFingerprint` 算法。事件证据应引用或裁剪现有 Token，而不是重新分析生成后的 MIDI。

### 3.5 当前时间链路

当前调度器使用 Tone Transport，每 16 分音符调用一次 `engine.advance(beat)`：

```text
Tone Transport
→ engine.advance(currentBeat)
→ 返回到期 MusicalEvent / RelationshipEvent
→ 音频按 transport tick 调度
→ onFrame 处理实时关系反馈
→ 每约 250ms 写回一次 JamSnapshot
```

因此精确舞台事件不能只等待 4Hz `JamSnapshot`，否则最坏会比音乐晚约 250ms。统一事件应像当前 `RelationshipEvent` 一样，在 `JamFrame` 中于 `effectiveBeat` 到期时释放；快照中的最近事件仅用于 Feed、断线恢复和低频 UI。

---

## 4. 核心领域模型

## 4.1 内部决策：`InteractionDecision`

决策对象表示“引擎准备在未来某个合法边界执行什么”。它不是用户可见事实，也不进入故事日志。

```ts
export type InteractionDecisionType =
  | "rhythm-lock"
  | "motif-transfer"
  | "phrase-answer"
  | "phrase-interrupt"
  | "lead-takeover"
  | "lead-handoff"
  | "harmony-tension"
  | "harmony-return";

export interface InteractionDecision {
  id: string;
  type: InteractionDecisionType;

  decisionBeat: number;
  effectiveBeat: number;

  sourceCreatureId?: string;
  targetCreatureId?: string;

  operation: InteractionOperation;
  rngStream: string;
}
```

边界：

- Resolver 可以创建或放弃 Decision。
- Decision 必须先成功生成音乐结果，才能提交为 `JamEvent`。
- 被冷却、配额、离场或空乐句取消的 Decision 不得出现在舞台和故事中。

## 4.2 已提交事实：`JamEvent`

不要使用一个充满可选字段的巨大接口。推荐使用带判别字段的联合类型。

```ts
export interface JamEventBase {
  id: number;
  schemaVersion: 1;

  type: JamEventType;
  effectiveBeat: number;

  sourceCreatureId?: string;
  targetCreatureId?: string;

  strength: number; // 0..1
  causeEventId?: number;
}
```

第一版事件类型：

```ts
export type JamEventType =
  | "rhythm-lock"
  | "motif-transfer"
  | "motif-transform"
  | "phrase-answer"
  | "phrase-interrupt"
  | "lead-takeover"
  | "lead-handoff"
  | "harmony-tension"
  | "harmony-return"
  | "section-change"
  | "creature-enter"
  | "creature-exit"
  | "system-change";
```

### 动机传播

```ts
export interface MotifTransferJamEvent extends JamEventBase {
  type: "motif-transfer";
  sourceCreatureId: string;
  targetCreatureId: string;

  evidence: {
    sourceMotifId: string;
    resultMotifId: string;
    transferKind: "rhythm" | "contour" | "ending";
    retainedDimensions: Array<
      "rhythm" | "contour" | "accent" | "ending"
    >;
    changedDimensions: Array<
      "rhythm" | "contour" | "accent" | "ending"
    >;
    sourceTokenPreview: MotifTokenPreview;
    resultTokenPreview: MotifTokenPreview;
  };
}
```

`MotifTokenPreview` 只保存舞台需要的最多 8 个量化点，不复制完整音符：

```ts
export interface MotifTokenPreview {
  rhythm: number[];
  contour: Array<-1 | 0 | 1>;
  accents: Array<0 | 1>;
}
```

### 回答、打断和接管

```ts
export interface PhraseInteractionJamEvent extends JamEventBase {
  type:
    | "phrase-answer"
    | "phrase-interrupt"
    | "lead-takeover"
    | "lead-handoff";

  sourceCreatureId: string;
  targetCreatureId: string;

  evidence: {
    sourceMotifId?: string;
    resultMotifId?: string;
    changedDimensions: Array<
      "rhythm" | "contour" | "ending" | "accent" | "density" | "role"
    >;
    previousLeadCreatureId?: string;
    nextLeadCreatureId?: string;
  };
}
```

### 和声与段落

全局事件不强制拥有 `sourceCreatureId`：

```ts
export interface HarmonyJamEvent extends JamEventBase {
  type: "harmony-tension" | "harmony-return";

  evidence: {
    functionBefore: string;
    functionAfter: string;
    mode: string;
    rootPitchClass: number;
    tensionBefore: number;
    tensionAfter: number;
  };
}
```

```ts
export interface SectionChangeJamEvent extends JamEventBase {
  type: "section-change";

  evidence: {
    previousSection: string;
    nextSection: string;
    leadCreatureId?: string;
  };
}
```

---

## 5. 时间语义

## 5.1 唯一持久化时间：绝对 Beat

持久化事件只使用：

```ts
decisionBeat: number;  // 仅 Decision
effectiveBeat: number; // JamEvent 的唯一音乐时间真值
```

不要同时持久化 `bar`、`beatInBar` 和 `effectiveAudioTime`。

- `bar/beatInBar` 根据当时拍号换算。
- `effectiveAudioTime` 属于当前 AudioContext，只在运行时存在。
- BPM 改变不会改变事件在音乐时间线中的 `effectiveBeat`。

## 5.2 提交规则

```text
Resolver 在 beat 15.5 做出决定
→ Decision.effectiveBeat = 16
→ 引擎成功生成从 beat 16 开始的新乐句
→ advance(16) 时提交 JamEvent
→ 同一帧释放相应 MusicalEvent 和 JamEvent
→ 音频与舞台同时响应
```

不得在 `decisionBeat` 立刻切换聚光灯。

## 5.3 `JamFrame` 与 `JamSnapshot`

推荐扩展：

```ts
export interface JamFrame {
  beat: number;
  musicalEvents: MusicalEvent[];
  jamEvents: JamEvent[];
  environmentState: EnvironmentState;
  layerAssignments: Record<string, Layer>;
  stabilityMetrics: StabilityMetrics;
}
```

```ts
export interface JamSnapshot {
  // 其他现有字段保持不变
  recentJamEvents: JamEvent[]; // 最近 12 条
}
```

用途：

- `JamFrame.jamEvents`：精确舞台触发、关系提交。
- `JamSnapshot.recentJamEvents`：Feed、恢复、低频界面。
- `JamSessionLog.events`：故事、导出和视觉回放。

---

## 6. 事件提交与数据流

推荐使用同步 `commitJamEvent()`，不引入异步 EventBus：

```ts
function commitJamEvent(event: JamEvent): void {
  relationshipGraph = reduceRelationshipGraph(relationshipGraph, event);

  recentJamEvents.push(event);
  trimTo(recentJamEvents, 12);

  sessionJamEvents.push(event);
  trimSessionLog(sessionJamEvents);

  pendingFrameJamEvents.push(event);
}
```

约束：

- 只允许 Jam Core 调用 `commitJamEvent()`。
- Reducer、日志和帧输出在同一同步事务内更新。
- Stage、Feed 和 Story 只能读取事件，不能重新提交。
- `text/textEn` 不存入事实事件，由 Feed/Story Projector 根据事件生成。

不推荐：

```text
JamEventBus.subscribe(...)
setTimeout(...)
React effect 再更新关系
动画结束回调通知引擎
```

这些做法会让执行顺序依赖 UI 生命周期，破坏可复现性。

---

## 7. 关系系统

## 7.1 使用有向边

`following` 与 `avoidance` 具有方向：

```text
Bass following Drum
不等于
Drum following Bass
```

推荐：

```ts
export interface DirectedRelationshipState {
  sourceCreatureId: string;
  targetCreatureId: string;

  affinity: number;
  rivalry: number;
  following: number;
  avoidance: number;

  interactionCount: number;
  lastInteractionBeat: number;
}
```

所有数值限制在 `0..1`。8 只虫最多 56 条有向边，数据量可以接受。

## 7.2 Reducer 只消费已提交事件

初始建议值：

| 事件 | affinity | rivalry | following | avoidance |
|---|---:|---:|---:|---:|
| rhythm-lock | +0.04 | 0 | +0.05 | -0.01 |
| motif-transfer | +0.03 | 0 | +0.04 | 0 |
| phrase-answer | +0.03 | -0.01 | +0.02 | -0.01 |
| phrase-interrupt | -0.01 | +0.05 | 0 | +0.01 |
| lead-takeover | 0 | +0.07 | 0 | +0.02 |
| lead-handoff | +0.04 | -0.02 | +0.01 | -0.01 |
| support | +0.04 | 0 | +0.02 | -0.01 |

数值必须乘以事件 `strength`，然后钳制：

```ts
next.affinity = clamp01(
  state.affinity + delta.affinity * event.strength
);
```

## 7.3 衰减

每个小节边界执行一次确定性衰减：

```ts
function decay(value: number, rate: number): number {
  return value * (1 - rate);
}
```

建议：

- affinity：每小节衰减 0.5%
- rivalry：每小节衰减 1.5%
- following：每小节衰减 1%
- avoidance：每小节衰减 2%

避免一次打断永久制造死敌。

## 7.4 关系只能提供 Bias

关系图不能直接修改音符。Resolver 获取只读快照：

```ts
interface InteractionBias {
  supportScore: number;
  challengeScore: number;
  followScore: number;
  avoidScore: number;
}
```

最终是否产生互动，仍由：

- 当前段落；
- 角色人格；
- 冷却表；
- 互动配额；
- 环境风格；
- seed RNG；
- Relationship Bias；

共同决定。

---

## 8. 舞台投影

## 8.1 舞台不分析 MIDI

舞台只接受：

```ts
function projectJamEvent(
  event: JamEvent,
  context: StageProjectionContext,
): StageCue[];
```

舞台不得检查 Drum 与 Bass 的音符是否重叠，也不得根据动画状态推断发生了互动。

## 8.2 第一版只实现四类高辨识度 Cue

```ts
export type StageCue =
  | PulseLinkCue
  | MotifPacketCue
  | SpotlightHandoffCue
  | HarmonyResolveCue;
```

| JamEvent | Stage Cue | 视觉含义 |
|---|---|---|
| rhythm-lock | Pulse Link | 两只虫共享节拍脉冲 |
| motif-transfer | Motif Packet | 动机像素图形从源虫移动到目标虫 |
| lead-takeover / handoff | Spotlight Handoff | 聚光灯在生效拍点交接 |
| harmony-return | Harmony Resolve | 舞台色彩收束、中心脉冲 |

第二版再加入：

- phrase-answer：弧形呼应线；
- phrase-interrupt：切断线与目标后仰；
- rivalry：短暂对峙；
- following：弱持续连线。

## 8.3 动机传播动画

复用事件内的 Token Preview：

```text
源虫显示原动机像素图
→ 图形沿路径移动
→ 到达目标虫时变形
→ 目标虫在 effectiveBeat 演奏新乐句
→ 显示“节奏保留 / 轮廓改变”等短标签
```

不得：

- 展示完整五线谱；
- 为每种虫写一套传播动画；
- 保存每一帧动画；
- 让动画丢帧影响音乐提交。

## 8.4 活跃边限制

每个 Phrase Cycle：

- 每只虫最多显示 1 条主要关系边；
- 全场最多显示 3 条同时活动边；
- 同一 pair 的弱反馈在 TTL 内合并；
- 完整关系图只进入详情页，不覆盖舞台。

---

## 9. Feed 与故事

## 9.1 Feed 文案属于投影层

移除引擎事件中的 `text/textEn`，使用：

```ts
function projectFeedItem(
  event: JamEvent,
  creatures: CreatureNameRegistry,
  locale: "zh-CN" | "en",
): FeedItem;
```

好处：

- 事实 Schema 不受文案修改影响；
- 双语文案不污染引擎；
- 事件导出更紧凑；
- 可根据 UI 密度生成短版和详情版。

## 9.2 Session Log

```ts
export interface JamSessionLog {
  schemaVersion: 1;

  descriptor: ReproducibleJamDescriptor;
  startedAt?: string;
  totalBeats: number;

  events: JamEvent[];
  truncated: boolean;
}
```

`startedAt` 不参与确定性比较。

第一版建议：

- 内存最多 4096 条语义事件；
- 超过上限时保留高价值事件和每段摘要；
- 设置 `truncated: true`；
- 最近 12 条继续进入快照；
- 不保存 UI 动画、气泡 TTL 或 `Date.now()`。

## 9.3 Story Summary

```ts
export interface JamStorySummary {
  titleKey: string;

  strongestAffinity?: RelationshipPairSummary;
  strongestRivalry?: RelationshipPairSummary;
  mostFollowedCreatureId?: string;
  mostActiveLeaderId?: string;

  mainMotifJourney?: MotifJourney;
  climaxEvent?: JamEvent;
  harmonyReturnCount: number;

  notableEventIds: number[];
}
```

摘要算法必须确定性：

1. 按事件强度、稀有度和段落位置评分。
2. 每类最多保留 1–2 个事件。
3. 高潮优先选择后半场的强事件。
4. 平分时按 `effectiveBeat`、事件 ID、虫子 ID 排序。
5. 模板生成自然语言，不调用 AI。

输出卡片建议包含：

- 本场标题；
- 3–5 个关键事件；
- 最默契组合；
- 最强竞争关系；
- 动机传播路径；
- Seed 与复现按钮。

---

## 10. Seed、回放与版本

## 10.1 可复现描述符

```ts
export interface ReproducibleJamDescriptor {
  seed: number;

  engineVersion: string;
  contentVersion: string;
  eventSchemaVersion: number;

  bandPresetId?: string;
  styleId: string;

  bpm: number;
  timeSignature: [number, number];
  rootPitchClass: number;
  mode: string;

  creatureConfigs: SerializedCreatureConfig[];
}
```

必须保存：

- 引擎算法版本；
- 内容注册表版本；
- 事件 Schema 版本；
- 虫子顺序和配置；
- 拍号、BPM、调性、风格；
- Seed。

`rngStream/seedPath` 仅用于调试，不建议作为公开回放契约。内部 RNG 调用顺序改变时，字符串路径也可能失效。

## 10.2 三种复现等级

### Seed Replay

使用描述符重新运行 Jam Core。

- 体积最小；
- 依赖相同 engine/content version；
- 可以重新生成音乐和事件。

### Visual Event Replay

读取 `JamEvent[]`，重新生成舞台 Cue、关系变化和故事。

- 不需要重新运行音乐算法；
- 适合分享“这场 Jam 发生了什么”；
- 不能精确还原每一个音符。

### Exact Music Replay

额外保存 `MusicalEvent[]` 或导出的 MIDI。

- 可以精确还原音乐；
- 文件更大；
- 不应假装只靠 `JamEvent[]` 就能完成。

第一版只实现 Seed Replay 描述符和故事卡。完整视觉回放等事件 Schema 稳定后再做。

---

## 11. 迁移方案

## 阶段 0：冻结基线

目标：保证重构不改变现有音乐结果。

工作：

- 固定 v1–v5 回归结果。
- 为 3 个 seed 保存 `MusicalEvent`、motif transfer 和 tonal log 签名。
- 增加事件重构前的基准快照。

验收：

- 相同 seed 的音乐事件逐字节一致。
- 当前舞台、Feed 和导出功能仍可工作。

## 阶段 1：建立 `JamEvent`，兼容现有 UI

工作：

- 新增 `src/engine/jamEvents.ts`。
- 添加 `InteractionDecision` 与 `JamEvent` 联合类型。
- 新增同步 `commitJamEvent()`。
- 先迁移：
  - motif-transfer
  - motif-transform
  - phrase-answer
  - phrase-interrupt
  - lead-takeover
  - harmony-return
- 暂时提供 `projectLegacyNotice(event)`，继续喂给现有 Feed/Stage。

验收：

- 一个互动只生成一个 `JamEvent`。
- `JamEvent.id` 单调且相同 seed 完全一致。
- `effectiveBeat` 与相关 `MusicalEvent.startBeat` 对齐。
- 不增加第二套异步 EventBus。

## 阶段 2：移除重复事实流

工作：

- `JamFrame.relationshipEvents` 改为 `jamEvents`。
- `JamSnapshot.notices` 改为 `recentJamEvents`。
- `RelationshipEvent` 仅在兼容层短暂存在，随后删除。
- `pushRel()`、`pushNotice()` 收敛到一次 `commitJamEvent()`。
- Feed 文案移出引擎。

验收：

- 同一次互动不再同时写 RelationshipEvent 与 JamNotice。
- Stage 和 Feed 都只读取 `JamEvent`。
- UI 不分析 MusicalEvent/MIDI。

## 阶段 3：舞台投影

工作：

- 新增 `src/components/stage/stageEventProjector.ts`。
- 实现 Pulse Link、Motif Packet、Spotlight Handoff、Harmony Resolve。
- 从 `JamFrame.jamEvents` 在生效拍点触发。
- 快照仅用于恢复，不作为精确动画时钟。

验收：

- 动画与音乐变化误差不超过一个 16 分步进。
- 暂停时不继续推进 Cue。
- Seed 重置后旧事件不会重新播放。
- Dock 展开、舞台缩放不改变音乐事实。

## 阶段 4：关系 Reducer

工作：

- 新增 `src/engine/relationships.ts`。
- 维护有向关系图。
- 每小节确定性衰减。
- Resolver 只读取 Relationship Bias。
- 舞台只显示最活跃的少量边。

验收：

- 所有关系值始终在 `0..1`。
- 相同 seed 的关系图逐小节一致。
- 一次互动不会永久锁死关系。
- 移除虫子后清理相关边。
- 512 小节运行无持续增长。

## 阶段 5：故事卡和导出

工作：

- 新增 `src/engine/jamStory.ts`。
- 实现确定性摘要和中英文模板。
- 导出 `ReproducibleJamDescriptor`。
- 添加 Seed 复现按钮。

验收：

- 故事只引用真实存在的 JamEvent。
- 不重新分析 MIDI。
- 同一事件日志产生完全相同的故事。
- 无事件时生成诚实的低互动总结，不虚构冲突。
- 导出的版本字段完整。

## 阶段 6：完整回放（后置）

只有在事件 Schema 稳定后实施：

- 视觉事件回放；
- 可选 MusicalEvent/MIDI 精确音乐回放；
- 旧 Schema 迁移器。

---

## 12. 推荐文件结构

保持最小，不拆成大量小文件：

```text
src/
├── engine/
│   ├── jamEvents.ts
│   ├── relationships.ts
│   ├── jamStory.ts
│   ├── types.ts
│   └── index.ts
│
├── components/
│   └── stage/
│       ├── stageEventProjector.ts
│       └── StageCanvas.tsx
│
└── state/
    └── jamStore.ts
```

职责：

- `jamEvents.ts`：事件 Schema、提交、最近事件和 Session Log。
- `relationships.ts`：有向图、Reducer、衰减、Bias。
- `jamStory.ts`：摘要与模板，不依赖 React。
- `stageEventProjector.ts`：纯函数映射，不依赖 Jam Core 内部状态。
- `jamStore.ts`：只桥接运行时事件和 UI，不成为事实源。

---

## 13. 验证器建议

新增 `verifier/v6/verify.ts`：

### A. 单一事实源

- 同一次 motif transfer 只产生 1 个 JamEvent。
- 不再同时产生重复 RelationshipEvent/JamNotice。
- UI Projector 不读取 MusicalEvent。

### B. 时间一致性

- `effectiveBeat` 不早于 `decisionBeat`。
- takeover/handoff 在合法 Phrase 或小节边界生效。
- JamEvent 与对应 MusicalEvent 的开始拍一致。

### C. 确定性

- 3 个 seed 各运行两次，JamEventLog 逐字节一致。
- 关系图逐小节一致。
- Story Summary 与文本完全一致。

### D. 有界性

- `recentJamEvents <= 12`。
- Session Log 不超过约定上限，并正确设置 `truncated`。
- 512 小节后关系边不超过 `N × (N - 1)`。
- Stage 活跃 Cue 不超过 3 条。

### E. 因果完整性

- source/target 虫必须在事件生效时存在。
- resultMotifId 必须能在目标虫结果中找到。
- harmony-return 必须由 exploring/tension 状态返回稳定状态。
- Story 引用的所有 ID 都存在于日志。

### F. 回归

- v1–v5 全绿。
- 默认本地 SoundFont 与 Windows MIDI 抽象不受影响。
- Build、TypeScript 与针对性 ESLint 通过。

---

## 14. 明确禁止的实现

### 14.1 舞台重新分析 MIDI

```text
Stage 检查 Bass 和 Drum Note 是否重合
→ 推断 rhythm-lock
```

禁止。音乐引擎已经知道是否发生锁定。

### 14.2 每种互动各写一条完整业务链

```text
imitateBassToSax()
imitateSaxToTrumpet()
interruptLeadWithDrum()
```

禁止。使用通用 Resolver、Decision 和 JamEvent。

### 14.3 关系系统直接修改乐句

关系只提供候选评分 Bias，不能绕过 Resolver。

### 14.4 Story 重新分析音符

Story 只读 JamEventLog 与最终关系摘要。

### 14.5 动画回调反向改变音乐

动画可能掉帧、隐藏或被 reduced-motion 禁用，不能成为音乐状态来源。

### 14.6 保存渲染细节

不保存像素粒子、路径坐标、动画帧、气泡 TTL 或墙钟时间。回放时重新投影。

### 14.7 在引擎事实中保存展示文本

`text/textEn` 属于 Feed/Story Projector，不属于事件 Schema。

---

## 15. 最终决策

采用：

```text
一次音乐决定
→ 在合法拍点成功提交
→ 一个 JamEvent
→ 多个只读投影
```

同时保留两层事实：

```text
MusicalEvent = 播放了什么
JamEvent     = 乐手之间发生了什么
```

第一步不是实现关系图或故事卡，而是将现有 `RelationshipEvent` 和 `JamNotice` 的重叠语义收敛为一个带 `effectiveBeat` 的已提交 `JamEvent`。在这一步稳定且通过 seed 回归以前，不应增加更多动画、关系玩法或完整回放。

这套结构能让用户真正理解虚拟乐队的互动，同时不会把音乐、动画、关系和故事扩张为四套互相猜测的系统。
