/* ============================================================
   INSECTRA — Engine 类型契约
   本文件是 engine / audio / UI 三方代理的公共接口，签名不可变。
   ============================================================ */

// ---------- 物种与枚举 ----------
export type Species = "drum" | "bass" | "chord" | "lead";
export type StyleLanguage = "rock-punk" | "bebop";
/** 阶段 F（§19）：多风格融合层风格 id 空间（环境层 / 虫子原生层 / 互动影响层） */
export type StyleId = "rock-punk" | "bebop" | "house" | "techno" | "jazz";
export type TimeFeel = "ahead" | "behind" | "swing" | "free-drift" | "on-beat";
export type RhythmStructure =
  | "syncopated"
  | "triplet"
  | "repetitive"
  | "cross-bar"
  | "irregular-group"
  | "polyrhythmic";
export type PhraseShape =
  | "short-fragments"
  | "long-lines"
  | "sparse"
  | "dense"
  | "gradual"
  | "burst";
export type InteractionType =
  | "respond"
  | "imitate"
  | "interrupt"
  | "contradict"
  | "follow"
  | "persist"
  | "leave-space";
export type Layer = "foreground" | "midground" | "background";
export type HeartbeatMode =
  | "always-audible"
  | "audible-on-instability"
  | "internal-only";
export type EnvironmentMode = "fixed" | "user-driven" | "auto-breathe";
export type ShapeCommand =
  | "more-respond"
  | "more-space"
  | "less-interrupt"
  | "enter-later"
  | "less-imitate"
  | "more-persist";
export type TrackMode = "per-creature" | "per-species" | "per-function";

// ---------- 阶段 A：事件职责分层（§4） ----------
export type MusicalLayer = "foundation" | "support" | "ornament";

// ---------- 阶段 B：Chord 虫职责（§10） ----------
export type ChordFunction =
  | "harmonic-bed"
  | "comping"
  | "rhythmic-stab"
  | "color";

// ---------- 阶段 C：编曲功能标签（§21/§22） ----------
export type MusicalFunction =
  | "foundation"
  | "harmony-bed"
  | "support"
  | "foreground"
  | "fill"
  | "resting";

// ---------- 风格向量（§8.4，8 维连续混合）----------
export interface StyleVector {
  repetition: number;
  syncopation: number;
  tripletBias: number;
  harmonicMotion: number;
  chromaticTension: number;
  phraseDensity: number;
  interruptionRate: number;
  commonPulseStrength: number;
}

// ---------- 虫子预设（DIY 九项 + 声音亚型）----------
export interface CreaturePreset {
  id: string;
  name: string;
  species: Species;
  soundVariant: string;
  styleLanguage: StyleLanguage;
  /** 阶段 F（§19）：虫子原生风格身份；缺省 = styleLanguage（向后兼容） */
  nativeStyleId?: StyleId;
  timeFeel: TimeFeel;
  rhythmStructure: RhythmStructure;
  phraseShape: PhraseShape;
  primaryInteraction: InteractionType;
  secondaryInteraction: InteractionType;
  environmentResistance: number; // 0–1
  baseInfluence: number; // 0–1
  spriteSeed: number;
  /** 像素外观：0 标准 / 1 舞台强化 / 2 抽象舒适；只影响视觉。 */
  appearanceVariant?: 0 | 1 | 2;
  /** 双模式音色："8bit"（默认，街机/chip 质感）| "real"（真实乐器质感合成） */
  soundMode?: "8bit" | "real";
  /** 内容注册层 ID；缺失时按旧四物种映射，保持旧存档兼容。 */
  creatureDefinitionId?: import("@/content/types").CreatureDefinitionId;
  /** 内容层演奏职能；Jam Core 可忽略，UI 与后续方言算子保持稳定 ID。 */
  instrumentRole?: import("@/content/types").InstrumentRole;
  /** 内容层 Phrase Dialect 稳定 ID；不把具体乐器条件写入 Core。 */
  phraseDialectId?: string;
  /** 用户请求的稳定 voice id；解析后的实际 voice 不回写覆盖它。 */
  requestedVoiceId?: string;
}

// ---------- 音乐事件（引擎产出，audio 代理调度）----------
export interface MusicalEvent {
  id: string;
  creatureId: string;
  role: "bass" | "lead" | "chord" | "percussion";
  midiNotes: number[];
  startBeat: number;
  durationBeats: number;
  velocity: number;
  motifId?: string;
  sourceMotifId?: string;
  /** 阶段 A（§4）：事件职责分层，缺省按 support 处理 */
  layer?: MusicalLayer;
  /** 阶段 B（§10）：chord 事件职责（harmonic-bed 事件恒为 foundation） */
  chordFunction?: ChordFunction;
  interaction?: {
    type:
      | "continue"
      | "respond"
      | "imitate"
      | "take-over"
      | "interrupt"
      | "contradict"
      | "leave-space";
    targetCreatureId?: string;
  };
  articulation?:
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

/** 后端无关的统一演奏事件；MusicalEvent 旧名继续服务现有 API。 */
export interface PerformanceEvent
  extends Omit<MusicalEvent, "midiNotes" | "articulation"> {
  pitches: number[];
  articulation:
    | "normal"
    | "accent"
    | "legato"
    | "staccato"
    | "scoop"
    | "fall"
    | "swell";
}

export function toPerformanceEvent(event: MusicalEvent): PerformanceEvent {
  return {
    ...event,
    pitches: event.midiNotes,
    articulation: event.articulation ?? "normal",
  };
}

// ---------- 关系事件（可解释气泡 / 关系线的数据源）----------
export interface RelationshipEvent {
  id: string;
  sourceCreatureId: string;
  targetCreatureId?: string;
  type:
    | "listen"
    | "respond"
    | "imitate"
    | "rewrite"
    | "take-over"
    | "interrupt"
    | "resist-environment"
    | "push-style";
  startBeat: number;
  durationBeats: number;
  label: string;
}

// ---------- 稳定度指标（§11.2）----------
export interface StabilityMetrics {
  activeVoiceCount: number;
  rhythmicDensity: number;
  phaseDispersion: number;
  heartbeatDeviation: number;
  interruptionStreak: number;
  silenceRatio: number;
  harmonicTension: number;
  noveltyRatio: number;
}

// ---------- 环境状态（§8 风格环境 + §11 心跳/稳定度）----------
export interface EnvironmentState {
  bpm: number;
  timeSignature: [number, number];
  style: StyleVector;
  stylePosition: number; // 0 = Rock/Punk，1 = Bebop
  environmentMode: EnvironmentMode;
  complexity: number; // 0–1
  tension: number; // 0–1
  assimilationPressure: number; // 0–1
  heartbeatMode: HeartbeatMode;
  heartbeatStrength: number; // 0–1
  stability: number; // 0–1，<0.35 = 失控边缘
}

// ---------- 每 16 分步进的帧（advance 返回值）----------
export interface JamFrame {
  beat: number;
  musicalEvents: MusicalEvent[];
  relationshipEvents: RelationshipEvent[];
  environmentState: EnvironmentState;
  layerAssignments: Record<string, Layer>; // creatureId -> Layer
  stabilityMetrics: StabilityMetrics;
}

// ---------- UI 低频轮询视图 ----------
export interface CreatureView extends CreaturePreset {
  state: "listening" | "entering" | "active" | "exiting";
  layer: Layer;
  currentMotifId?: string;
  lastInteractionLabel?: string;
  // —— 乐队感重构新增（可选，保证旧代码兼容）——
  volumeDb?: number; // mixer 音量（dB），默认 0
  muted?: boolean; // mixer 静音，默认 false
  soloed?: boolean; // mixer 独奏，默认 false
  isLead?: boolean; // 当前主导声部，默认 false
  // —— 阶段 C（§21 编曲混音分层）：Final Gain = userGain × arrangementGain × safetyGain ——
  arrangementGain?: number; // 编曲增益（bed 较低稳定 / lead 主导提升 / fill 提升后恢复 / background 不为 0）
  musicalFunction?: MusicalFunction; // 当前编曲功能标签
  // —— 阶段 E（§18.8 Phrase Grammar）：当前乐句阶段 ——
  phraseStage?: "opening" | "development" | "climax" | "ending";
}

export interface JamSnapshot {
  beat: number;
  bar: number;
  beatInBar: number;
  creatures: CreatureView[];
  environment: EnvironmentState;
  metrics: StabilityMetrics;
  /** 最近的虫群提醒（阶段 D 互动可视化 + 系统事件），新的在末尾，最多保留 12 条 */
  notices: JamNotice[];
}

// ---------- 虫群提醒（阶段 D：互动结果可视化；引擎代理填充，UI 代理渲染）----------
export type JamNoticeKind =
  | "motif-transfer" // 动机跨虫传播（rhythm / contour / ending transfer）
  | "motif-transform" // 动机被改写（每轮只改一个维度）
  | "interaction" // 虫子互动（呼应/打断/让位等）
  | "section" // 段落切换（Intro/Main/Break/Solo/Return）
  | "harmony" // 和声探索（离调/回归 Tonic 等，阶段 E）
  | "system"; // 入离场、seed、调性等系统事件

export interface JamNotice {
  id: number; // 单调递增
  beat: number; // 发生时的 beat
  creatureId: string | null; // 关联虫；null = 全局
  targetCreatureId?: string | null; // 动机传播的目标虫
  kind: JamNoticeKind;
  text: string; // 中文短句（≤ 16 字）
  textEn: string; // 英文短句（≤ 32 字符）
}

// ---------- Jam 模式（§13）----------
export type JamMode = "loop" | "user-control";

// ---------- 每虫实时混音（§18 / §20）----------
export interface CreatureMixerPatch {
  volumeDb?: number;
  muted?: boolean;
  soloed?: boolean;
}

export interface EngineConfig {
  bpm: number;
  timeSignature: [number, number];
  seed: number;
  // —— 乐队感重构新增（可选）——
  mode?: JamMode; // 默认 "loop"
  key?: string; // 调性中心（如 "C" / "A" / "F#"），默认 "C"
  /** 阶段 F（§19）：显式环境层风格（house / techno / jazz 等）；缺省由 stylePosition 推导 */
  environmentStyle?: StyleId;
}

// ---------- 引擎公开 API（engine 代理实现，audio 代理调用）----------
export interface JamEngineAPI {
  setSeed(seed: number): void;
  setTransport(bpm: number, timeSignature: [number, number]): void;
  setEnvironment(
    patch: Partial<
      Pick<
        EnvironmentState,
        | "stylePosition"
        | "environmentMode"
        | "complexity"
        | "tension"
        | "assimilationPressure"
        | "heartbeatMode"
      >
    >
  ): void;
  addCreature(preset: CreaturePreset): void;
  removeCreature(id: string): void; // 优雅离场，不硬切乐句
  shapeCreature(id: string, cmd: ShapeCommand): void;
  advance(beat: number): JamFrame; // 每个 16 分步进调用一次
  getSnapshot(): JamSnapshot; // UI 低频轮询
  getEventsInRange(fromBeat: number, toBeat: number): MusicalEvent[];
  getRelationshipEventsInRange(
    fromBeat: number,
    toBeat: number
  ): RelationshipEvent[];

  // ---------- 乐队感重构：模式 / 调性 / Mixer（§13 §18 §20）----------
  setMode(mode: JamMode): void;
  setKey(key: string): void; // 下一小节边界生效
  setCreatureMixer(id: string, patch: CreatureMixerPatch): void;

  // ---------- User-Control 指令（§13，Pending Command 量化到合法边界 §19）----------
  nextSection(): void;
  lockSection(locked: boolean): void;
  setLeadCreature(id: string): void;
  triggerFill(): void;
  triggerSolo(id: string): void;
  triggerBreak(): void;
  returnToGroove(): void;
  nextChord(): void;
  lockChord(locked: boolean): void;

  /** 阶段 F（§19）：设置环境层风格（下一小节边界生效）；可选方法，不破坏旧调用方 */
  setEnvironmentStyle?(style: StyleId): void;

  /** 调试 / 验证统计（可选方法，不破坏旧调用方） */
  getEngineStats?(): EngineStats;
}

/** 引擎内部统计（验证器用，可选暴露） */
export interface EngineStats {
  /** overlay 修改过的事件数（累计） */
  overlayModifiedEvents: number;
  /** Phrase Engine 产出的事件总数（累计） */
  phraseEventsTotal: number;
  /** 每小节实际使用的和声槽（滚动记录） */
  harmonyLog: {
    bar: number;
    rootPc: number;
    chordPcs: number[];
    scalePcs: number[];
    label: string;
  }[];
  /** 当前段落类型与起始小节 */
  section: { type: string; startBar: number; lengthBars: number };
  /** 当前主导虫子 */
  leadCreatureId?: string;
  /** Fill 发生的起始 beat 记录（验证 Fill 在合法段尾） */
  fillBeats: number[];
  // ---------- 阶段 D：动机传播 / 乐句身份（§15-§17，验证器用，滚动有界）----------
  /** Motif Token 跨虫传播记录（rhythm / contour / ending transfer） */
  motifTransfers: {
    bar: number;
    sourceCreatureId: string;
    targetCreatureId: string;
    kind: "rhythm" | "contour" | "ending";
    tokenId: string;
    generation: number;
  }[];
  /** 单维度变奏记录（每轮迭代只改变一个维度，§17） */
  variationLog: { bar: number; creatureId: string; kind: string }[];
  /** 动机生命周期（创建/退役小节 + 变奏次数，验证 4—16 小节寿命） */
  motifLifecycle: {
    creatureId: string;
    motifId: string;
    createdBar: number;
    retiredBar?: number;
    mutations: number;
  }[];
  // ---------- 阶段 E：Global Tonal Context 日志（§18，验证器用）----------
  tonalLog: {
    bar: number;
    mode: string;
    fn: string; // HarmonyFunction
    rootPc: number; // 全局调性根音 pc（恒定 = 统一语境）
    tension: number;
    exploring: boolean;
  }[];
  /** 完整 notice 历史（滚动 ≤256 条；快照内环形缓冲仍 ≤12） */
  noticeLog: JamNotice[];
}

// ---------- 声音亚型官方名单（方案 §7.1）----------
export const SOUND_VARIANTS: Record<Species, string[]> = {
  drum: ["Crushed Kit", "Pixel Kick", "Dusty Break", "Metallic Tick"],
  bass: ["Acid Pulse", "Square Crawl", "Bit Bass", "Soft Mono"],
  chord: ["Dust Keys", "Pixel Guitar", "Tape Pad", "Hollow Chord"],
  lead: ["Glass FM", "Arcade Lead", "Broken Bell", "Thin Laser"],
};

// ---------- 物种元信息 ----------
export const SPECIES_META: Record<
  Species,
  { label: string; labelEn: string; role: MusicalEvent["role"]; colorToken: string }
> = {
  drum: { label: "碎鼓虫", labelEn: "Broken Drum Bug", role: "percussion", colorToken: "--sp-drum" },
  bass: { label: "酸贝斯虫", labelEn: "Acid Bass Bug", role: "bass", colorToken: "--sp-bass" },
  chord: { label: "低保真和弦虫", labelEn: "Lo-fi Chord Bug", role: "chord", colorToken: "--sp-chord" },
  lead: { label: "FM 主音虫", labelEn: "FM Lead Bug", role: "lead", colorToken: "--sp-lead" },
};

// ---------- 乐队预设（方案 §5.2）----------
export const BAND_PRESETS: Record<
  "rock-punk-jam" | "bebop-drift" | "mixed",
  { label: string; creatures: Omit<CreaturePreset, "id" | "spriteSeed">[] }
> = {
  "rock-punk-jam": {
    label: "Rock/Punk Jam",
    creatures: [
      {
        name: "DRUM-01",
        species: "drum",
        soundVariant: "Crushed Kit",
        styleLanguage: "rock-punk",
        timeFeel: "ahead",
        rhythmStructure: "repetitive",
        phraseShape: "dense",
        primaryInteraction: "persist",
        secondaryInteraction: "respond",
        environmentResistance: 0.4,
        baseInfluence: 0.5,
      },
      {
        name: "BASS-01",
        species: "bass",
        soundVariant: "Acid Pulse",
        styleLanguage: "rock-punk",
        timeFeel: "on-beat",
        rhythmStructure: "repetitive",
        phraseShape: "dense",
        primaryInteraction: "follow",
        secondaryInteraction: "persist",
        environmentResistance: 0.3,
        baseInfluence: 0.6,
      },
      {
        name: "CHORD-01",
        species: "chord",
        soundVariant: "Pixel Guitar",
        styleLanguage: "rock-punk",
        timeFeel: "on-beat",
        rhythmStructure: "syncopated",
        phraseShape: "burst",
        primaryInteraction: "respond",
        secondaryInteraction: "imitate",
        environmentResistance: 0.2,
        baseInfluence: 0.3,
      },
    ],
  },
  "bebop-drift": {
    label: "Bebop Drift",
    creatures: [
      {
        name: "BASS-01",
        species: "bass",
        soundVariant: "Soft Mono",
        styleLanguage: "bebop",
        timeFeel: "swing",
        rhythmStructure: "syncopated",
        phraseShape: "long-lines",
        primaryInteraction: "follow",
        secondaryInteraction: "respond",
        environmentResistance: 0.3,
        baseInfluence: 0.5,
      },
      {
        name: "LEAD-01",
        species: "lead",
        soundVariant: "Glass FM",
        styleLanguage: "bebop",
        timeFeel: "swing",
        rhythmStructure: "irregular-group",
        phraseShape: "long-lines",
        primaryInteraction: "respond",
        secondaryInteraction: "imitate",
        environmentResistance: 0.5,
        baseInfluence: 0.5,
      },
      {
        name: "LEAD-02",
        species: "lead",
        soundVariant: "Broken Bell",
        styleLanguage: "bebop",
        timeFeel: "behind",
        rhythmStructure: "cross-bar",
        phraseShape: "sparse",
        primaryInteraction: "imitate",
        secondaryInteraction: "contradict",
        environmentResistance: 0.6,
        baseInfluence: 0.4,
      },
    ],
  },
  mixed: {
    label: "混合配置",
    creatures: [
      {
        name: "DRUM-01",
        species: "drum",
        soundVariant: "Dusty Break",
        styleLanguage: "rock-punk",
        timeFeel: "on-beat",
        rhythmStructure: "syncopated",
        phraseShape: "burst",
        primaryInteraction: "respond",
        secondaryInteraction: "persist",
        environmentResistance: 0.4,
        baseInfluence: 0.5,
      },
      {
        name: "BASS-01",
        species: "bass",
        soundVariant: "Square Crawl",
        styleLanguage: "rock-punk",
        timeFeel: "behind",
        rhythmStructure: "repetitive",
        phraseShape: "dense",
        primaryInteraction: "follow",
        secondaryInteraction: "respond",
        environmentResistance: 0.3,
        baseInfluence: 0.5,
      },
      {
        name: "LEAD-01",
        species: "lead",
        soundVariant: "Glass FM",
        styleLanguage: "bebop",
        timeFeel: "free-drift",
        rhythmStructure: "cross-bar",
        phraseShape: "short-fragments",
        primaryInteraction: "interrupt",
        secondaryInteraction: "imitate",
        environmentResistance: 0.6,
        baseInfluence: 0.5,
      },
      {
        name: "CHORD-01",
        species: "chord",
        soundVariant: "Tape Pad",
        styleLanguage: "bebop",
        timeFeel: "behind",
        rhythmStructure: "triplet",
        phraseShape: "gradual",
        primaryInteraction: "leave-space",
        secondaryInteraction: "follow",
        environmentResistance: 0.2,
        baseInfluence: 0.3,
      },
    ],
  },
};
