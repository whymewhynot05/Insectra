# Insectra 下一阶段优化方案：虫子扩展、开放音色与 Windows MIDI

> 目标：在不膨胀 Jam Core 的前提下，增加常见管乐、键盘、吉他、打击乐虫子；利用开放许可音源改善真实乐器质感；在 Windows 桌面版提供可选的 Microsoft GS Wavetable Synth；统一整理音频后端、虫子定义和音色注册结构。

---

## 目录

1. [本阶段结论](#1-本阶段结论)
2. [范围与硬约束](#2-范围与硬约束)
3. [用户可见功能](#3-用户可见功能)
4. [新增官方虫子](#4-新增官方虫子)
5. [虫子与角色分离](#5-虫子与角色分离)
6. [开放音源策略](#6-开放音源策略)
7. [官方 Web 音色映射](#7-官方-web-音色映射)
8. [Windows MIDI 模式](#8-windows-midi-模式)
9. [WIN 音色选项](#9-win-音色选项)
10. [统一 PerformanceEvent](#10-统一-performanceevent)
11. [统一 AudioBackend](#11-统一-audiobackend)
12. [Windows MIDI 通道与控制](#12-windows-midi-通道与控制)
13. [Voice Manifest 与许可证管理](#13-voice-manifest-与许可证管理)
14. [Creature Definition 与 Phrase Dialect](#14-creature-definition-与-phrase-dialect)
15. [避免代码膨胀的规则](#15-避免代码膨胀的规则)
16. [推荐目录结构](#16-推荐目录结构)
17. [设置与状态迁移](#17-设置与状态迁移)
18. [音源加载与资源体积](#18-音源加载与资源体积)
19. [后端能力差异](#19-后端能力差异)
20. [故障降级策略](#20-故障降级策略)
21. [测试与 Verifier](#21-测试与-verifier)
22. [分阶段实施顺序](#22-分阶段实施顺序)
23. [完成标准](#23-完成标准)
24. [暂时不做](#24-暂时不做)
25. [参考资源与许可证](#25-参考资源与许可证)

---

# 1. 本阶段结论

本阶段不应为萨克斯、小号、长号、长笛、钢琴和吉他分别建立独立音乐引擎。

正确结构是：

```text
Jam Core
→ 统一 PerformanceEvent
→ AudioBackend Router
   ├── Web SoundFont
   ├── Existing Web Audio / Tone
   └── Windows MIDI

Creature
= Musical Role
+ Phrase Dialect
+ Voice Manifest
+ Visual Skin
```

新增一种虫子时，理想改动仅包括：

```text
1 个 Creature Definition
复用或新增 1 个 Phrase Dialect
1 个 Voice Manifest 映射
1 个 Visual Skin
```

不应修改：

- Timeline；
- Harmony Director；
- Scheduler；
- Pending Event；
- Mixer 核心；
- 多个角色生成器；
- 其他虫子的逻辑。

---

# 2. 范围与硬约束

## 2.1 保持不变

- `createJamEngine` 和 `JamEngineAPI` 公共签名不变；
- Jam Core 仍为纯 TypeScript；
- Jam Core 仍保持零音频依赖；
- seed 相同，音乐事件完全复现；
- Tone.js、SoundFont 和 Windows MIDI 只属于表现层；
- 音源变化不得改变乐句、和声和互动结果；
- Web 版不能因为 Windows MIDI 功能而引入平台专用代码；
- 所有平台专用能力必须通过适配器和 capability detection 使用。

## 2.2 本阶段新增

- 10—11 种常见乐器虫子；
- 开放 GM SoundFont 后端；
- 少量开放许可专用音色；
- Windows MIDI 可选后端；
- 设置页“使用 Windows MIDI”开关；
- 音色选择器中的 `WIN` 来源；
- Voice Registry；
- Audio Backend Router；
- MIDI Channel Allocator；
- License Registry；
- 后端故障自动回退。

## 2.3 代码规模边界

第一阶段建议控制在：

```text
通用 Phrase Generator：不超过 7 个
正式 Musical Role：不超过 11 个
正式官方虫子：不超过 14 种
音频后端：最多 3 个
支持调式：保持 4 个
风格专用 Operator：集中注册
```

---

# 3. 用户可见功能

设置页增加：

```text
音频输出
├── Web Audio
├── 使用 Windows MIDI [复选框]
├── Windows MIDI 输出设备
├── Windows MIDI 延迟补偿
└── 音源包管理
```

## 3.1 Windows MIDI 开关

显示名称：

```text
使用 Windows MIDI
```

说明文字：

```text
仅 Windows 桌面版可用。启用后可使用系统 MIDI 输出设备，
包括 Microsoft GS Wavetable Synth。Windows MIDI 音色将以
“WIN · 乐器名”显示。
```

状态：

```ts
interface WindowsMidiSettings {
  enabled: boolean;
  outputDeviceId?: string;
  outputLatencyMs: number;
}
```

默认值：

```ts
{
  enabled: false,
  outputLatencyMs: 0,
}
```

## 3.2 音色选择器

关闭 Windows MIDI：

```text
WEB · Tenor Sax
WEB · Drawbar Organ
WEB · Finger Bass
WEB · Jazz Guitar
```

开启且连接成功：

```text
WEB · Tenor Sax
WEB · Drawbar Organ
WIN · Tenor Sax
WIN · Trumpet
WIN · Drawbar Organ
WIN · Distortion Guitar
```

`WIN` 是来源标签，不是新的虫子类型。

## 3.3 平台显示规则

### Windows Electron / 桌面版

显示 Windows MIDI 开关。

### 普通浏览器、macOS、Linux

隐藏或禁用该开关，并显示：

```text
Windows MIDI 仅在 Windows 桌面版提供
```

不能让用户在纯浏览器中勾选一个永远不可用的功能。

---

# 4. 新增官方虫子

新增虫子用于扩展音色和声部职责，但不新增独立引擎。

## 4.1 Guitar Mantis｜吉他螳螂

```text
角色：
riff
comping
lead

适合：
Rock
Punk
Funk
Jazz
```

演奏方言：

- Power Chord；
- 八分音符 Chug；
- Rock Riff；
- Jazz Comping；
- 句尾短 Lead。

Web 音色：

- FreePats Clean Electric Guitar Jazz；
- FreePats Clean Electric Guitar；
- 后期可选 Distorted Guitar Pack。

WIN 音色：

- Electric Guitar (Jazz)；
- Electric Guitar (Clean)；
- Muted Guitar；
- Overdriven Guitar；
- Distortion Guitar。

---

## 4.2 Organ Cicada｜风琴蝉

```text
角色：
harmonic-bed
comping

适合：
Jazz
Rock
House
Fusion
```

演奏方言：

- 长和弦铺底；
- Drawbar Comping；
- 反拍 Stab；
- 公共音保持；
- 段落 Swell。

Web 音色：

- FreePats Drawbar Organ；
- FreePats Percussive Organ；
- FreePats Rock Organ。

WIN 音色：

- Drawbar Organ；
- Percussive Organ；
- Rock Organ。

这是当前优先级最高的新增虫子之一，用于补足 Harmony Bed。

---

## 4.3 Piano Spider｜钢琴蜘蛛

```text
角色：
comping
harmonic-bed
lead

适合：
Jazz
House
Rock
Bebop
```

演奏方言：

- Shell Voicing；
- 节奏性 Comping；
- Octave Riff；
- 稀疏单音回答；
- 和弦公共音移动。

Web 音色：

- 默认 GM Acoustic Grand Piano；
- 后续允许安装可选钢琴包。

WIN 音色：

- Acoustic Grand Piano；
- Bright Acoustic Piano；
- Electric Piano 1；
- Electric Piano 2。

---

## 4.4 Sax Beetle｜萨克斯甲虫

```text
角色：
lead
counterline

适合：
Jazz
Bebop
Funk
House
```

演奏方言：

- 三度、七度起句；
- 切分；
- 半音趋近；
- 句尾 Fall；
- Motif Transform；
- 较明显 Breath Gap。

Web 音色：

- FreePats Tenor Saxophone；
- 默认使用小型包，高清包可选。

WIN 音色：

- Alto Sax；
- Tenor Sax；
- Baritone Sax。

---

## 4.5 Trumpet Firebug｜小号火虫

```text
角色：
accent
lead
fill

适合：
Jazz
Funk
Rock
House
```

演奏方言：

- 短促 Brass Hit；
- 强重音；
- Handoff；
- 段落提示；
- 稀疏高音 Lead。

Web 音色：

- VSCO 2 Community Edition Trumpet；
- 未安装专用包时回退 GM SoundFont。

WIN 音色：

- Trumpet；
- Muted Trumpet。

---

## 4.6 Trombone Stag｜长号锹甲

```text
角色：
counterline
brass-bed
support

适合：
Jazz
Funk
Rock
```

演奏方言：

- 中低音回答；
- 长音；
- 下行句；
- Brass Bed；
- 与 Bass 避免同一低音区。

Web 音色：

- VSCO 2 Community Edition Trombone；
- 未安装时回退 GM SoundFont。

WIN 音色：

- Trombone。

---

## 4.7 Clarinet Weevil｜单簧管象鼻虫

```text
角色：
counterline
lead
support

适合：
Jazz
Swing
Bebop
Experimental
```

演奏方言：

- 轻量穿插；
- 上下行短句；
- 主奏留白回应；
- 中音区复调；
- 比 Sax 更低密度。

Web 音色：

- FreePats Clarinet。

WIN 音色：

- Clarinet。

---

## 4.8 Flute Moth｜长笛蛾

```text
角色：
lead
ornament
air-texture

适合：
Modal
Jazz
House
Ambient
```

演奏方言：

- 稀疏高音；
- 长呼吸；
- 上行装饰；
- 避开其他 Lead；
- 高 BPM 下自动降级为短回答。

Web 音色：

- VSCO 2 Community Edition Flute；
- FreePats Transverse Flute 可作为替代。

WIN 音色：

- Flute。

---

## 4.9 Mallet Firefly｜键盘打击乐萤火虫

```text
角色：
arpeggio
comping
counterline

适合：
Jazz
House
Techno
Minimal
```

演奏方言：

- Vibraphone Chord；
- 分解和弦；
- 重复 Pulse；
- Groove Lock；
- 高 BPM 下保持短音清晰。

Web 音色：

- GM Vibraphone / Marimba；
- 可选 FreePats Xylophone 或开放 Mallet Pack。

WIN 音色：

- Vibraphone；
- Marimba；
- Xylophone。

---

## 4.10 String Moth｜弦乐蛾群

```text
角色：
harmonic-bed
swell
background

适合：
Ambient
House
Fusion
Cinematic
```

演奏方言：

- 长 Attack；
- 公共音保持；
- 段落渐强；
- 避免与 Organ 同时完整铺底；
- 不参与快速 Comping。

Web 音色：

- VSCO 2 Community Edition Strings；
- GM Strings Ensemble 作为轻量回退。

WIN 音色：

- String Ensemble 1；
- String Ensemble 2；
- Synth Strings。

---

## 4.11 Percussion Ant｜打击乐蚂蚁

```text
角色：
percussion
support-rhythm
ornament

适合：
House
Funk
Jazz
Techno
```

演奏方言：

- Shaker；
- Tambourine；
- Conga-like Hit；
- Cowbell；
- Ride / Bell 辅助；
- 只填补 Groove Open Slot。

Web 音色：

- FreePats / VSCO 的开放打击乐；
- MuldjordKit 的部分组件；
- 电子风格可使用 FreePats Electric Percussion。

WIN 音色：

- 使用 GM Drum Channel 对应音符；
- 不使用普通 Program Change。

---

# 5. 虫子与角色分离

扩展角色：

```ts
type InstrumentRole =
  | "drum"
  | "percussion"
  | "bass"
  | "harmonic-bed"
  | "comping"
  | "riff"
  | "lead"
  | "counterline"
  | "accent"
  | "arpeggio"
  | "texture";
```

具体乐器不等于固定角色：

```text
Sax Beetle：
lead / counterline

Guitar Mantis：
riff / comping / lead

Piano Spider：
comping / harmonic-bed / lead

Organ Cicada：
harmonic-bed / comping
```

Arrangement Director 只管理角色，不直接识别物种。

错误：

```ts
if (creature.species === "sax-beetle") {
  makeForeground();
}
```

正确：

```ts
if (creature.runtimeRole === "lead") {
  applyForegroundPolicy();
}
```

---

# 6. 开放音源策略

音源分三层。

## 6.1 Built-in GM

统一 GM SoundFont，提供所有乐器的基础回退。

建议：

```text
MuseScore General SF3
或经过许可证核对的 GeneralUser GS
```

用途：

- 最快支持全部新虫子；
- 保持 GM Program 映射；
- 避免每种虫子单独下载音色；
- 作为专用音源未安装时的 fallback。

## 6.2 Open Realistic Pack

只给最重要的乐器安装专用开放音源：

```text
FreePats Tenor Sax
FreePats Drawbar Organ
FreePats Finger Bass
FreePats Jazz Clean Guitar
FreePats Clarinet
VSCO 2 CE Brass / Flute / Strings
Jazz / Acoustic Drum Pack
```

专用包必须按需加载，不进入首屏。

## 6.3 Windows MIDI

使用用户系统里的 MIDI 输出和 GM/DLS 音色。

不复制、不打包、不上传 Windows 的 `gm.dls`。

---

# 7. 官方 Web 音色映射

建议第一版映射：

| 虫子 | Web 默认 | 专用开放音色 | 回退 |
|---|---|---|---|
| Drum Bug | GM Acoustic Kit | MuldjordKit / Jazz Kit | Tone Drum |
| Bass Bug | GM Finger Bass | FreePats Finger Bass | Existing Bass Synth |
| Guitar Mantis | GM Jazz/Clean Guitar | FreePats Jazz Clean Guitar | Existing Pluck |
| Organ Cicada | GM Drawbar Organ | FreePats Drawbar Organ | Existing Pad |
| Piano Spider | GM Acoustic Piano | 可选开放钢琴包 | Existing Keys |
| Sax Beetle | GM Tenor Sax | FreePats Tenor Sax | Existing Lead Synth |
| Trumpet Firebug | GM Trumpet | VSCO 2 CE Trumpet | Existing Brass Synth |
| Trombone Stag | GM Trombone | VSCO 2 CE Trombone | GM fallback |
| Clarinet Weevil | GM Clarinet | FreePats Clarinet | GM fallback |
| Flute Moth | GM Flute | VSCO / FreePats Flute | Existing Air Lead |
| Mallet Firefly | GM Vibraphone | 可选 Mallet Pack | Existing Mallet Synth |
| String Moth | GM Strings | VSCO 2 CE Strings | Existing Pad |
| Percussion Ant | GM Drum Channel | Open Percussion Pack | Existing Percussion |

优先优化：

```text
Drum
Bass
Guitar
Organ
Sax
```

这五类最能改善 Rock / Jazz Reference Band 的听感。

---

# 8. Windows MIDI 模式

Windows 桌面版增加：

```text
使用 Windows MIDI [ ]
```

勾选流程：

```text
1. 检测当前平台是否为 Windows 桌面版
2. 枚举 MIDI 输出
3. 优先选择 Microsoft GS Wavetable Synth
4. 建立 WindowsMidiBackend
5. 检查发送 Note On / Note Off 是否成功
6. 在音色下拉框加入 WIN 来源
7. 当前虫子可逐个切换到 WIN 音色
```

取消勾选：

```text
1. 发送 All Notes Off
2. 释放 MIDI 输出设备
3. 移除音色下拉框中的 WIN 选项
4. 将正在使用 WIN 音色的虫子映射到 Web fallback
5. 保持 Jam Timeline 不重置
```

## 8.1 设置对象

```ts
interface AudioSettings {
  preferredBackend:
    | "web"
    | "windows-midi";

  windowsMidi: {
    enabled: boolean;
    outputDeviceId?: string;
    outputLatencyMs: number;
  };
}
```

不要用多个互相冲突的布尔值，例如：

```ts
useTone
useSoundFont
useWindowsMidi
```

应只保存一个主后端偏好，再由 Router 决定实际后端。

## 8.2 能力检测

```ts
interface AudioEnvironmentCapabilities {
  isWindowsDesktop: boolean;
  supportsWindowsMidi: boolean;
  supportsSoundFont: boolean;
  supportsOfflineRender: boolean;
}
```

设置页根据能力对象渲染。

---

# 9. WIN 音色选项

代码内部统一使用 GM 的 0-based Program Number。

> UI 可以显示常见名称，但代码必须明确 0-based，避免 Program 偏移一位。

```ts
const WIN_GM_PROGRAMS = {
  acousticGrandPiano: 0,
  electricPiano1: 4,

  drawbarOrgan: 16,
  percussiveOrgan: 17,
  rockOrgan: 18,

  jazzGuitar: 26,
  cleanGuitar: 27,
  mutedGuitar: 28,
  overdrivenGuitar: 29,
  distortionGuitar: 30,

  acousticBass: 32,
  fingerBass: 33,
  pickedBass: 34,

  trumpet: 56,
  trombone: 57,
  mutedTrumpet: 59,

  altoSax: 65,
  tenorSax: 66,
  baritoneSax: 67,
  clarinet: 71,
  flute: 73,

  vibraphone: 11,
  marimba: 12,

  stringEnsemble1: 48,
  stringEnsemble2: 49,
  synthStrings1: 50,
} as const;
```

Voice ID：

```text
win:gm:66
web:gm:66
web:freepats:tenor-sax-small
```

显示名称：

```text
WIN · Tenor Sax
WEB · Tenor Sax
WEB · Tenor Sax HQ
```

虫子配置不能直接保存显示文本。

---

# 10. 统一 PerformanceEvent

Jam Core 只输出与后端无关的事件。

```ts
interface PerformanceEvent {
  id: string;
  creatureId: string;

  startBeat: number;
  durationBeats: number;

  pitches: number[];
  velocity: number;

  articulation:
    | "normal"
    | "accent"
    | "legato"
    | "staccato"
    | "scoop"
    | "fall"
    | "swell";

  controllers?: {
    expression?: number;
    modulation?: number;
    pan?: number;
    sustain?: boolean;
    pitchBendSemitones?: number;
  };
}
```

Jam Core 不得输出：

- Tone.js Node；
- AudioBuffer；
- SF2 Preset；
- Windows MIDI Handle；
- DOM Event；
- Electron IPC 对象。

---

# 11. 统一 AudioBackend

```ts
interface AudioBackend {
  readonly id: string;
  readonly capabilities: AudioBackendCapabilities;

  initialize(): Promise<void>;
  dispose(): Promise<void>;

  prepareVoice(
    creatureId: string,
    voice: ResolvedVoice,
  ): Promise<void>;

  schedule(
    event: PerformanceEvent,
    transport: AudioTransportSnapshot,
  ): void;

  setCreatureGain(
    creatureId: string,
    gain: number,
  ): void;

  setCreaturePan(
    creatureId: string,
    pan: number,
  ): void;

  stopCreature(creatureId: string): void;
  stopAll(): void;
}
```

实现：

```text
WebSoundFontBackend
ToneAudioBackend
WindowsMidiBackend
```

Router：

```ts
class AudioBackendRouter {
  resolveVoice(
    requestedVoiceId: string,
    capabilities: AudioEnvironmentCapabilities,
  ): ResolvedVoice;

  switchBackend(
    backendId: AudioBackendId,
  ): Promise<void>;
}
```

切换后端时只替换播放路径，不重新生成音乐。

---

# 12. Windows MIDI 通道与控制

General MIDI 只有有限通道，因此需要统一分配。

## 12.1 通道原则

```text
MIDI Channel 10：
鼓和打击乐
代码索引通常为 9

其他旋律通道：
每只活跃旋律虫子分配一个
```

当前最多 8—12 只虫子，足够使用。

```ts
interface MidiChannelAssignment {
  creatureId: string;
  channel0: number;
  program0?: number;
  isPercussion: boolean;
}
```

## 12.2 禁止动态抢通道

不要在每个 Note On 时临时分配通道。

应在：

- 虫子加入；
- Voice 变化；
- 后端切换；

这些边界重新分配。

## 12.3 MIDI 控制映射

```text
Velocity：
Note On velocity

Creature Volume：
CC7

Arrangement Expression：
CC11

Pan：
CC10

Sustain：
CC64

停止虫子：
All Notes Off / CC123
```

用户 Mute / Solo 必须通过 MIDI 控制同步实现。

## 12.4 延迟补偿

Windows MIDI 输出可能与 Web Audio、动画存在不同延迟。

不要写死一个常量。

```ts
interface MidiLatencyCalibration {
  outputLatencyMs: number;
  visualOffsetMs: number;
}
```

设置提供：

```text
Windows MIDI 延迟补偿：0—300 ms
```

调度：

```text
MIDI 事件时间
= Transport 目标时间
- outputLatencyMs
```

如果系统输出不可提前调度，则视觉时间需要反向补偿。

---

# 13. Voice Manifest 与许可证管理

```ts
interface VoiceManifest {
  id: string;
  label: string;

  backend:
    | "web-soundfont"
    | "tone"
    | "windows-midi";

  source:
    | "builtin"
    | "musescore-general"
    | "freepats"
    | "vsco2-ce"
    | "windows-gm";

  roleCompatibility: InstrumentRole[];
  register: [number, number];

  gm?: {
    bankMsb?: number;
    bankLsb?: number;
    program0: number;
    percussion?: boolean;
  };

  asset?: {
    url: string;
    format: "sf2" | "sf3" | "sfz" | "ogg";
    preload: "eager" | "lazy";
    estimatedBytes: number;
  };

  license: {
    id: string;
    attributionRequired: boolean;
    notice: string;
    sourceUrl: string;
  };

  fallbackVoiceIds: string[];
}
```

## 13.1 License Registry

所有第三方音色必须进入统一表：

```ts
interface LicenseRecord {
  sourceId: string;
  title: string;
  licenseId: string;
  attributionText: string;
  sourceUrl: string;
  redistributable: boolean;
}
```

构建时生成：

```text
THIRD_PARTY_SOUNDS.md
设置 → 关于 → 开放音源
```

## 13.2 不打包 Windows gm.dls

`windows-gm` Manifest 只记录系统能力：

```ts
{
  source: "windows-gm",
  asset: undefined,
  license: {
    notice:
      "Uses the MIDI synthesizer installed on the user's Windows system.",
  },
}
```

不能读取后复制到项目资源目录。

---

# 14. Creature Definition 与 Phrase Dialect

```ts
interface CreatureDefinition {
  id: string;
  label: string;

  supportedRoles: InstrumentRole[];
  defaultRole: InstrumentRole;

  phraseDialectId: string;
  defaultVoiceId: string;
  compatibleVoiceIds: string[];

  visualSkinId: string;
}
```

```ts
interface PhraseDialect {
  id: string;

  rhythmOperators: string[];
  pitchOperators: string[];
  articulationOperators: string[];

  register: [number, number];

  phrasePolicy: {
    minBars: number;
    maxBars: number;
    density: number;
    restBias: number;
    motifRetention: number;
    mutationLimit: number;
  };
}
```

示例：

```ts
const saxBeetle = defineCreature({
  id: "sax-beetle",
  label: "Sax Beetle",

  supportedRoles: ["lead", "counterline"],
  defaultRole: "lead",

  phraseDialectId: "bebop-reed",
  defaultVoiceId: "web:freepats:tenor-sax-small",

  compatibleVoiceIds: [
    "web:freepats:tenor-sax-small",
    "web:gm:66",
    "win:gm:65",
    "win:gm:66",
    "win:gm:67",
  ],

  visualSkinId: "beetle-sax-blue",
});
```

---

# 15. 避免代码膨胀的规则

## 15.1 禁止每种乐器一个 Generator

保留少量通用 Generator：

```text
Drum Generator
Bass Generator
Harmony Generator
Riff Generator
Lead Generator
Counterline Generator
Texture Generator
```

Sax、Trumpet、Clarinet、Flute 复用 Lead / Counterline。

Piano、Organ、Guitar 复用 Harmony / Riff / Lead。

## 15.2 禁止 Core 判断 Voice

错误：

```ts
if (voiceId === "win:gm:66") {
  // ...
}
```

Core 只认识：

```text
role
dialect
tonal context
articulation
```

## 15.3 禁止 Style × Instrument 条件矩阵

错误：

```ts
if (style === "jazz" && instrument === "sax") {}
if (style === "rock" && instrument === "guitar") {}
```

正确：

```text
Style Profile
+ Phrase Dialect
+ Registered Operators
```

## 15.4 新增虫子审查

新增虫子时检查：

```text
是否修改 Jam Core？
是否复制 Generator？
是否添加多个 species if？
是否把音源路径写进 Phrase Engine？
是否缺少 fallback Voice？
是否登记许可证？
```

只要前三项出现“是”，应先重构再合并。

---

# 16. 推荐目录结构

```text
src/
├── engine/
│   ├── core/
│   │   ├── timeline/
│   │   ├── groove/
│   │   ├── tonal/
│   │   ├── harmony/
│   │   ├── arrangement/
│   │   ├── interaction/
│   │   └── scheduler/
│   │
│   ├── generators/
│   │   ├── drumGenerator.ts
│   │   ├── bassGenerator.ts
│   │   ├── harmonyGenerator.ts
│   │   ├── riffGenerator.ts
│   │   ├── leadGenerator.ts
│   │   ├── counterlineGenerator.ts
│   │   └── textureGenerator.ts
│   │
│   └── operators/
│       ├── rhythm/
│       ├── pitch/
│       └── articulation/
│
├── content/
│   ├── creatures/
│   ├── dialects/
│   ├── voices/
│   ├── styles/
│   ├── skins/
│   └── licenses/
│
├── audio/
│   ├── AudioBackend.ts
│   ├── AudioBackendRouter.ts
│   ├── capabilities.ts
│   ├── voiceRegistry.ts
│   │
│   ├── web-soundfont/
│   │   ├── WebSoundFontBackend.ts
│   │   └── soundFontLoader.ts
│   │
│   ├── tone/
│   │   └── ToneAudioBackend.ts
│   │
│   └── windows-midi/
│       ├── WindowsMidiBackend.ts
│       ├── MidiChannelAllocator.ts
│       ├── windowsMidiBridge.ts
│       └── gmPrograms.ts
│
├── settings/
│   ├── audioSettings.ts
│   └── migrations/
│
└── verifier/
    ├── audioMapping/
    ├── midi/
    └── contentRegistry/
```

Jam Core 不导入 `audio/` 或 `content/voices/`。

---

# 17. 设置与状态迁移

## 17.1 保存稳定 ID

```ts
interface CreatureAudioPreference {
  requestedVoiceId: string;
  lastWebVoiceId?: string;
  lastWindowsVoiceId?: string;
}
```

用户切换后端后，可以恢复该后端上次选择。

## 17.2 旧设置迁移

旧设置可能只保存：

```ts
{
  instrument: "sax"
}
```

迁移为：

```ts
{
  requestedVoiceId: "web:gm:66",
  lastWebVoiceId: "web:gm:66",
}
```

## 17.3 WIN Voice 不可用

如果保存了：

```text
win:gm:66
```

但应用运行在 Web：

```text
requestedVoiceId 保留
resolvedVoiceId → web:gm:66
```

不要永久覆盖用户原始选择。

---

# 18. 音源加载与资源体积

## 18.1 默认包

建议只预装一个压缩 GM SoundFont，或现有轻量 Web Audio 音色。

目标：

```text
首次可播放资源尽量控制在 15—40 MiB
```

## 18.2 专用音源按需加载

点击虫子或切换音色时再加载：

```text
Tenor Sax Small
Drawbar Organ
Finger Bass
Jazz Guitar Small
Clarinet
```

## 18.3 大型音源不默认打包

以下不进入默认包：

- 完整失真吉他库；
- 大型钢琴多力度库；
- 完整 VSCO；
- 完整多通道鼓库；
- 多种萨克斯全套。

做成可选 Sound Pack。

## 18.4 缓存

```text
下载
→ 校验版本
→ IndexedDB / Electron Cache
→ Voice Registry 标记 ready
```

不让同一音源重复下载。

---

# 19. 后端能力差异

```ts
interface AudioBackendCapabilities {
  supportsPerCreatureGain: boolean;
  supportsPerCreaturePan: boolean;
  supportsPitchBend: boolean;
  supportsCustomEffects: boolean;
  supportsOfflineRender: boolean;
  supportsExactScheduling: boolean;
}
```

## Web SoundFont

通常支持：

- 统一混音；
- 录音和导出；
- 应用内效果；
- 较稳定跨平台声音。

## Windows MIDI

支持：

- 系统 GM 音色；
- Program Change；
- MIDI CC；
- 无需下载音源。

限制：

- 声音可能因系统输出环境不同；
- 不进入 Tone.js Master Bus；
- 应用内 Reverb、Compressor、Limiter 不一定可控；
- 离线 WAV 导出不能直接复用；
- 调度延迟需要校准；
- 纯 Web 构建不可用。

UI 不应假装所有后端能力相同。

---

# 20. 故障降级策略

## 20.1 初始化失败

```text
WindowsMidiBackend 初始化失败
→ 保持 Jam 运行
→ 切换 WebSoundFontBackend
→ 显示一次非阻塞提示
```

## 20.2 输出设备消失

```text
发送 All Notes Off
→ 标记 backend unhealthy
→ 切换 Web fallback
→ 保留 Timeline、Section 和 seed 状态
```

## 20.3 专用音色加载失败

```text
专用 FreePats / VSCO Voice
→ Web GM 相同乐器
→ Existing Synth Role Fallback
```

## 20.4 后端切换时挂音

切换流程必须：

```text
Stop scheduling
→ All Notes Off
→ Dispose old backend
→ Initialize new backend
→ Prepare voices
→ Resume at next bar boundary
```

不要在十六分音符中途直接切换。

---

# 21. 测试与 Verifier

Jam verifier 继续只验证抽象音乐事件。

新增独立音频映射测试。

## 21.1 Voice Registry

- 所有 Creature 的 defaultVoiceId 存在；
- 所有 compatibleVoiceIds 存在；
- 所有 Voice 有 fallback；
- 所有第三方 Voice 有许可证记录；
- 所有 Program Number 在 0—127；
- Percussion Voice 使用正确通道类型。

## 21.2 Windows MIDI

Mock MIDI Output：

```text
Program Change
Note On
Note Off
CC7
CC10
CC11
CC64
All Notes Off
```

验证：

- 一只旋律虫一个通道；
- Channel 10 保留给打击乐；
- 后端切换后无挂音；
- Mute / Solo 映射正确；
- Program Change 不影响其他虫子；
- 8 虫场景无通道冲突。

## 21.3 设置 UI

- 非 Windows 不显示可用开关；
- Windows 未检测到输出时禁用；
- 开启后出现 WIN 选项；
- 关闭后 WIN 选项消失；
- 原 WIN 选择自动回退；
- 重新开启后恢复上次 WIN 音色。

## 21.4 确定性

同一个 seed：

```text
Web backend
Windows MIDI backend
```

必须产生完全相同的 `PerformanceEvent` 序列。

只允许渲染结果不同。

## 21.5 Reference Band

### Rock Reference

```text
Drum
Bass
Guitar Mantis
Lead Guitar / Sax
```

### Jazz Reference

```text
Ride Drum
Bass
Organ Cicada / Piano Spider
Sax Beetle
```

两套都需要：

- 关闭复杂互动后已经可辨认；
- 切换 WEB / WIN 不改变节奏和音高；
- WIN 模式下所有乐器 Program 正确；
- Web 专用包不可用时回退稳定。

---

# 22. 分阶段实施顺序

## 阶段 A：代码边界

1. 提取 `PerformanceEvent`；
2. 建立 `AudioBackend`；
3. 包装现有 Tone / Web Audio；
4. 建立 `AudioBackendRouter`；
5. Jam Core 禁止引用音频对象。

验收：

> 现有功能不变，音频后端可被替换。

## 阶段 B：Voice Registry

1. `VoiceManifest`；
2. `CreatureDefinition`；
3. `PhraseDialect`；
4. `LicenseRegistry`；
5. fallback 解析；
6. 设置迁移。

验收：

> 新增一个音色不需要修改 Generator。

## 阶段 C：GM Web 后端

1. 接入 SoundFont runtime；
2. 加载 GM SoundFont；
3. GM Program 映射；
4. Drum Channel；
5. Lazy Voice Preparation。

验收：

> 新虫子可通过 GM 音色快速全部发声。

## 阶段 D：Windows MIDI

1. 平台能力检测；
2. Windows 原生 MIDI bridge；
3. 输出设备枚举；
4. `WindowsMidiBackend`；
5. Channel Allocator；
6. CC / Program / Note 映射；
7. 延迟补偿；
8. 后端切换。

验收：

> 勾选后出现 WIN 音色，并可稳定播放 Microsoft GS Wavetable Synth。

## 阶段 E：开放专用音色

优先：

1. Finger Bass；
2. Drawbar Organ；
3. Tenor Sax；
4. Jazz Clean Guitar；
5. Clarinet；
6. Jazz / Acoustic Drum。

验收：

> 专用包明显改善现实质感，同时不影响首屏和 Core。

## 阶段 F：新增虫子

第一批：

```text
Guitar Mantis
Organ Cicada
Piano Spider
Sax Beetle
Trumpet Firebug
Mallet Firefly
```

第二批：

```text
Trombone Stag
Clarinet Weevil
Flute Moth
String Moth
Percussion Ant
```

验收：

> 新增虫子主要是 content 配置，不产生新的引擎分支。

---

# 23. 完成标准

## 功能

- Windows 桌面版有“使用 Windows MIDI”开关；
- 成功连接后，音色选择出现 `WIN` 来源；
- 支持 Microsoft GS Wavetable Synth；
- 用户可以逐只虫子选择 WEB 或 WIN 对应音色；
- 后端切换不会重置 Jam；
- 不支持的平台不会出现误导性选项；
- 新增至少 6 只官方虫子；
- 所有虫子都有 Web fallback。

## 听感

- Rock Reference 的 Guitar、Bass、Drum 更接近真实乐器；
- Jazz Reference 的 Organ、Sax、Bass 和 Ride 更清晰；
- Windows MIDI 模式具有用户喜欢的经典 GM 听感；
- Web 专用音色比统一合成器更有角色差异；
- 音源更换不改变音乐结构。

## 架构

- Jam Core 零音频依赖；
- 不存在每种乐器一个 Generator；
- 不在 Core 中判断 WIN / SF2 / Tone；
- Voice、Dialect、Visual 独立；
- 新增虫子不修改 Scheduler；
- 所有第三方资源许可证可追踪；
- TypeScript 检查通过；
- 原 verifier 标准不放宽。

---

# 24. 暂时不做

- 将 Windows `gm.dls` 复制进仓库；
- 在纯浏览器中伪装 Windows MIDI；
- 为每个乐器写独立 AudioBackend；
- 一次打包完整 VSCO；
- 默认安装超大型失真吉他或钢琴库；
- 支持任意 VST；
- 支持用户运行任意 SoundFont 脚本；
- 为每个虫子增加独立调式；
- 为 WEB 和 WIN 维护两套音乐算法；
- 在 Core 中加入平台判断；
- 为 128 个 GM Program 全部设计官方虫子。

---

# 25. 参考资源与许可证

## Windows MIDI

- Microsoft MIDI documentation  
  https://learn.microsoft.com/windows/apps/develop/media-authoring-processing/midi

说明：

- Windows 桌面应用可以枚举 MIDI 输出；
- Microsoft GS Wavetable Synth 可作为系统 MIDI 输出；
- 桌面场景可以使用系统的 General MIDI DLS 声库；
- 不将系统音色文件重新分发。

## SpessaSynth

- Repository  
  https://github.com/spessasus/SpessaSynth
- Core  
  https://github.com/spessasus/spessasynth_core

用途：

- TypeScript；
- SF2 / SF3 / DLS / MIDI；
- 浏览器与 Web Audio 适配；
- Apache-2.0。

## MuseScore General

- MuseScore SoundFonts documentation  
  https://musescore.org/en/handbook/2/soundfonts-and-sfz-files

用途：

- GM 音色基础回退；
- SF3 体积较适合通用 Web 包；
- 使用时保留对应 MIT 许可证与 notices。

## FreePats

- Main page  
  https://freepats.zenvoid.org/
- Licenses  
  https://freepats.zenvoid.org/licenses.html
- Tenor Saxophone  
  https://freepats.zenvoid.org/Reed/saxophone.html
- Electric Organ  
  https://freepats.zenvoid.org/Organ/electric-organ.html
- Clean Electric Bass  
  https://freepats.zenvoid.org/ElectricGuitar/clean-electric-bass.html
- Clean Electric Guitar  
  https://freepats.zenvoid.org/ElectricGuitar/clean-electric-guitar.html
- Clarinet  
  https://freepats.zenvoid.org/Reed/clarinet.html
- Acoustic Drum Kit  
  https://freepats.zenvoid.org/Percussion/acoustic-drum-kit.html

优先选用 CC0 项目；CC BY 项目必须生成 attribution。

## VSCO 2 Community Edition

- Official page  
  https://versilian-studios.com/vsco-community/
- Repository  
  https://github.com/sgossner/VSCO-2-CE

用途：

- Trumpet；
- Trombone；
- Flute；
- Strings；
- 其他管弦音色。

许可证：

```text
CC0
```

## Virtuosity Drums

- Official page  
  https://versilian-studios.com/virtuosity-drums/

用途：

- 偏 Jazz 的开放鼓组；
- 可作为后续 Jazz Reference 专用包；
- 不必在第一版完整打包。
