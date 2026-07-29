# Insectra 阶段 A—G 实施与验收记录

验收日期：2026-07-28

## 范围约定

- 阶段 D 只交付可测试的 Windows MIDI 抽象、模拟 bridge 和后端实现。
- 不制作 Electron、WinRT 或其他原生桌面宿主。
- 保留 `WindowsMidiBridge` 接口供未来宿主注入；当前 UI 不暴露 Windows MIDI。
- 开放音色实际下载并纳入项目，不设置硬性体积上限。

## 阶段 A：音频代码边界

交付：

- 统一 `PerformanceEvent`
- `AudioBackend` 与能力声明
- `ToneAudioBackend`
- `AudioBackendRouter`
- 调度器通过 Router 发声，不直接持有具体音频实现
- Web SoundFont 初始化或音色加载失败时自动回退 Tone

验收：`npm run build` 通过；原有 Jam Engine API 保持兼容。

## 阶段 B：内容与音色注册

交付：

- `VoiceManifest`、Voice Registry 与 fallback 解析
- `CreatureDefinition` 注册表
- 13 份 `PhraseDialect`
- License Registry
- 音频设置数据结构与迁移

验收：13 只官方虫子均拥有 dialect、默认音色、兼容音色、fallback 与独立视觉皮肤。

## 阶段 C：Web GM SoundFont 后端

交付：

- `spessasynth_lib` Worklet 音频后端
- GM Program、鼓通道、CC、Note On/Off 映射
- GeneralUser GS 2.0.3：32,319,396 bytes
- SoundFont 按首次使用惰性加载并复用加载 Promise

验收：GeneralUser 文件体积与 SHA-256 清单一致，13 个 GM 映射全部通过自动检查。

## 阶段 D：Windows MIDI 抽象与模拟 bridge

交付：

- `WindowsMidiBridge`
- `MockWindowsMidiBridge`
- `WindowsMidiBackend`
- `MidiChannelAllocator`
- 输出设备选择、Program Change、Note On/Off、CC7/10/11/123
- 鼓固定使用 zero-based channel 9
- `outputLatencyMs` 调度补偿

验收：

- 8 只旋律虫无通道冲突
- 鼓通道保留
- Program、Note、音量、声像、表达与 All Notes Off 均被模拟 bridge 捕获

原生宿主明确留待后续，不属于本次交付。

## 阶段 E：开放专用音色

已纳入项目：

| 音色 | 文件大小 | 许可 |
|---|---:|---|
| Finger Bass | 4,220,300 bytes | CC0 |
| Drawbar Organ | 6,505,320 bytes | CC0 |
| Tenor Sax Small | 7,379,338 bytes | CC0 |
| Jazz Guitar Small | 7,768,132 bytes | CC0 |
| Clarinet | 7,394,048 bytes | CC0 |
| MuldjordKit Acoustic Drums | 219,362,048 bytes | CC BY 4.0 |

验收：全部文件存在，体积和 SHA-256 与 Voice Manifest 一致；归属信息已写入 `THIRD_PARTY_SOUNDS.md`。

## 阶段 F：官方虫子与专属像素造型

交付 13 只官方虫子，其中新增 11 只：

- Guitar Mantis
- Organ Cicada
- Piano Spider
- Sax Beetle
- Trumpet Firebug
- Trombone Stag
- Clarinet Weevil
- Flute Moth
- Mallet Firefly
- String Moth
- Percussion Ant

每只虫子拥有独立 `visualSkinId` 与 16×16 像素网格；轮廓而非仅颜色用于区分。招募页可浏览并直接加入官方虫子。

验收：全部视觉皮肤已注册，组件目录可集中预览。

## 阶段 G：组件库与 UI 约束

交付：

- `src/design-system/index.ts` 稳定导出入口
- 设计 token 与基础容器、标签、状态灯、hairline 分区
- `/components` 可视化组件目录
- `docs/UI_CONSTRAINTS.md` 颜色、字体、间距、控件、动效、像素皮肤与贡献约束

验收：组件库可从 `@/design-system` 导入；构建通过；目录页覆盖核心控件和 13 只虫子。

## 自动验收结果

```text
npm run verify:v5
ALL V5 CRITERIA PASSED

npm run build
✓ built

node_modules/.bin/tsx verifier/v4/verify.ts
ALL CRITERIA PASSED
```

`verify:v5` 覆盖：

- A/B：内容、dialect、voice 与 fallback 完整性
- C/E：全部 SoundFont 文件体积与 SHA-256
- D：Windows MIDI 模拟 bridge、通道和控制消息
- F/G：13 个视觉皮肤与组件库文档
- H：新编制、快速招募、组装台和 Web 音源设置前端闭环

## 前端对齐补充验收

- 四套完整编制均引用 `CreatureDefinition` 与明确的 Web voice。
- 快速招募不再回退到旧四物种列表，13 只官方虫均可直接加入。
- 组装台可选择官方虫、职能、方言、8-BIT 亚型或具体 Web SoundFont。
- 单虫卡切换具体 Web 音色时不重置 Jam、乐句或 mixer。
- 设置界面可管理默认招募音色、HQ/GM 优先级与已安装音源目录。
- 所有设置和音色选择均不出现 WIN 来源或 Windows MIDI 控件。
- 所有 `LEDToggle` 均使用直角像素分段皮肤、方形状态灯与离散扫描动画。
- 13 只正式虫均有标准、舞台强化、抽象舒适三套轮廓；组装选择会保存到舞台，设置页可全局覆盖为抽象舒适显示。
- 舞台背景包含后场栈桥、中层表演台、透视地板和前景遮挡；虫子锚点避开展开的 Dock，并按鼓/贝斯/和弦/主音采用升降口、侧门与前景通道入场。

项目全量 ESLint 仍包含 21 项本阶段开始前已有的历史规则债务，集中于旧脚本、旧 Shadcn UI 文件和 Stage/Diy 组件；本阶段新增音频、内容、组件库与验收代码的定向 ESLint 检查为 0 项错误。生产 TypeScript 构建与 v1—v4 引擎回归均已通过。
