/* ============================================================
   index.ts — createJamEngine：乐队感重构版（§5 总体架构）
   生成层级（§4.2 / §4.3 优先级）：
     段落规划 → GrooveBlueprint（共享节奏协议）→ HarmonyPlan（统一调性）
     → 每声部 PhraseEngine（持续乐句）→ ArrangementDirector（段落/主导/层次）
     → InteractionOverlay（≤30% 修饰）→ 量化调度（PPQ=96 / 16 分步进）。
   对外 API 与事件格式保持兼容（§21）。
   ============================================================ */

import type {
  CreatureMixerPatch,
  CreaturePreset,
  CreatureView,
  EngineConfig,
  EngineStats,
  EnvironmentState,
  JamEngineAPI,
  JamFrame,
  JamMode,
  JamNotice,
  JamNoticeKind,
  JamSnapshot,
  Layer,
  MusicalEvent,
  RelationshipEvent,
  ShapeCommand,
  StabilityMetrics,
  StyleId,
  StyleVector,
} from "./types";
import { Rng } from "./prng";
import { DRUM } from "./motifs";
import { EngineMemory } from "./memory";
import { aggregateStability, computeMetrics } from "./stability";
import {
  createEnvironment,
  updateEnvironmentPosition,
  type EnvironmentController,
} from "./environment";
import {
  influenceBlend,
  nativeProfileFor,
  profileAt,
  styleVectorAt,
  type StyleProfile,
  type SectionType,
} from "./style";
import { buildGrooveBlueprint, STEPS_PER_BAR, stepToBeat, type GrooveBlueprint } from "./groove";
import { buildDrumPattern, type DrumPattern } from "./drums";
import {
  buildHarmonyPlan,
  harmonySlotAt,
  keyToPc,
  type HarmonyPlan,
  type HarmonySlot,
} from "./harmonyPlan";
import {
  genBassPhrase,
  genChordPhrase,
  genLeadPhrase,
  phraseLengthFor,
  realizePitch,
  applyPhraseGrammar,
  phraseStageAt,
  type PhraseGenContext,
  type RelNote,
} from "./phrases";
import {
  CooldownTable,
  VARIATION_KINDS,
  defaultTransferKind,
  extractMotifToken,
  translateMotifToken,
  varyOneDimension,
  type MotifToken,
  type VariationKind,
} from "./motifToken";
import {
  TonalDirector,
  functionForSlotLabel,
  type HarmonyIntent,
} from "./tonal";
import { applyInteractionOverlay, type OverlayTarget } from "./overlay";
import {
  applyPhraseComplexity,
  buildTempoComplexityProfile,
  isFastStreamNotes,
  normalizeMonophonicEvents,
  type PhraseComplexity,
  type TempoComplexityProfile,
} from "./tempo";
import { ArrangementDirector } from "./arrangement";
import { generateHarmonyBed } from "./harmonyBed";
import { buildSectionEnergyPlan, type SectionEnergyPlan } from "./sectionEnergy";
import { applyMixerPatch, defaultMixer, type CreatureMixerState } from "./mixer";
import { applyShapeCommand, baseHabits, clampHabits, type InteractionHabits } from "./interactions";
import { quantizeBeats } from "./timeline";
import { pcInRange } from "./harmony";

const MAX_CREATURES = 8;
const ROLE: Record<CreaturePreset["species"], MusicalEvent["role"]> = {
  drum: "percussion",
  bass: "bass",
  chord: "chord",
  lead: "lead",
};

function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

interface CreatureRT {
  preset: CreaturePreset;
  species: CreaturePreset["species"];
  state: "listening" | "entering" | "active" | "exiting";
  layer: Layer;
  habits: InteractionHabits;
  effProfile: StyleProfile;
  mixer: CreatureMixerState;
  listenUntilBeat: number;
  exitDoneBeat: number;
  // 当前乐句
  phraseStartBeat: number;
  phraseEndBeat: number;
  phraseNotes: RelNote[] | null;
  phraseLengthBars: number;
  motifId?: string;
  variationIndex: number;
  drumPattern: DrumPattern | null;
  // 统计
  influenceScore: number;
  respondedToMe: number;
  lastInteractionLabel?: string;
  interruptCooldown: number;
  // Lead 活动闭环状态
  consecActiveBars: number;
  consecSilentBars: number;
  activityScale: number;
  // §7 快速流状态 / §21 fill 增益恢复
  fastStream: boolean;
  lastFillBeat: number;
  // §12 Harmony Bed 上一 voicing（最小声部移动）
  bedVoicing?: number[];
  // §17 Phrase Identity：乐句有身份，不每轮重置
  identity: {
    createdBar: number; // 核心动机创建小节（寿命 4—16 小节）
    mutationCount: number; // 累计变奏次数
    consecMutations: number; // 连续明显变奏次数（≥2 后至少稳定一轮）
  };
  // §15 Motif Token：当前乐句的可传播 token
  token?: MotifToken;
  // §17 动机生命周期条目（引用 motifLifecycle 中的对象，就地更新）
  lifeEntry?: EngineStats["motifLifecycle"][number];
  // §19 Interaction Influence Style：下一乐句的临时风格影响层
  influenceStyle?: { styleId: StyleId; remainingBars: number };
}

export function createJamEngine(config: EngineConfig): JamEngineAPI {
  // ---------- 传输 ----------
  let bpm = config.bpm;
  let timeSignature: [number, number] = [...config.timeSignature];
  const beatsPerBar = () => (timeSignature[0] * 4) / timeSignature[1];

  // ---------- 模式 / 调性 / 环境 ----------
  let mode: JamMode = config.mode ?? "loop";
  let keyName = config.key ?? "C";
  const envCtl: EnvironmentController = createEnvironment("auto-breathe", 0.5);
  let complexity = 0.5;
  let tension = 0.4;
  let assimilationPressure = 0.5;
  let heartbeatMode: EnvironmentState["heartbeatMode"] = "internal-only";
  let heartbeatStrength = 0.25;

  // ---------- 运行态 ----------
  let rng = new Rng(config.seed);
  let creatures = new Map<string, CreatureRT>();
  let memory = new EngineMemory(beatsPerBar);
  let pendingEvents: MusicalEvent[] = [];
  /** 滚动发射 registry：排放端安全网（key → startBeat），只保留最近 8 拍 */
  const emittedKeys = new Map<string, number>();

  /**
   * 事件唯一提交入口（C9 修复）：
   * 新乐句事件提交前，先替换该 creature 在 [startBeat, endBeat) 窗口内的
   * 旧 pending 事件（含 memory 中的未发声部分），防止旧乐句尾部与新乐句
   * 重叠造成重复发声。Fill/Overlay 必须在调用前合并进 events。
   */
  function commitCreatureWindow(
    c: CreatureRT,
    startBeat: number,
    endBeat: number,
    events: MusicalEvent[]
  ): void {
    pendingEvents = pendingEvents.filter(
      (e) =>
        e.creatureId !== c.preset.id ||
        e.startBeat < startBeat - 1e-9 ||
        e.startBeat >= endBeat - 1e-9
    );
    // memory 中同一窗口内尚未发声的旧事件一并替换（保持 MIDI 导出一致）
    memory.musical.removeWhere(
      (e) =>
        e.creatureId === c.preset.id &&
        e.startBeat >= startBeat - 1e-9 &&
        e.startBeat < endBeat - 1e-9 &&
        e.startBeat >= currentBeat - 1e-9
    );
    const seen = new Set<string>();
    for (const e of events) {
      const k = `${e.startBeat.toFixed(4)}|${e.midiNotes.join(",")}`;
      if (seen.has(k)) continue;
      seen.add(k);
      pendingEvents.push(e);
      memory.musical.push(e);
    }
  }
  let pendingRel: RelationshipEvent[] = [];
  let currentBeat = 0;
  let lastBar = -1;
  let idCounter = 0;
  const nextId = (p: string) => `${p}${idCounter++}`;

  // ---------- 高层规划态 ----------
  let stylePos = envCtl.position;
  let profile = profileAt(stylePos);
  /** 阶段 F（§19）：显式环境层风格 override；缺省由 stylePosition 推导 */
  let envStyleOverride: StyleId | null = config.environmentStyle ?? null;
  const envStyleId = (): StyleId =>
    envStyleOverride ?? (stylePos < 0.5 ? "rock-punk" : "bebop");
  /** §19 环境层风格：override 时接管环境 profile（身份层来源） */
  const envProfile = (): StyleProfile =>
    envStyleOverride ? nativeProfileFor(envStyleOverride) : profileAt(stylePos);
  if (envStyleOverride) profile = nativeProfileFor(envStyleOverride);
  let director = new ArrangementDirector(mode, profile);
  // ---------- §3 统一速度复杂度 Profile（所有声部/Fill/互动共享） ----------
  let tempoProfile: TempoComplexityProfile = buildTempoComplexityProfile(bpm, beatsPerBar());
  // ---------- §14 段落能量计划（barTick 中随段落更新） ----------
  let energyPlan: SectionEnergyPlan = buildSectionEnergyPlan(
    director.section.type,
    director.section.energy
  );
  /** §8 高 BPM：每 Phrase Cycle 最多 1 主 1 次互动（barTick 重置） */
  const interactionQuota = { major: 0, minor: 0 };
  let groove: GrooveBlueprint | null = null;
  let harmonyPlan: HarmonyPlan = buildHarmonyPlan(keyName, profile);
  /** §18 Harmony Director：唯一能提交全局和声变化的模块 */
  let tonal = new TonalDirector(keyToPc(keyName), envStyleId(), rng);
  let chordSlotOffset = 0; // nextChord 累计
  let chordLocked = false;
  let chordLockBar = 0;
  let pendingKey: string | null = null;
  let pendingMode: JamMode | null = null;

  // ---------- 稳定度（契约：帧指标 + 心跳）----------
  let lastStability = 0.8;
  let lastMetrics: StabilityMetrics = {
    activeVoiceCount: 0,
    rhythmicDensity: 0,
    phaseDispersion: 0,
    heartbeatDeviation: 0,
    interruptionStreak: 0,
    silenceRatio: 1,
    harmonicTension: 0,
    noveltyRatio: 0,
  };
  let recentFreshMotifs: { beat: number }[] = [];

  // ---------- 验证统计 ----------
  let overlayModifiedEvents = 0;
  let phraseEventsTotal = 0;
  const harmonyLog: EngineStats["harmonyLog"] = [];
  const fillBeats: number[] = [];

  // ---------- 阶段 D：notices / 动机传播 / 冷却（§15-§17）----------
  /** JamSnapshot.notices 环形缓冲（契约：最多 12 条，新在末尾） */
  const notices: JamNotice[] = [];
  const noticeLog: JamNotice[] = []; // 完整历史（验证器用，≤256）
  let noticeSeq = 0;
  const motifTransfers: EngineStats["motifTransfers"] = [];
  const variationLog: EngineStats["variationLog"] = [];
  const motifLifecycle: EngineStats["motifLifecycle"] = [];
  const tonalLog: EngineStats["tonalLog"] = [];
  /** §16 互动冷却表（pair + type 维度，barTick 推进） */
  const cooldowns = new CooldownTable();

  function pushNotice(
    kind: JamNoticeKind,
    text: string,
    textEn: string,
    creatureId: string | null,
    targetCreatureId?: string | null
  ): void {
    const n: JamNotice = {
      id: noticeSeq++,
      beat: currentBeat,
      creatureId,
      targetCreatureId: targetCreatureId ?? null,
      kind,
      text: text.slice(0, 16),
      textEn: textEn.slice(0, 32),
    };
    notices.push(n);
    if (notices.length > 12) notices.splice(0, notices.length - 12);
    noticeLog.push(n);
    if (noticeLog.length > 256) noticeLog.splice(0, noticeLog.length - 256);
  }

  /** 有界滚动记录（防止长跑发散，§23 稳定性） */
  function pushBounded<T>(arr: T[], item: T, cap: number): void {
    arr.push(item);
    if (arr.length > cap) arr.splice(0, arr.length - cap);
  }

  function currentSlot(bar: number): HarmonySlot {
    const effBar = chordLocked ? chordLockBar : bar;
    const o = tonal.slotOverride(effBar);
    if (o) {
      return {
        bar: effBar,
        rootPc: o.rootPc,
        chordPcs: o.chordPcs,
        scalePcs: o.scalePcs,
        label: `${keyName} ${o.label}`,
      };
    }
    return harmonySlotAt(harmonyPlan, effBar, chordSlotOffset);
  }

  function envSnapshot(): EnvironmentState {
    return {
      bpm,
      timeSignature: [...timeSignature],
      style: styleVectorAt(stylePos) as StyleVector,
      stylePosition: stylePos,
      environmentMode: envCtl.mode,
      complexity,
      tension,
      assimilationPressure,
      heartbeatMode,
      heartbeatStrength,
      stability: lastStability,
    };
  }

  function pushRel(r: RelationshipEvent): void {
    pendingRel.push(r);
    memory.relationship.push(r);
  }

  function announce(label: string, creatureId?: string): void {
    const src = creatureId ?? director.leadCreatureId ?? [...creatures.keys()][0];
    if (!src) return;
    pushRel({
      id: nextId("r"),
      sourceCreatureId: src,
      type: "push-style",
      startBeat: currentBeat,
      durationBeats: 0.5,
      label,
    });
    // 阶段 D 可视化：段落/编曲公告进 notices 环形缓冲
    const SECTION_EN: Record<string, string> = {
      "进入 Break": "Break",
      "回到 Groove": "Return to groove",
      "进入 Solo 段": "Solo section",
      Intro: "Intro",
      "进入 Variation": "Variation",
      "回到 Main": "Main",
      "Return Cue": "Return cue",
      "指定主导": "Lead assigned",
    };
    const en = SECTION_EN[label] ?? (label.startsWith("Solo:") ? "Solo lead" : label);
    pushNotice("section", label, en, creatureId ?? null);
  }

  // ---------- 分层（§12：前中背景；§14：默认同一时刻一个主导）----------
  function assignLayers(): void {
    const list = [...creatures.values()].filter((c) => c.state !== "exiting");
    // §11 Harmony Bed Owner 分配（每小节边界重估，owner 保持稳定）
    director.assignHarmonyBed(
      list.filter((c) => c.species === "chord").map((c) => c.preset.id)
    );
    if (!director.leadCreatureId || !creatures.has(director.leadCreatureId)) {
      // 默认主导：第一只 lead，否则第一只虫
      const lead = list.find((c) => c.species === "lead") ?? list[0];
      director.leadCreatureId = lead?.preset.id;
    }
    const inSolo = director.section.type === "solo";
    for (const c of list) {
      if (c.preset.id === director.leadCreatureId) {
        c.layer = "foreground";
      } else if (c.species === "drum" || c.species === "bass") {
        c.layer = "midground"; // 底盘始终在中景维持 Time/Harmony（§14 Solo）
      } else if (inSolo) {
        c.layer = "background";
      } else {
        c.layer = c.influenceScore > 0.45 ? "midground" : "background";
      }
    }
    // §14 前景声部数量：与 §3 tempo Profile 上限取小；>1 时提拔一只背景 melodic 虫
    const fgAllowed = Math.min(energyPlan.foregroundCount, tempoProfile.maxForegroundCreatures);
    if (fgAllowed >= 2) {
      let best: CreatureRT | undefined;
      for (const c of list) {
        if (c.layer !== "background") continue;
        if (c.species === "drum" || c.species === "bass") continue;
        if (c.preset.id === director.harmonyBed.ownerCreatureId) continue; // bed 稳定在中背景
        if (!best || c.influenceScore > best.influenceScore) best = c;
      }
      if (best) best.layer = "foreground";
    }
  }

  // ---------- 个体 StyleProfile 同化（§16 / 环境抵抗力）----------
  function assimilateProfiles(): void {
    for (const c of creatures.values()) {
      const step = Math.min(0.03, assimilationPressure * (1 - c.preset.environmentResistance) * 0.05);
      if (step <= 0.0004) continue;
      const src = c.effProfile;
      const dst = profile;
      const L = (a: number, b: number) => a + (b - a) * step;
      c.effProfile = {
        ...src,
        grooveLock: {
          bassKickLock: L(src.grooveLock.bassKickLock, dst.grooveLock.bassKickLock),
          chordSlotLock: L(src.grooveLock.chordSlotLock, dst.grooveLock.chordSlotLock),
          commonAccent: L(src.grooveLock.commonAccent, dst.grooveLock.commonAccent),
          swing: L(src.grooveLock.swing, dst.grooveLock.swing),
        },
        motifRetention: L(src.motifRetention, dst.motifRetention),
        variationRate: L(src.variationRate, dst.variationRate),
        fillRate: L(src.fillRate, dst.fillRate),
        // §19 身份层慢速同化（1/4 速率）：walking / comping / approachTone /
        // tripletBias 保持原生风格身份（不被环境快速平均），仅长期缓慢靠拢
        walking: src.walking + (dst.walking - src.walking) * step * 0.25,
        comping: src.comping + (dst.comping - src.comping) * step * 0.25,
        approachTone: src.approachTone + (dst.approachTone - src.approachTone) * step * 0.25,
        tripletBias: src.tripletBias + (dst.tripletBias - src.tripletBias) * step * 0.25,
        hatDensity: L(src.hatDensity, dst.hatDensity),
        ghostRate: L(src.ghostRate, dst.ghostRate),
      };
    }
  }

  /** timeFeel 微时值（§7.2），在 groove swing 之上叠加 */
  function microtiming(c: CreatureRT, stepInGroove: number): number {
    const g = groove;
    const swingOff = g ? g.timingOffsets[stepInGroove % g.timingOffsets.length] : 0;
    let personal = 0;
    switch (c.preset.timeFeel) {
      case "ahead":
        personal = -1 / 12;
        break;
      case "behind":
        personal = 1 / 12;
        break;
      case "free-drift":
        personal = rng.range(-1 / 12, 1 / 12);
        break;
      case "swing":
      case "on-beat":
        personal = 0;
        break;
    }
    return swingOff + personal;
  }

  // ---------- Phrase 生成（§10 §11）----------

  function sectionAllows(c: CreatureRT): boolean {
    const t = director.section.type;
    if (t === "intro") return c.species === "drum" || c.species === "bass";
    if (t === "break") {
      if (c.species === "drum") return true;
      if (c.species === "bass") {
        // §4 底盘职责：唯一活跃 bass 在 Break 中不下班（foundation 不断档）
        const basses = [...creatures.values()].filter(
          (o) => o.species === "bass" && o.state === "active"
        );
        if (basses.length <= 1) return true;
        return rng.chance(0.5);
      }
      // §11/§13：Break 中 Bed 由 Section Plan 显式降级为 Drone（不随机删除）
      if (c.species === "chord") return c.preset.id === director.harmonyBed.ownerCreatureId;
      return false;
    }
    return true;
  }

  /**
   * §12 目标密度：每小节目标 onset 数，随段落能量变化。
   * ArrangementDirector 只给目标，这里把它落成对全体声部的约束。
   */
  function targetOnsetsPerBar(): number {
    return 9 + energyPlan.density * 7; // §14 段落密度曲线（break≈11 / main≈14 / return≈15.7）
  }

  /** 最近 1 小节实际 onset 数（群体密度反馈） */
  function recentBarOnsets(): number {
    return memory.musical.range(currentBeat - beatsPerBar(), currentBeat).length;
  }

  function densityScaleFor(c: CreatureRT): number {
    // Bass/Lead 不做逐音概率抽稀（会打碎乐句连续性 → 孤立单音）：
    // bass 密度由轮换/模板降级承担，lead 密度由 decideLeadActivity 闭环承担。
    if (c.species === "bass" || c.species === "lead") return 1;
    const t: SectionType = director.section.type;
    let s = 1;
    if (t === "solo" && c.preset.id !== director.leadCreatureId) s *= 0.6;
    if (c.layer === "background") s *= 0.7;
    if (lastStability < 0.3) s *= 0.85; // 轻量回收，不破坏乐队底盘
    // 群体目标密度约束（§12）：超过目标按比例收束（鼓/和弦保底下限，
    // 更低的密度需求由「整小节休息」门禁与同物种轮换承担）。
    const target = targetOnsetsPerBar();
    const recent = recentBarOnsets();
    if (recent > target) {
      s *= Math.max(c.species === "chord" ? 0.6 : 0.5, target / recent);
    }
    return s;
  }

  /** 同物种轮换（双 bass/双 chord）：非 owner 在密度超标时整小节休息 */
  function isSpeciesOwner(c: CreatureRT, bar: number): boolean {
    const same = [...creatures.values()].filter(
      (o) => o.species === c.species && o.state !== "exiting"
    );
    if (same.length <= 1) return true;
    const idx = same.findIndex((o) => o.preset.id === c.preset.id);
    return Math.floor(bar / 4) % same.length === idx;
  }

  /** 该声部本小节是否应整体休息（比逐音稀疏更音乐的密度治理） */
  function shouldRestThisBar(c: CreatureRT, bar: number): boolean {
    if (c.species === "drum") {
      // 鼓组骨架常开；双鼓协调时点缀鼓在密度极端超标时整小节让位（§11.4）
      return drumLayOut(c) && recentBarOnsets() > targetOnsetsPerBar() * 1.6;
    }
    // §11：Harmony Bed 属于 foundation，不被密度治理/整小节休息删除
    if (c.species === "chord" && c.preset.id === director.harmonyBed.ownerCreatureId) return false;
    if (c.species === "lead") return false; // lead 由 decideLeadActivity 闭环管理
    const target = targetOnsetsPerBar();
    const recent = recentBarOnsets();
    if (recent <= target) return false;
    // 同物种轮换：非 owner 先休（双 bass / 双 chord 场景）
    if ((c.species === "bass" || c.species === "chord") && !isSpeciesOwner(c, bar))
      return true;
    if (c.species === "bass") return false; // owner bass 是底盘，常开
    if (c.layer === "background") return true;
    // 严重超标时中景也让位（前景/主导声部豁免）
    if (c.layer === "midground" && recent > target * 1.5 && c.preset.id !== director.leadCreatureId)
      return true;
    return false;
  }

  /** 声部最近 N 小节「整小节无声」比例（与 verifier C7 口径一致） */
  function recentBarSilence(c: CreatureRT, bars = 16): number {
    const bpb = beatsPerBar();
    const curBar = Math.floor(currentBeat / bpb + 1e-9);
    const from = Math.max(0, curBar - bars);
    if (curBar - from < 4) return 1;
    let silent = 0;
    for (let b = from; b < curBar; b++) {
      const has = memory.musical
        .range(b * bpb, (b + 1) * bpb)
        .some((e) => e.creatureId === c.preset.id);
      if (!has) silent++;
    }
    return silent / (curBar - from);
  }

  /**
   * Lead 活动闭环（C7）：太满强制休息、太空强制出场，
   * 多 lead 时按 4 小节周期轮换完整乐句出场权。
   * 返回本小节课活动等级并更新连续活跃/静默计数。
   */
  function decideLeadActivity(c: CreatureRT, bar: number): "rest" | "minimal" | "full" {
    const isSoloSection = director.section.type === "solo";
    const isSoloist = c.preset.id === director.leadCreatureId;
    if (isSoloSection && isSoloist) {
      c.consecActiveBars++;
      c.consecSilentBars = 0;
      return "full";
    }
    const sil = recentBarSilence(c);
    // 饿死保护：连续静默 ≥4 小节或留白 >68% → 必须完整出场（绕过一切休息规则）
    if (c.consecSilentBars >= 4 || sil > 0.68) {
      c.consecActiveBars++;
      c.consecSilentBars = 0;
      return "full";
    }
    // 群体密度极端超标：非 solo 主导 lead 整小节让位（底盘鼓/bass/bed 不动）
    if (
      !(isSoloSection && isSoloist) &&
      recentBarOnsets() > targetOnsetsPerBar() * 1.9
    ) {
      c.consecSilentBars++;
      c.consecActiveBars = 0;
      return "rest";
    }
    // 太满保护：连续活跃 ≥4 小节或留白 <25% → 休 1-2 小节
    if (c.consecActiveBars >= 4 || sil < 0.25) {
      c.consecSilentBars++;
      c.consecActiveBars = 0;
      return "rest";
    }
    // 多 lead 轮换：非 owner 支撑性稀疏演奏；留白过低时整小节休息
    const leads = [...creatures.values()].filter(
      (o) => o.species === "lead" && o.state !== "exiting"
    );
    if (leads.length > 1) {
      const idx = leads.findIndex((o) => o.preset.id === c.preset.id);
      if (Math.floor(bar / 4) % leads.length !== idx) {
        if (sil < 0.4 || c.consecActiveBars >= 6) {
          c.consecSilentBars++;
          c.consecActiveBars = 0;
          return "rest";
        }
        c.consecActiveBars++;
        c.consecSilentBars = 0;
        return "minimal";
      }
    }
    c.consecActiveBars++;
    c.consecSilentBars = 0;
    return isSoloSection ? "minimal" : "full";
  }

  function makeGenContext(c: CreatureRT, lengthBars: number, barStartBeat: number): PhraseGenContext {
    const bar = Math.floor(barStartBeat / beatsPerBar());
    return {
      rng,
      style: c.influenceStyle
        ? influenceBlend(c.effProfile, nativeProfileFor(c.influenceStyle.styleId))
        : c.effProfile,
      groove: groove!,
      slot: currentSlot(bar),
      nextSlot: currentSlot(bar + 1),
      lengthBars,
      beatsPerBar: beatsPerBar(),
      energy: energyPlan.energy, // §14 段落能量（bass complexity / lead density）
      complexity,
      tension: Math.max(tension, energyPlan.tension * 0.6),
      densityScale: densityScaleFor(c) * c.activityScale,
      tempo: tempoProfile,
      creature: c.preset,
    };
  }

  /**
   * §5 生成前完整模板复杂度：由编曲目标密度 × tempo.supportScale 决定。
   * 取代旧的逐音 rng 抽稀（densityScale 概率过滤会打碎 Pattern）。
   */
  function phraseComplexityFor(c: CreatureRT): PhraseComplexity {
    const ds = densityScaleFor(c) * c.activityScale;
    const score = ds * tempoProfile.supportScale;
    if (score >= 0.85) return "dense";
    if (score >= 0.5) return "normal";
    return "minimal";
  }

  function emitPhraseEvents(
    c: CreatureRT,
    notes: RelNote[],
    startBeat: number,
    interaction: MusicalEvent["interaction"],
    sourceMotifId: string | undefined,
    motifId: string | undefined
  ): MusicalEvent[] {
    const bpb = beatsPerBar();
    const out: MusicalEvent[] = [];
    const batchSeen = new Set<string>(); // 同批次 同刻+同音 去重
    for (const n of notes) {
      const stepInBar = Math.round((((startBeat + n.offsetBeats) % bpb) + bpb) % bpb * 4);
      // 先定最终发声时间（含微时值），再取该时刻的和声槽：
      // 保证音高始终与发声小节的和弦一致（验收 #5）
      const at = quantizeBeats(startBeat + n.offsetBeats + microtiming(c, stepInBar));
      const noteBar = Math.floor(at / bpb + 1e-9);
      const slot = currentSlot(noteBar);
      let midiNotes: number[];
      let dur = n.durationBeats;
      if (c.species === "chord") {
        const root = pcInRange(slot.rootPc, 52, 48, 60);
        const voicing: number[] = [];
        const count = c.effProfile.comping > 0.4 ? 4 : 3;
        for (const pc of slot.chordPcs.slice(0, count)) {
          let v = root;
          while (((v % 12) + 12) % 12 !== pc) v++;
          // power chord 等 pc 重复时跳过同音重复，保持不同音高
          if (v <= 72 && !voicing.includes(v)) voicing.push(v);
        }
        if (n.pitchOffset === 99) {
          // 张力延伸音必须取自当前音阶（调内 9/13），禁止固定半音外音
          const legal = slot.scalePcs.filter((pc) => !slot.chordPcs.includes(pc));
          if (legal.length > 0) {
            const pc = legal[rng.int(legal.length)];
            let v = root;
            while (((v % 12) + 12) % 12 !== pc) v++;
            if (v <= 72 && !voicing.includes(v)) voicing.push(v);
          }
        }
        // 不足 3 个不同音高时高八度补足（与 bed ≥3 音高口径一致）
        for (let k = 0; voicing.length > 0 && voicing.length < 3 && k < 4; k++) {
          const up = voicing[k % voicing.length] + 12;
          if (up <= 72 && !voicing.includes(up)) voicing.push(up);
        }
        if (voicing.length === 0) continue;
        midiNotes = voicing;
      } else {
        // rock 环境（stylePos<0.5）强制吸附调内音；bebop 允许半音趋近
        midiNotes = [realizePitch(c.species, slot, n.pitchOffset, stylePos < 0.5)];
        if (c.species === "bass") dur = Math.min(dur, 1);
      }
      const ekey = `${at.toFixed(4)}|${midiNotes.join(",")}`;
      if (batchSeen.has(ekey)) continue;
      batchSeen.add(ekey);
      out.push({
        id: nextId("e"),
        creatureId: c.preset.id,
        role: ROLE[c.species],
        midiNotes,
        startBeat: at,
        durationBeats: Math.max(1 / 12, dur),
        velocity: Math.max(1, Math.min(127, n.velocity)),
        motifId,
        sourceMotifId,
        layer: n.layer ?? "support",
        chordFunction:
          c.species === "chord"
            ? // §11：harmonic-bed 只能来自 Bed 管线；非 owner chord 事件为 comping/stab/color
              n.layer === "ornament"
                ? "rhythmic-stab"
                : "comping"
            : undefined,
        interaction,
      });
    }
    return out;
  }

  /** 双鼓协调：排序靠前的鼓是全编制 kit，其余鼓收敛为点缀（§11.4 防频谱挤满） */
  function drumLayOut(c: CreatureRT): boolean {
    for (const o of creatures.values()) {
      if (o.preset.id === c.preset.id) return false; // 之前的鼓都不是活跃 kit
      if (o.species === "drum" && (o.state === "active" || o.state === "entering")) return true;
    }
    return false;
  }

  /**
   * §10—§13 Harmony Bed Owner：每个 Harmony Slot 生成持续和弦。
   * Bed 属于 foundation：较低力度、长时值、不被密度治理删除；
   * Break 由 Section Plan 显式降级为 Drone；Return 恢复完整 Voicing。
   */
  function generateHarmonyBedPhrase(c: CreatureRT, barStartBeat: number): void {
    const bpb = beatsPerBar();
    const bar = Math.floor(barStartBeat / bpb + 1e-9);
    const slotBars = Math.max(1, harmonyPlan.barsPerSlot);
    const inSlot = ((bar % slotBars) + slotBars) % slotBars;
    const slotStartBeat = barStartBeat - inSlot * bpb;
    const slotLenBeats = slotBars * bpb;
    const slot = currentSlot(bar);
    const secType = director.section.type;
    const drone = secType === "break"; // §13 Break：Bed 简化为 Drone
    // §13/§14 Return：恢复完整 Voicing（4 音）；高能量段同样加厚
    const fullVoicing = secType === "return" || energyPlan.energy >= 0.85;
    // §12：Bass 承担根音时可省略低根音
    const bassCoversRoot = [...creatures.values()].some(
      (o) =>
        o.species === "bass" &&
        o.state === "active" &&
        o.phraseEndBeat > barStartBeat + 1e-9
    );
    const bed = generateHarmonyBed({
      slot,
      startBeat: slotStartBeat,
      slotDurationBeats: slotLenBeats,
      previousVoicing: c.bedVoicing, // §12 跨 slot 最小声部移动
      bassCoversRoot,
      drone,
      fullVoicing,
      velocity: drone ? 44 : 54 + rng.int(8), // 较低力度、稳定
    });
    c.bedVoicing = bed.voicing;
    if (!c.motifId || inSlot === 0) c.motifId = nextId("m");
    const events: MusicalEvent[] = [
      {
        id: nextId("e"),
        creatureId: c.preset.id,
        role: "chord",
        midiNotes: bed.event.pitches,
        startBeat: bed.event.startBeat,
        durationBeats: bed.event.durationBeats,
        velocity: bed.event.velocity,
        motifId: c.motifId,
        layer: "foundation",
        chordFunction: "harmonic-bed",
        interaction: { type: "continue" },
      },
    ];
    // §13 段落矩阵：Variation = Bed + 少量 Comping（Main/Solo 不加，Break 只有 Drone）
    if (secType === "variation" && groove) {
      const anchorSteps = groove.backbeatAnchors
        .map((s) => s % STEPS_PER_BAR)
        .filter((v, i, a) => a.indexOf(v) === i);
      // §14 harmonicMotion 驱动 comping 活跃度
      if (anchorSteps.length > 0 && rng.chance(0.3 * tempoProfile.supportScale * (0.5 + energyPlan.harmonicMotion))) {
        const at = quantizeBeats(
          barStartBeat + stepToBeat(anchorSteps[0], bpb) + microtiming(c, anchorSteps[0])
        );
        events.push({
          id: nextId("e"),
          creatureId: c.preset.id,
          role: "chord",
          midiNotes: bed.voicing.slice(0, 3),
          startBeat: Math.max(barStartBeat, at),
          durationBeats: 0.3,
          velocity: 60 + rng.int(10),
          motifId: c.motifId,
          layer: "support",
          chordFunction: "comping",
          interaction: { type: "continue" },
        });
      }
    }
    c.phraseStartBeat = barStartBeat;
    c.phraseEndBeat = slotStartBeat + slotLenBeats; // 覆盖到 slot 末尾
    c.phraseLengthBars = Math.max(1, slotBars - inSlot);
    c.fastStream = false;
    commitCreatureWindow(c, slotStartBeat, slotStartBeat + slotLenBeats, events);
    phraseEventsTotal += events.length;
  }

  /** 鼓：完整 DrumPattern → 事件（§8） */
  function generateDrumPhrase(c: CreatureRT, barStartBeat: number, fillNow: boolean): void {
    const oneShot = fillNow;
    const pattern = buildDrumPattern(rng, c.effProfile, groove!, {
      fillNow,
      oneShot,
      energy: energyPlan.energy * densityScaleFor(c), // §14 drum layer 能量
      prev: c.drumPattern,
      beatsPerBar: beatsPerBar(),
      layOut: drumLayOut(c),
      tempo: tempoProfile,
    });
    c.drumPattern = pattern;
    const bpb = beatsPerBar();
    const motifId = nextId("m");
    c.motifId = motifId;
    const events: MusicalEvent[] = [];
    const stepSeen = new Set<string>(); // 同 step+piece 去重（fill 与 backbeat 碰撞）
    for (const st of pattern.steps) {
      const skey = `${st.step}|${st.piece}`;
      if (stepSeen.has(skey)) continue;
      stepSeen.add(skey);
      const stepInBar = st.step % 16;
      // §4 锚点不跨界：小节头 kick/backbeat 不被 ahead 微时值推回上一小节
      const mt = microtiming(c, stepInBar);
      const off = stepToBeat(st.step, bpb) + (stepInBar === 0 ? Math.max(0, mt) : mt);
      events.push({
        id: nextId("e"),
        creatureId: c.preset.id,
        role: "percussion",
        midiNotes: [st.piece],
        startBeat: quantizeBeats(Math.max(barStartBeat, barStartBeat + off)),
        durationBeats: st.piece === DRUM.openHat ? 0.5 : 0.2,
        velocity: Math.max(1, Math.min(127, st.velocity)),
        motifId,
        layer: st.layer ?? "support",
        interaction: { type: "continue" },
      });
    }
    c.phraseNotes = null; // 鼓的身份在 pattern 锚点里
    c.fastStream =
      pattern.lengthBars > 0 &&
      pattern.steps.length / pattern.lengthBars >= 8;
    c.phraseStartBeat = barStartBeat;
    c.phraseEndBeat = barStartBeat + pattern.lengthBars * bpb;
    c.phraseLengthBars = pattern.lengthBars;
    if (pattern.hasFill) {
      // §8：fill 起点 = pattern 末尾 maxFillBeats 拍内（高 BPM 截断为 1/4—1/2 小节）
      const fillBeatsMax = Math.max(1, Math.min(tempoProfile.maxFillBeats, bpb));
      const fillStart = barStartBeat + pattern.lengthBars * bpb - fillBeatsMax;
      fillBeats.push(fillStart);
      c.lastFillBeat = fillStart;
      pushRel({
        id: nextId("r"),
        sourceCreatureId: c.preset.id,
        type: "push-style",
        startBeat: barStartBeat,
        durationBeats: 0.5,
        label: "段尾 Fill",
      });
      c.lastInteractionLabel = "段尾 Fill";
    }
    commitCreatureWindow(c, barStartBeat, c.phraseEndBeat, events);
    phraseEventsTotal += events.length;
  }

  /** §17 变奏维度标签（motif-transform notices 用，每轮只改一个维度） */
  const VAR_KIND_LABEL: Record<VariationKind, [string, string]> = {
    ending: ["改句尾", "ending"],
    accent: ["改重音", "accents"],
    contour: ["改轮廓", "contour"],
    density: ["增减音符", "density"],
    inversion: ["改转位", "inversion"],
    "rhythm-shift": ["节奏位移", "shift"],
    space: ["改留白", "space"],
  };

  /** 旧动机退役（§17 lifecycle：写入退役小节，验证 4—16 小节寿命） */
  function retireMotif(c: CreatureRT, bar: number): void {
    if (c.lifeEntry && c.lifeEntry.retiredBar === undefined) {
      c.lifeEntry.retiredBar = bar;
    }
  }

  /** 注册新动机生命周期条目 */
  function beginMotifLifecycle(c: CreatureRT, motifId: string, bar: number): void {
    const entry = { creatureId: c.preset.id, motifId, createdBar: bar, mutations: 0 };
    c.lifeEntry = entry;
    pushBounded(motifLifecycle, entry, 128);
  }

  /**
   * §15 Motif Transfer 尝试：从其他活跃虫的 Motif Token 翻译新乐句。
   * 条件：自身核心动机已成熟（§17 ≥4 小节）、§16 配额与冷却允许。
   * 所有互动先转换为 Influence，由下一 Phrase Cycle 消化（§16）。
   */
  function tryMotifTransfer(
    c: CreatureRT,
    bar: number,
    lengthBars: number
  ): { notes: RelNote[]; sourceToken: MotifToken } | null {
    const bpb = beatsPerBar();
    if (!c.phraseNotes || c.phraseNotes.length === 0) return null;
    if (bar - c.identity.createdBar < 4) return null; // §17 核心动机寿命下限
    if (interactionQuota.major >= 1) return null; // §16 每 cycle 1 个主要互动
    const prob =
      0.3 * tempoProfile.interactionScale * (0.5 + c.influenceScore * 0.5);
    if (!rng.chance(prob)) return null;
    const sources = [...creatures.values()].filter(
      (o) =>
        o.preset.id !== c.preset.id &&
        o.state === "active" &&
        o.token &&
        o.token.rhythmShape.length > 0 &&
        o.phraseEndBeat > currentBeat + 1e-9
    );
    if (sources.length === 0) return null;
    const src = rng.weighted(sources, sources.map((s) => 1 + s.influenceScore * 2));
    const pairKey = `${src.preset.id}->${c.preset.id}`;
    if (!cooldowns.canInteract(pairKey, "motif-transfer")) return null;
    const token = src.token!;
    // 70% 按角色默认声部语法翻译，30% 换载体（§15 三类 Transfer）
    const kind = rng.chance(0.7)
      ? defaultTransferKind(c.species)
      : rng.pick(["rhythm", "contour", "ending"] as const);
    const notes = translateMotifToken(
      token,
      c.phraseNotes,
      c.species,
      kind,
      lengthBars * bpb,
      bpb
    );
    if (notes.length === 0) return null;
    cooldowns.register(pairKey, "motif-transfer", 2 + rng.int(3)); // §16 冷却 2—4 小节
    interactionQuota.major++;
    pushBounded(
      motifTransfers,
      {
        bar,
        sourceCreatureId: src.preset.id,
        targetCreatureId: c.preset.id,
        kind,
        tokenId: token.id,
        generation: token.generation + 1,
      },
      128
    );
    pushNotice(
      "motif-transfer",
      `${src.preset.name}→${c.preset.name} 动机`,
      `motif → ${c.preset.name}`,
      src.preset.id,
      c.preset.id
    );
    pushRel({
      id: nextId("r"),
      sourceCreatureId: c.preset.id,
      targetCreatureId: src.preset.id,
      type: "rewrite",
      startBeat: currentBeat,
      durationBeats: 0.5,
      label: `翻译 ${src.preset.name} 的动机`,
    });
    c.lastInteractionLabel = `翻译 ${src.preset.name} 的动机`;
    src.respondedToMe++;
    // §19 Interaction Influence Style：跨风格传播在下一乐句留下影响层
    if (src.preset.styleLanguage !== c.preset.styleLanguage) {
      c.influenceStyle = {
        styleId: src.preset.styleLanguage,
        remainingBars: lengthBars,
      };
    }
    return { notes, sourceToken: token };
  }

  /** 旋律声部：保留身份 / §17 单维度变奏 / 新动机 / §15 动机传播 + overlay */
  function generateMelodicPhrase(c: CreatureRT, barStartBeat: number): void {
    const bpb = beatsPerBar();
    const bar = Math.floor(barStartBeat / bpb + 1e-9);
    // §17 乐句身份：长度只在新建动机时重掷，保留/变奏轮沿用原长度
    const fresh = !c.phraseNotes;
    const lengthBars = fresh
      ? phraseLengthFor(c.preset, c.effProfile, rng)
      : c.phraseLengthBars;
    const ctx = makeGenContext(c, lengthBars, barStartBeat);

    let notes: RelNote[];
    let motifId = c.motifId;
    let sourceMotifId: string | undefined;
    let tokenGeneration: number | null = null; // null = 沿用现有 token

    // ---- §15 Motif Transfer（跨虫传播，替代本轮保留/变奏路径）----
    const transfer = fresh ? null : tryMotifTransfer(c, bar, lengthBars);

    if (transfer) {
      retireMotif(c, bar);
      motifId = nextId("m");
      sourceMotifId = transfer.sourceToken.id;
      notes = transfer.notes;
      c.identity = { createdBar: bar, mutationCount: 0, consecMutations: 0 };
      beginMotifLifecycle(c, motifId, bar);
      tokenGeneration = transfer.sourceToken.generation + 1;
      recentFreshMotifs.push({ beat: currentBeat });
    } else {
      const roll = rng.next();
      const retention = c.effProfile.motifRetention;
      const age = bar - c.identity.createdBar;
      const mustKeep = !fresh && age < 4; // §17 核心动机至少存在 4 小节
      const mustNew = !fresh && age >= 16; // §17 至多 16 小节
      const mustStable = !fresh && c.identity.consecMutations >= 2; // 连变两次后稳定一轮
      if (!fresh && (mustKeep || mustStable || (!mustNew && roll < retention))) {
        // 保留基础乐句身份（稳定轮）
        notes = c.phraseNotes!.map((n) => ({ ...n }));
        c.variationIndex++;
        c.identity.consecMutations = 0;
      } else if (!fresh && !mustNew && roll < retention + c.effProfile.variationRate) {
        // §17 单维度变奏：每轮迭代只改变一个维度
        sourceMotifId = c.motifId;
        motifId = nextId("m");
        const kind = rng.pick(VARIATION_KINDS);
        notes = varyOneDimension(c.phraseNotes!, kind, rng, lengthBars * bpb, bpb);
        c.variationIndex++;
        c.identity.mutationCount++;
        c.identity.consecMutations++;
        if (c.lifeEntry) c.lifeEntry.mutations++;
        tokenGeneration = (c.token?.generation ?? 0) + 1;
        pushBounded(variationLog, { bar, creatureId: c.preset.id, kind }, 256);
        const [zh, en] = VAR_KIND_LABEL[kind];
        pushNotice(
          "motif-transform",
          `${c.preset.name} ${zh}`,
          `${c.preset.name}: ${en}`,
          c.preset.id,
          null
        );
      } else {
        // 新内容：旧动机退役（§17 寿命进入 lifecycle）
        retireMotif(c, bar);
        motifId = nextId("m");
        notes =
          c.species === "bass"
            ? genBassPhrase(ctx)
            : c.species === "chord"
              ? genChordPhrase(ctx)
              : genLeadPhrase(ctx);
        c.variationIndex = 0;
        c.identity = { createdBar: bar, mutationCount: 0, consecMutations: 0 };
        beginMotifLifecycle(c, motifId, bar);
        tokenGeneration = 0;
        recentFreshMotifs.push({ beat: currentBeat });
      }
    }
    if (notes.length === 0) {
      // 保底：至少一个根音/和弦，避免空乐句
      notes = [
        { offsetBeats: 0, durationBeats: bpb, pitchOffset: 0, velocity: 80, accent: true, layer: "foundation" },
      ];
    }

    // ---- InteractionOverlay（§15 + §8：修饰比例上限读取统一 tempo Profile）----
    const targets: OverlayTarget[] = [];
    for (const o of creatures.values()) {
      if (o.preset.id === c.preset.id || o.state === "exiting" || o.state === "listening") continue;
      const targetNotes = o.species === "drum" ? drumPatternAsNotes(o) : o.phraseNotes;
      if (targetNotes && targetNotes.length > 0) {
        targets.push({
          creatureId: o.preset.id,
          creatureName: o.preset.name,
          species: o.species,
          motifId: o.motifId,
          notes: targetNotes,
          influence: o.influenceScore,
        });
      }
    }
    const overlay = applyInteractionOverlay(
      rng,
      c.preset,
      c.habits,
      notes,
      targets,
      tempoProfile.maxInteractionMutation
    );
    // §8：高 BPM 每 Phrase Cycle 最多 1 主 1 次互动；超额时放弃本次修饰
    let used = overlay;
    if (overlay.modified > 0 && tempoProfile.interactionScale < 1) {
      const major = overlay.relLabel !== undefined;
      if ((major && interactionQuota.major >= 1) || (!major && interactionQuota.minor >= 1)) {
        used = { notes, modified: 0 };
      }
    }
    // §16 互动冷却：同一 pair 的 overlay 互动在冷却期内降级为无名修饰
    if (used.relLabel && used.relTargetId) {
      const pairKey = `${c.preset.id}->${used.relTargetId}`;
      if (!cooldowns.canInteract(pairKey, "overlay")) {
        used = { notes: used.notes, modified: used.modified };
      }
    }
    if (used.modified > 0) {
      if (used.relLabel !== undefined) interactionQuota.major++;
      else interactionQuota.minor++;
    }
    overlayModifiedEvents += used.modified;
    let finalNotes = used.notes;
    // Bass 连续性修复（C6）：孤立单音（±1 beat 无邻居）补相邻根音/五音
    if (c.species === "bass") finalNotes = repairBassContinuity(finalNotes);
    // §18.8 Phrase Grammar：Opening 稳定 / Ending 解决（各角色语法解释统一语境）
    finalNotes = applyPhraseGrammar(finalNotes, c.species, ctx.slot, ctx.nextSlot, rng);
    if (used.relLabel) {
      pushRel({
        id: nextId("r"),
        sourceCreatureId: c.preset.id,
        targetCreatureId: used.relTargetId,
        type: used.relType ?? "respond",
        startBeat: barStartBeat,
        durationBeats: 0.5,
        label: used.relLabel,
      });
      c.lastInteractionLabel = used.relLabel;
      if (used.relTargetId) {
        const t = creatures.get(used.relTargetId);
        if (t) t.respondedToMe++;
        // §16 注册冷却（2—3 小节），互动稀疏化
        cooldowns.register(`${c.preset.id}->${used.relTargetId}`, "overlay", 2 + rng.int(2));
        // 阶段 D 可视化：虫子互动进 notices
        const REL_EN: Record<string, string> = {
          respond: "responds to",
          rewrite: "rewrites",
          "take-over": "takes over",
          interrupt: "interrupts",
        };
        pushNotice(
          "interaction",
          used.relLabel,
          `${c.preset.name} ${REL_EN[used.relType ?? "respond"] ?? "→"} ${t?.preset.name ?? ""}`,
          c.preset.id,
          used.relTargetId
        );
      }
    }

    c.phraseNotes = finalNotes; // 乐句身份保留全量；模板降级只作用于发射层
    // §15：刷新自己的 Motif Token（其他虫子下一 Phrase Cycle 可翻译）
    if (tokenGeneration !== null && motifId) {
      c.token = extractMotifToken(motifId, finalNotes, c.preset.id, tokenGeneration, bpb);
    }
    c.phraseLengthBars = lengthBars;
    c.motifId = motifId;
    c.phraseStartBeat = barStartBeat;
    c.phraseEndBeat = barStartBeat + lengthBars * bpb;

    // §5 生成前模板复杂度降级（确定性按层取舍，禁止逐音 rng 抽稀）
    const complexity = phraseComplexityFor(c);
    let emitNotes = applyPhraseComplexity(finalNotes, complexity, bpb, c.species === "lead");

    // §7 快速流并发限制：超过 maxFastStreams 时非主导快速声部改短回答/降级
    if (
      isFastStreamNotes(emitNotes, lengthBars) &&
      c.preset.id !== director.leadCreatureId
    ) {
      const activeStreams = [...creatures.values()].filter(
        (o) =>
          o.preset.id !== c.preset.id &&
          o.state !== "exiting" &&
          o.fastStream &&
          o.phraseEndBeat > barStartBeat + 1e-9
      ).length;
      if (activeStreams >= tempoProfile.maxFastStreams) {
        emitNotes = applyPhraseComplexity(emitNotes, "minimal", bpb, c.species === "lead");
      }
    }
    c.fastStream = isFastStreamNotes(emitNotes, lengthBars);

    const events = emitPhraseEvents(
      c,
      emitNotes,
      barStartBeat,
      used.interaction ?? { type: "continue" },
      used.sourceMotifId ?? sourceMotifId,
      motifId
    );
    // §9 单音规整：bass/lead 统一管道（pad/bed 不应用）
    const normalized =
      c.species === "bass" || c.species === "lead"
        ? normalizeMonophonicEvents(events)
        : events;
    commitCreatureWindow(c, barStartBeat, c.phraseEndBeat, normalized);
    phraseEventsTotal += normalized.length;
  }

  /**
   * Bass 连续性修复（C6 最后保险）：±1 beat 内无邻居的孤立单音，
   * 在其 ±0.5 beat 处补一个根音（首选）或五音；补不了则保持原样。
   * 确定性：只依赖已有音符网格，不用 rng。
   */
  function repairBassContinuity(notes: RelNote[]): RelNote[] {
    const out = [...notes].sort((a, b) => a.offsetBeats - b.offsetBeats);
    const additions: RelNote[] = [];
    for (const n of out) {
      const hasNeighbor = [...out, ...additions].some(
        (o) => o !== n && Math.abs(o.offsetBeats - n.offsetBeats) <= 1 + 1e-9
      );
      if (hasNeighbor) continue;
      let fixed = false;
      for (const [d, p] of [[0.5, 0], [-0.5, 0], [1, 7], [-1, 7]] as const) {
        const t = n.offsetBeats + d;
        if (t < 0) continue;
        const clash = [...out, ...additions].some(
          (o) => Math.abs(o.offsetBeats - t) < 1 / 12 - 1e-9
        );
        if (clash) continue;
        additions.push({
          offsetBeats: quantizeBeats(t),
          durationBeats: 0.25,
          pitchOffset: p,
          velocity: Math.max(40, n.velocity - 20),
          accent: false,
        });
        fixed = true;
        break;
      }
      void fixed;
    }
    return [...out, ...additions].sort((a, b) => a.offsetBeats - b.offsetBeats);
  }

  function drumPatternAsNotes(c: CreatureRT): RelNote[] | null {
    if (!c.drumPattern) return null;
    return c.drumPattern.steps.map((s) => ({
      offsetBeats: stepToBeat(s.step, beatsPerBar()),
      durationBeats: 0.2,
      pitchOffset: 0,
      velocity: s.velocity,
      accent: s.accent,
      piece: s.piece,
    }));
  }

  // ---------- 每小节：高层规划（§4.3 优先级 1-3）----------

  function barTick(bar: number): void {
    const bpb = beatsPerBar();

    // §3：BPM / 拍号变化时在合法小节边界重建统一 Profile
    tempoProfile = buildTempoComplexityProfile(bpm, bpb);
    interactionQuota.major = 0;
    interactionQuota.minor = 0;
    // §16 互动冷却推进 + §19 Interaction Influence 影响层衰减
    cooldowns.tick();
    for (const c of creatures.values()) {
      if (c.influenceStyle && --c.influenceStyle.remainingBars <= 0) {
        c.influenceStyle = undefined;
      }
    }

    // 模式 / 调性切换（合法边界）
    if (pendingMode) {
      mode = pendingMode;
      director.setMode(mode);
      pendingMode = null;
    }
    if (pendingKey) {
      keyName = pendingKey;
      harmonyPlan = buildHarmonyPlan(keyName, profile);
      tonal.setRoot(keyToPc(keyName));
      pushNotice("system", `调性 → ${keyName}`, `key → ${keyName}`, null, null);
      pendingKey = null;
    }

    // 1. 段落（ArrangementDirector）
    const upd = director.update(bar, rng, {
      pickSoloLead: () => {
        const leads = [...creatures.values()].filter(
          (c) => c.species === "lead" && c.state !== "exiting"
        );
        if (leads.length === 0) return director.leadCreatureId;
        return rng.weighted(
          leads,
          leads.map(
            (l) =>
              (l.preset.id === director.leadCreatureId ? 0.4 : 1) *
              (1 + l.influenceScore * 2)
          )
        ).preset.id;
      },
    });
    // §14 段落能量计划（段落切换后重建，作用于全体声部）
    energyPlan = buildSectionEnergyPlan(director.section.type, director.section.energy);
    for (const a of upd.announcements) announce(a.label, a.creatureId);
    if (upd.chordAdvance > 0) chordSlotOffset += upd.chordAdvance;

    // 2. 环境 / 风格
    updateEnvironmentPosition(envCtl, bar);
    stylePos = envCtl.position;
    profile = envProfile();
    director.setStyle(profile);
    harmonyPlan = buildHarmonyPlan(keyName, profile);
    assimilateProfiles();

    // 3. Groove Blueprint（每 2 小节或段落变化时重建，保留锚点）
    if (!groove || bar % 2 === 0 || upd.announcements.length > 0) {
      groove = buildGrooveBlueprint(rng, profile, bpb, groove, profile.motifRetention);
    }

    // §18 Tonal Director：汇总 Harmony Intent → 候选评分 → 边界提交
    tonal.setStyle(envStyleId(), rng);
    {
      const planSlot = harmonySlotAt(
        harmonyPlan,
        chordLocked ? chordLockBar : bar,
        chordSlotOffset
      );
      const tonalEvents = tonal.update(bar, {
        slotFn: functionForSlotLabel(planSlot.label),
        slotRootPc: planSlot.rootPc,
        slotLabel: planSlot.label.split(/\s+/).pop() ?? "I",
        sectionType: director.section.type,
        energy: energyPlan.energy,
        sectionTension: energyPlan.tension,
        bpm,
        rng,
      });
      for (const ev of tonalEvents) {
        pushNotice("harmony", ev.label, ev.labelEn, null, null);
      }
      const tctx = tonal.context;
      pushBounded(
        tonalLog,
        {
          bar,
          mode: tctx.mode,
          fn: tctx.harmonyState.function,
          rootPc: tctx.rootPitchClass,
          tension: tctx.harmonyState.tension,
          exploring: tonal.exploring,
        },
        2048
      );
    }

    // 4. Harmony Slot（所有声部共享，§9）
    const slot = currentSlot(bar);
    harmonyLog.push({
      bar,
      rootPc: slot.rootPc,
      chordPcs: slot.chordPcs,
      scalePcs: slot.scalePcs,
      label: slot.label,
    });

    // 5. 分层
    assignLayers();

    // 6. 稳定度指标（契约帧 + 心跳强度）
    const windowEvents = memory.recentMusical(currentBeat, 2);
    const rel2 = memory.recentRelationship(currentBeat, 2);
    const interruptions = rel2.filter((r) => r.type === "interrupt").length;
    recentFreshMotifs = recentFreshMotifs.filter((m) => currentBeat - m.beat <= 2 * bpb);
    lastMetrics = computeMetrics({
      events: windowEvents,
      windowBeats: 2 * bpb,
      beatsPerBar: bpb,
      windowStartBeat: currentBeat - 2 * bpb,
      interruptions,
      newMotifs: recentFreshMotifs.length,
    });
    const raw = aggregateStability(lastMetrics);
    lastStability = Math.round((0.65 * lastStability + 0.35 * raw) * 10000) / 10000;
    heartbeatStrength = clamp01(0.25 + (1 - lastStability) * 0.75);

    // 7. 互动习惯学习与影响力（§10.2 / §7.7，群体时间尺度）
    if (bar % 4 === 0) {
      for (const c of creatures.values()) {
        const received = rel2.filter((r) => r.targetCreatureId === c.preset.id).length;
        if (received > 0) c.habits.respondAfterPhrase *= 1 + 0.05 * received;
        clampHabits(c.habits);
        c.influenceScore = clamp01(
          0.4 * c.preset.baseInfluence + 0.6 * Math.min(1, c.respondedToMe / 6)
        );
        c.respondedToMe = Math.floor(c.respondedToMe / 2);
      }
    }

    // 8. 段落 Fill 传递给鼓生成
    fillForThisBar = upd.fillNow;
  }

  let fillForThisBar = false;

  /**
   * §18.9 Harmony Intent：虫子不直接修改全局调式，只提交建议，
   * 由 Tonal Director 在下一小节边界统一结算。
   */
  function maybeSubmitHarmonyIntent(c: CreatureRT, bar: number): void {
    if (!rng.chance(0.3)) return;
    const strength = 0.3 + c.influenceScore * 0.5;
    let type: HarmonyIntent["type"];
    switch (c.species) {
      case "bass":
        type =
          tonal.context.harmonyState.tension > 0.5 ? "return-home" : "stabilize";
        break;
      case "chord":
        type = rng.pick(["brighten", "darken", "modal-color"] as const);
        break;
      case "lead":
        type = rng.chance(0.6) ? "increase-tension" : "modal-color";
        break;
      case "drum":
        type = director.section.type === "break" ? "stabilize" : "increase-tension";
        break;
    }
    tonal.submitIntent(
      { creatureId: c.preset.id, type, strength, expiresAfterBars: 2 },
      bar
    );
  }

  // ---------- 主循环 ----------

  function advance(beat: number): JamFrame {
    currentBeat = beat;
    const bpb = beatsPerBar();
    const bar = Math.floor(beat / bpb + 1e-9);
    if (bar !== lastBar) {
      barTick(bar);
      lastBar = bar;
    }

    // ---- Phrase 维护（§10：乐句边界生成完整 Phrase；§19 量化边界）----
    const barStartBeat = bar * bpb;
    for (const c of creatures.values()) {
      if (c.state === "listening") {
        if (beat >= c.listenUntilBeat) {
          c.state = "entering";
          const t = [...creatures.values()].find(
            (o) => o.preset.id !== c.preset.id && o.state === "active"
          );
          if (t) {
            pushRel({
              id: nextId("r"),
              sourceCreatureId: c.preset.id,
              targetCreatureId: t.preset.id,
              type: "listen",
              startBeat: beat,
              durationBeats: 0.5,
              label: `聆听 ${t.preset.name}`,
            });
          }
        } else {
          continue;
        }
      }
      if (c.state === "exiting") continue;

      // §8/§14：Fill 必须落在本段最后一小节。若鼓当前 pattern 跨过段尾且未带 Fill，
      // 本小节以 oneShot 重新生成（commit 窗口替换该小节旧事件，不重叠）。
      if (
        c.species === "drum" &&
        fillForThisBar &&
        c.state === "active" &&
        c.phraseEndBeat > barStartBeat + 1e-9 &&
        c.drumPattern &&
        !c.drumPattern.hasFill
      ) {
        generateDrumPhrase(c, barStartBeat, true);
        continue;
      }

      if (c.phraseEndBeat > barStartBeat + 1e-9) continue; // 乐句覆盖本小节

      // 段落门禁（§12：轨道加入退出）
      if (!sectionAllows(c)) {
        c.phraseEndBeat = barStartBeat + bpb; // 本小节休息
        continue;
      }
      // 目标密度收束（§12/§11.4）：密度超标时非底盘声部整小节休息，
      // 底盘（drum/bass）始终维持 Time/Harmony
      if (shouldRestThisBar(c, bar)) {
        c.phraseEndBeat = barStartBeat + bpb;
        continue;
      }
      // Lead 活动闭环（C7）：太满整小节休息，太空强制完整出场
      if (c.species === "lead") {
        const act = decideLeadActivity(c, bar);
        if (act === "rest") {
          c.phraseEndBeat = barStartBeat + bpb;
          continue;
        }
        c.activityScale = act === "minimal" ? 0.55 : 1;
      }
      c.state = "active";
      if (c.species === "drum") {
        generateDrumPhrase(c, barStartBeat, fillForThisBar);
      } else if (
        c.species === "chord" &&
        c.preset.id === director.harmonyBed.ownerCreatureId
      ) {
        // §11 Bed Owner 走 Harmony Bed 管线（foundation，不经密度治理）
        generateHarmonyBedPhrase(c, barStartBeat);
      } else {
        generateMelodicPhrase(c, barStartBeat);
      }
      maybeSubmitHarmonyIntent(c, bar);
    }

    // ---- 输出本步事件 ----
    const frameEvents: MusicalEvent[] = [];
    const frameRel: RelationshipEvent[] = [];
    const due = beat + 0.25;
    pendingEvents = pendingEvents.filter((e) => {
      if (e.startBeat < due) {
        // 滚动发射安全网：同 creature+startBeat+pitch 永不重复发声
        const ek = `${e.creatureId}|${e.startBeat.toFixed(4)}|${e.midiNotes.join(",")}`;
        if (emittedKeys.has(ek)) return false;
        emittedKeys.set(ek, e.startBeat);
        frameEvents.push(e);
        return false;
      }
      return true;
    });
    // registry 回收：只保留最近 8 拍
    for (const [k, b] of emittedKeys) {
      if (b < beat - 8) emittedKeys.delete(k);
    }
    pendingRel = pendingRel.filter((r) => {
      if (r.startBeat < due) {
        frameRel.push(r);
        return false;
      }
      return true;
    });

    // ---- 离场清理（完成乐句后淡出，§12.3 精神保留）----
    for (const [cid, c] of creatures) {
      if (c.state === "exiting" && beat > c.exitDoneBeat) {
        creatures.delete(cid);
        pendingEvents = pendingEvents.filter((e) => e.creatureId !== cid);
        memory.musical.removeWhere((e) => e.creatureId === cid && e.startBeat > beat);
      }
    }

    memory.prune(beat);

    const layerAssignments: Record<string, Layer> = {};
    for (const c of creatures.values()) layerAssignments[c.preset.id] = c.layer;

    return {
      beat,
      musicalEvents: frameEvents,
      relationshipEvents: frameRel,
      environmentState: envSnapshot(),
      layerAssignments,
      stabilityMetrics: lastMetrics,
    };
  }

  // ---------- §21 编曲混音分层：musicalFunction / arrangementGain ----------

  /** 当前编曲功能标签（foundation / harmony-bed / support / foreground / fill / resting） */
  function musicalFunctionFor(c: CreatureRT, barStart: number): import("./types").MusicalFunction {
    if (c.state === "listening" || c.state === "exiting") return "resting";
    const bpb = beatsPerBar();
    if (c.species === "drum" && currentBeat - c.lastFillBeat <= bpb) return "fill";
    if (c.preset.id === director.harmonyBed.ownerCreatureId) return "harmony-bed";
    if (c.species === "drum" || c.species === "bass") return "foundation";
    if (c.preset.id === director.leadCreatureId) return "foreground";
    const activeNow =
      c.phraseEndBeat > barStart + 1e-9 && c.phraseStartBeat < barStart + bpb - 1e-9;
    return activeNow ? "support" : "resting";
  }

  /**
   * 编曲增益（§21）：
   * - Harmony Bed 较低但稳定（0.55）；
   * - Lead 主导少量提升（Solo 1.08 / 其他 1.0）；
   * - Fill 提升后 1 小节内自动恢复（1.15 → 0.9）；
   * - Background 不轻易完全静音（≥0.6 / resting 0.35，均不为 0）。
   * safetyGain 由音频层按 activeVoiceCount 计算（快照 metrics 已给出）。
   */
  function arrangementGainFor(c: CreatureRT, barStart: number): number {
    const fn = musicalFunctionFor(c, barStart);
    const bpb = beatsPerBar();
    switch (fn) {
      case "foundation":
        return 0.9;
      case "harmony-bed":
        return 0.55;
      case "foreground":
        return director.section.type === "solo" ? 1.08 : 1.0;
      case "support":
        return c.layer === "background" ? 0.6 : 0.75;
      case "fill": {
        const t = clamp01((currentBeat - c.lastFillBeat) / bpb);
        return Math.round((1.15 - 0.25 * t) * 1000) / 1000;
      }
      case "resting":
        return 0.35;
    }
  }

  // ================= 公开 API =================

  return {
    setSeed(seed: number): void {
      rng = new Rng(seed);
      creatures = new Map();
      memory = new EngineMemory(beatsPerBar);
      pendingEvents = [];
      pendingRel = [];
      emittedKeys.clear();
      currentBeat = 0;
      lastBar = -1;
      idCounter = 0;
      stylePos = envCtl.position;
      profile = envProfile();
      director = new ArrangementDirector(mode, profile);
      groove = null;
      harmonyPlan = buildHarmonyPlan(keyName, profile);
      chordSlotOffset = 0;
      chordLocked = false;
      overlayModifiedEvents = 0;
      phraseEventsTotal = 0;
      harmonyLog.length = 0;
      fillBeats.length = 0;
      recentFreshMotifs = [];
      lastStability = 0.8;
      fillForThisBar = false;
      tempoProfile = buildTempoComplexityProfile(bpm, beatsPerBar());
      interactionQuota.major = 0;
      interactionQuota.minor = 0;
      notices.length = 0;
      noticeLog.length = 0;
      noticeSeq = 0;
      motifTransfers.length = 0;
      variationLog.length = 0;
      motifLifecycle.length = 0;
      tonalLog.length = 0;
      cooldowns.clear();
      tonal = new TonalDirector(keyToPc(keyName), envStyleId(), rng);
    },

    setTransport(nextBpm: number, ts: [number, number]): void {
      bpm = nextBpm;
      timeSignature = [...ts];
    },

    setEnvironment(patch): void {
      if (patch.environmentMode !== undefined) envCtl.mode = patch.environmentMode;
      if (patch.stylePosition !== undefined) {
        envStyleOverride = null; // 手动滑杆优先于显式环境风格
        envCtl.userTarget = clamp01(patch.stylePosition);
        if (patch.environmentMode === undefined) envCtl.mode = "user-driven";
        // Jam 尚未开始时允许直接落在初始风格位（开局设置不算硬切）
        if (currentBeat === 0 && lastBar < 0) {
          envCtl.position = envCtl.userTarget;
          stylePos = envCtl.position;
          profile = envProfile();
        }
      }
      if (patch.complexity !== undefined) complexity = clamp01(patch.complexity);
      if (patch.tension !== undefined) tension = clamp01(patch.tension);
      if (patch.assimilationPressure !== undefined)
        assimilationPressure = clamp01(patch.assimilationPressure);
      if (patch.heartbeatMode !== undefined) heartbeatMode = patch.heartbeatMode;
    },

    addCreature(preset: CreaturePreset): void {
      if (creatures.size >= MAX_CREATURES) return;
      if (creatures.has(preset.id)) return;
      const listenBeats = (1 + rng.int(2)) * beatsPerBar();
      pushNotice("system", `${preset.name} 加入`, `${preset.name} joins`, preset.id, null);
      const nativeProfile = nativeProfileFor(preset.nativeStyleId ?? preset.styleLanguage);
      creatures.set(preset.id, {
        preset,
        species: preset.species,
        state: "listening",
        layer: "midground",
        habits: baseHabits(),
        effProfile: nativeProfile,
        mixer: defaultMixer(preset.id),
        listenUntilBeat: currentBeat + listenBeats,
        exitDoneBeat: Number.POSITIVE_INFINITY,
        phraseStartBeat: currentBeat,
        phraseEndBeat: currentBeat,
        phraseNotes: null,
        phraseLengthBars: 0,
        variationIndex: 0,
        drumPattern: null,
        influenceScore: preset.baseInfluence,
        respondedToMe: 0,
        interruptCooldown: 0,
        consecActiveBars: 0,
        consecSilentBars: 0,
        activityScale: 1,
        fastStream: false,
        lastFillBeat: Number.NEGATIVE_INFINITY,
        identity: { createdBar: 0, mutationCount: 0, consecMutations: 0 },
      });
    },

    removeCreature(id: string): void {
      const c = creatures.get(id);
      if (!c || c.state === "exiting") return;
      c.state = "exiting";
      pushNotice("system", `${c.preset.name} 离场`, `${c.preset.name} leaves`, id, null);
      const bpb = beatsPerBar();
      // 完成当前乐句后淡出（禁止硬切）
      c.exitDoneBeat = Math.min(Math.max(currentBeat, c.phraseEndBeat), currentBeat + 2 * bpb) + 0.5;
      if (director.leadCreatureId === id) director.leadCreatureId = undefined;
      if (c.phraseNotes || c.drumPattern) {
        const target = [...creatures.values()].find((o) => o.preset.id !== id && o.state === "active");
        if (target) {
          pushRel({
            id: nextId("r"),
            sourceCreatureId: id,
            targetCreatureId: target.preset.id,
            type: "take-over",
            startBeat: currentBeat,
            durationBeats: 0.5,
            label: `把动机交给 ${target.preset.name}`,
          });
        }
      }
    },

    shapeCreature(id: string, cmd: ShapeCommand): void {
      const c = creatures.get(id);
      if (!c) return;
      applyShapeCommand(c.habits, cmd);
    },

    advance,

    getSnapshot(): JamSnapshot {
      const bpb = beatsPerBar();
      const bar = Math.floor(currentBeat / bpb + 1e-9);
      const barStart = bar * bpb;
      const views: CreatureView[] = [...creatures.values()].map((c) => ({
        ...c.preset,
        state: c.state,
        layer: c.layer,
        currentMotifId: c.motifId,
        lastInteractionLabel: c.lastInteractionLabel,
        volumeDb: c.mixer.volumeDb,
        muted: c.mixer.muted,
        soloed: c.mixer.soloed,
        isLead: c.preset.id === director.leadCreatureId,
        // §21 编曲混音分层：Final Gain = userGain × arrangementGain × safetyGain
        musicalFunction: musicalFunctionFor(c, barStart),
        arrangementGain: arrangementGainFor(c, barStart),
        phraseStage:
          c.phraseEndBeat > c.phraseStartBeat + 1e-9
            ? phraseStageAt(
                currentBeat - c.phraseStartBeat,
                c.phraseEndBeat - c.phraseStartBeat
              )
            : undefined,
      }));
      return {
        beat: currentBeat,
        bar,
        beatInBar: currentBeat - bar * bpb,
        creatures: views,
        environment: envSnapshot(),
        metrics: lastMetrics,
        notices: [...notices],
      };
    },

    getEventsInRange(fromBeat: number, toBeat: number): MusicalEvent[] {
      const seen = new Set<string>();
      return memory.musical.range(fromBeat, toBeat).filter((e) => {
        const k = `${e.creatureId}|${e.startBeat.toFixed(4)}|${e.midiNotes.join(",")}`;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
    },

    getRelationshipEventsInRange(fromBeat: number, toBeat: number): RelationshipEvent[] {
      return memory.relationship.range(fromBeat, toBeat);
    },

    // ---------- 模式 / 调性 / Mixer（§13 §18 §20）----------
    setMode(m: JamMode): void {
      pendingMode = m; // 下一小节边界生效
    },
    setKey(key: string): void {
      if (keyToPc(key) !== undefined) pendingKey = key;
    },
    setCreatureMixer(id: string, patch: CreatureMixerPatch): void {
      const c = creatures.get(id);
      if (!c) return;
      applyMixerPatch(c.mixer, patch);
    },

    // ---------- User-Control 指令（§19 Pending Command 量化）----------
    nextSection(): void {
      director.enqueue({ kind: "next-section" });
    },
    lockSection(locked: boolean): void {
      director.sectionLocked = locked;
    },
    setLeadCreature(id: string): void {
      director.enqueue({ kind: "set-lead", payload: id });
    },
    triggerFill(): void {
      director.enqueue({ kind: "fill" });
    },
    triggerSolo(id: string): void {
      director.enqueue({ kind: "solo", payload: id });
    },
    triggerBreak(): void {
      director.enqueue({ kind: "break" });
    },
    returnToGroove(): void {
      director.enqueue({ kind: "return" });
    },
    nextChord(): void {
      director.enqueue({ kind: "next-chord" });
    },
    lockChord(locked: boolean): void {
      chordLocked = locked;
      chordLockBar = Math.floor(currentBeat / beatsPerBar());
    },

    setEnvironmentStyle(style: StyleId): void {
      envStyleOverride = style; // 下一 barTick 由 tonal.setStyle 在边界生效
    },

    getEngineStats(): EngineStats {
      return {
        overlayModifiedEvents,
        phraseEventsTotal,
        harmonyLog: [...harmonyLog],
        section: {
          type: director.section.type,
          startBar: director.section.startBar,
          lengthBars: director.section.lengthBars,
        },
        leadCreatureId: director.leadCreatureId,
        fillBeats: [...fillBeats],
        motifTransfers: [...motifTransfers],
        variationLog: [...variationLog],
        motifLifecycle: motifLifecycle.map((m) => ({ ...m })),
        tonalLog: [...tonalLog],
        noticeLog: [...noticeLog],
      };
    },
  };
}

// re-export 契约类型与常量，方便上层只依赖 engine 入口
export type * from "./types";
export { SOUND_VARIANTS, SPECIES_META, BAND_PRESETS } from "./types";
