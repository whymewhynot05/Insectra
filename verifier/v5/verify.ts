import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CREATURE_DEFINITIONS } from "../../src/content/creatures/registry";
import { PHRASE_DIALECT_BY_ID } from "../../src/content/dialects/registry";
import {
  VOICE_BY_ID,
  VOICE_MANIFESTS,
  resolveVoice,
} from "../../src/content/voices/registry";
import {
  MockWindowsMidiBridge,
  WindowsMidiBackend,
} from "../../src/audio/windows-midi";
import { PRODUCT_BAND_PRESETS } from "../../src/content/bands/registry";
import {
  computeMixerGain,
  dbToLinear,
  gainToMidiVolume,
  WEB_SOUNDFONT_REFERENCE_TRIM_DB,
} from "../../src/audio/mixerMath";
import { AudioBackendRouter } from "../../src/audio/AudioBackendRouter";
import type {
  AudioBackend,
  AudioBackendCapabilities,
  AudioTransportSnapshot,
  AudioVoicePreparation,
} from "../../src/audio/AudioBackend";
import type { PerformanceEvent } from "../../src/engine/types";
import {
  applySoundFontChannelPatch,
  soundFontChannelPatch,
  type SoundFontChannelTarget,
} from "../../src/audio/web-soundfont/WebSoundFontBackend";
import { MidiChannelAllocator } from "../../src/audio/windows-midi/MidiChannelAllocator";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const allowMissingSoundFonts =
  process.env.INSECTRA_ALLOW_MISSING_SOUNDFONTS === "1";
let failed = 0;

function check(ok: boolean, id: string, detail: string): void {
  console.log(`  [${ok ? "PASS" : "FAIL"}] ${id} — ${detail}`);
  if (!ok) failed += 1;
}

console.log("== A/B：后端边界与内容注册 ==");
check(CREATURE_DEFINITIONS.length === 13, "AB1", `官方虫子=${CREATURE_DEFINITIONS.length}`);
check(
  CREATURE_DEFINITIONS.every((item) => PHRASE_DIALECT_BY_ID.has(item.phraseDialectId)),
  "AB2",
  "每只虫子都有 PhraseDialect"
);
check(
  CREATURE_DEFINITIONS.every(
    (item) =>
      VOICE_BY_ID.has(item.defaultVoiceId) &&
      item.compatibleVoiceIds.every((id) => VOICE_BY_ID.has(id))
  ),
  "AB3",
  "default/compatible voice 全部已注册"
);
check(
  VOICE_MANIFESTS.every((voice) =>
    voice.fallbackVoiceIds.every((id) => VOICE_BY_ID.has(id))
  ),
  "AB4",
  "fallback voice 引用完整"
);
check(
  resolveVoice("win:gm:66", {
    isWindowsDesktop: false,
    supportsWindowsMidi: false,
    supportsSoundFont: true,
    supportsOfflineRender: true,
  }).resolvedVoiceId === "web:gm:66",
  "AB5",
  "WIN 不可用时解析到 WEB"
);

console.log("== C/E：真实 SoundFont 与完整性 ==");
for (const voice of VOICE_MANIFESTS.filter((item) => item.asset?.sha256)) {
  const file = path.join(ROOT, "public", voice.asset!.url.replace(/^\//, ""));
  const exists = existsSync(file);
  const bytes = exists ? statSync(file).size : 0;
  const hash = exists
    ? createHash("sha256").update(readFileSync(file)).digest("hex")
    : "";
  if (!exists && allowMissingSoundFonts) {
    console.log(
      `  [SKIP] ASSET ${voice.id} — ${path.basename(file)} is an optional release asset`
    );
    continue;
  }
  check(
    exists && bytes === voice.asset!.estimatedBytes && hash === voice.asset!.sha256,
    `ASSET ${voice.id}`,
    `${path.basename(file)} ${bytes} bytes`
  );
}

console.log("== D：Windows MIDI 模拟 bridge ==");
const bridge = new MockWindowsMidiBridge();
const midi = new WindowsMidiBackend({ bridge, outputLatencyMs: 12, now: () => 1000 });
await midi.initialize();
for (let i = 0; i < 8; i += 1) {
  const manifest = VOICE_BY_ID.get("win:gm:66")!;
  await midi.prepareVoice({
    creatureId: `melodic-${i}`,
    species: "lead",
    soundVariant: "Glass FM",
    soundMode: "real",
    voice: {
      requestedVoiceId: manifest.id,
      resolvedVoiceId: manifest.id,
      manifest,
      fallbackDepth: 0,
    },
  });
}
const drumManifest = VOICE_BY_ID.get("win:gm:drums")!;
await midi.prepareVoice({
  creatureId: "drums",
  species: "drum",
  soundVariant: "Crushed Kit",
  soundMode: "real",
  voice: {
    requestedVoiceId: drumManifest.id,
    resolvedVoiceId: drumManifest.id,
    manifest: drumManifest,
    fallbackDepth: 0,
  },
});
const assignments = midi.allocator.snapshot();
check(
  assignments.find((item) => item.creatureId === "drums")?.channel0 === 9,
  "D1",
  "鼓固定 channel0=9"
);
const melodicChannels = assignments
  .filter((item) => !item.isPercussion)
  .map((item) => item.channel0);
check(
  new Set(melodicChannels).size === 8 && melodicChannels.every((channel) => channel !== 9),
  "D2",
  "8 只旋律虫无通道冲突"
);
midi.schedule(
  {
    id: "test-note",
    creatureId: "melodic-0",
    role: "lead",
    startBeat: 0,
    durationBeats: 0.01,
    pitches: [66],
    velocity: 0.8,
    articulation: "normal",
  },
  { bpm: 600, timeSignature: [4, 4], targetTime: 1.05 }
);
await new Promise((resolve) => setTimeout(resolve, 20));
midi.setCreatureGain("melodic-0", -6);
midi.setCreaturePan("melodic-0", 0.25);
midi.setCreatureArrangementGain("melodic-0", 0.8);
midi.stopCreature("melodic-0");
const messages = bridge.log.filter(
  (entry): entry is Extract<(typeof bridge.log)[number], { type: "midi" }> =>
    entry.type === "midi"
);
check(
  messages.some((entry) => (entry.data[0] & 0xf0) === 0xc0) &&
    messages.some((entry) => (entry.data[0] & 0xf0) === 0x90) &&
    messages.some((entry) => (entry.data[0] & 0xf0) === 0x80),
  "D3",
  "Program/NoteOn/NoteOff 已发送"
);
check(
  [7, 10, 11, 123].every((cc) =>
    messages.some(
      (entry) => (entry.data[0] & 0xf0) === 0xb0 && entry.data[1] === cc
    )
  ),
  "D4",
  "CC7/CC10/CC11/All Notes Off 已发送"
);
await midi.dispose();

console.log("== F/G：视觉皮肤与组件库 ==");
const spriteSource = readFileSync(
  path.join(ROOT, "src/components/stage/sprites.ts"),
  "utf8"
);
check(
  CREATURE_DEFINITIONS.every((item) =>
    spriteSource.includes(`"${item.visualSkinId}"`)
  ),
  "FG1",
  "所有 visualSkinId 都有像素网格"
);
check(
  existsSync(path.join(ROOT, "src/design-system/index.ts")) &&
    existsSync(path.join(ROOT, "docs/UI_CONSTRAINTS.md")),
  "FG2",
  "组件库入口与 UI 约束文档存在"
);

console.log("== H：新内容前端闭环 ==");
check(
  PRODUCT_BAND_PRESETS.length >= 4 &&
    PRODUCT_BAND_PRESETS.every((band) =>
      band.creatures.every(
        (creature) =>
          creature.creatureDefinitionId &&
          CREATURE_DEFINITIONS.some(
            (definition) => definition.id === creature.creatureDefinitionId
          ) &&
          creature.requestedVoiceId?.startsWith("web:")
      )
    ),
  "H1",
  "完整编制全部使用新虫定义与 Web 音色"
);
const recruitSource = readFileSync(
  path.join(ROOT, "src/components/dock/RecruitTab.tsx"),
  "utf8"
);
const diySource = readFileSync(
  path.join(ROOT, "src/components/dock/DiyTab.tsx"),
  "utf8"
);
const settingsSource = readFileSync(
  path.join(ROOT, "src/components/settings/AudioSettingsDialog.tsx"),
  "utf8"
);
check(
  recruitSource.includes("PRODUCT_BAND_PRESETS") &&
    recruitSource.includes("CREATURE_DEFINITIONS") &&
    diySource.includes("webVoicesForCreature"),
  "H2",
  "预设、快速招募与组装均由新注册表驱动"
);
check(
  settingsSource.includes("INSTALLED SOUNDFONTS") &&
    !settingsSource.includes("WindowsMidiBackend") &&
    !settingsSource.includes("win:gm:"),
  "H3",
  "设置界面管理 Web 音源且不暴露 Windows MIDI"
);
const ledToggleSource = readFileSync(
  path.join(ROOT, "src/components/pixel/LEDToggle.tsx"),
  "utf8"
);
check(
  ledToggleSource.includes("pixel-toggle-segment") &&
    !ledToggleSource.includes("rounded-full"),
  "H4",
  "全站模式切换统一为直角像素分段组件"
);
const stageSource = readFileSync(
  path.join(ROOT, "src/components/stage/StageCanvas.tsx"),
  "utf8"
);
check(
  CREATURE_DEFINITIONS.every(
    (item) =>
      spriteSource.split(`"${item.visualSkinId}"`).length - 1 >= 3
  ) &&
    diySource.includes("appearanceVariant") &&
    stageSource.includes("appearanceVariant") &&
    settingsSource.includes("abstractCreatureMode"),
  "H5",
  "13 只虫均有标准/强化/抽象变体并接入舞台与舒适模式"
);
check(
  stageSource.includes("entryPointFor") &&
    stageSource.includes("visibleStageWidth") &&
    stageSource.includes("bg.front") &&
    stageSource.includes("透视轨道") &&
    readFileSync(path.join(ROOT, "src/components/Layout.tsx"), "utf8").includes(
      "data-collapsed"
    ),
  "H6",
  "舞台具有三层纵深、前景遮挡、可见区域锚点与多路线入场"
);

console.log("== I：跨后端音量一致性 ==");
check(
  computeMixerGain({ volumeDb: 0, arrangementGain: 1, safetyGain: 1 }) === 1 &&
    computeMixerGain({ volumeDb: 0, muted: true }) === 0 &&
    Math.abs(
      computeMixerGain({ volumeDb: -6, arrangementGain: 0.8, safetyGain: 0.9 }) -
        Math.pow(10, -6 / 20) * 0.8 * 0.9
    ) < 0.000001,
  "I1",
  "8-BIT 与真实音色共用 user × arrangement × safety 增益公式"
);
check(
  gainToMidiVolume(1) === 100 &&
    gainToMidiVolume(0) === 0 &&
    Object.values(WEB_SOUNDFONT_REFERENCE_TRIM_DB).every((value) => value <= 0),
  "I2",
  "SoundFont 的 MIDI 0 dB 基准为 CC7=100，并保留峰值余量"
);
const webSoundFontSource = readFileSync(
  path.join(ROOT, "src/audio/web-soundfont/WebSoundFontBackend.ts"),
  "utf8"
);
check(
  webSoundFontSource.includes("context.resume()") &&
    webSoundFontSource.includes("transport.targetTime - Tone.now()") &&
    webSoundFontSource.includes("setCreatureSafetyGain(creatureId: string, gain: number)"),
  "I3",
  "真实音色恢复自身 AudioContext，并按相对时钟调度与应用安全衰减"
);

console.log("== J：并发真实音色初始化回归 ==");
const dedicatedVoices = VOICE_MANIFESTS.filter(
  (voice) =>
    voice.backend === "web-soundfont" &&
    voice.source === "freepats" &&
    !voice.gm?.percussion
);
check(
  dedicatedVoices.every(
    (voice) =>
      voice.gm?.program0 === 0 &&
      typeof voice.gm.bankMsb === "number" &&
      voice.gm.bankMsb > 0
  ) &&
    new Set(dedicatedVoices.map((voice) => voice.gm!.bankMsb)).size ===
      dedicatedVoices.length,
  "J1",
  "单预设专用 SF2 使用独立 Bank MSB + 实际 Program 0，不与 GeneralUser 串音"
);

const TEST_CAPABILITIES: AudioBackendCapabilities = {
  supportsPerCreatureGain: true,
  supportsPerCreaturePan: true,
  supportsPitchBend: false,
  supportsCustomEffects: false,
  supportsOfflineRender: false,
  supportsExactScheduling: true,
};

class DelayedTestBackend implements AudioBackend {
  readonly capabilities = TEST_CAPABILITIES;
  readonly prepared = new Set<string>();
  readonly scheduled: string[] = [];

  constructor(
    readonly id: "tone" | "web-soundfont",
    private readonly delayMs: number,
    private readonly failingVoiceIds: ReadonlySet<string> = new Set()
  ) {}

  async initialize(): Promise<void> {}
  async dispose(): Promise<void> {}
  async prepareVoice(preparation: AudioVoicePreparation): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    if (
      preparation.voice?.resolvedVoiceId &&
      this.failingVoiceIds.has(preparation.voice.resolvedVoiceId)
    ) {
      throw new Error(`fixture load failure: ${preparation.voice.resolvedVoiceId}`);
    }
    this.prepared.add(preparation.creatureId);
  }
  releaseVoice(creatureId: string): void {
    this.prepared.delete(creatureId);
  }
  hasVoice(creatureId: string): boolean {
    return this.prepared.has(creatureId);
  }
  schedule(event: PerformanceEvent): void {
    this.scheduled.push(event.creatureId);
  }
  setCreatureGain(): void {}
  setCreaturePan(): void {}
  setCreatureMuted(): void {}
  setCreatureArrangementGain(): void {}
  setCreatureSafetyGain(): void {}
  stopCreature(): void {}
  stopAll(): void {}
}

const slowWeb = new DelayedTestBackend("web-soundfont", 20);
const fastTone = new DelayedTestBackend("tone", 0);
const raceRouter = new AudioBackendRouter(
  new Map([
    ["tone", fastTone],
    ["web-soundfont", slowWeb],
  ]),
  "tone"
);
const raceCreatureId = "race-creature";
const realManifest = VOICE_BY_ID.get("web:gm:73")!;
const toneManifest = VOICE_BY_ID.get("tone:role-fallback")!;
const slowPrepare = raceRouter.prepareVoice({
  creatureId: raceCreatureId,
  species: "lead",
  soundVariant: "Glass FM",
  soundMode: "real",
  voice: {
    requestedVoiceId: realManifest.id,
    resolvedVoiceId: realManifest.id,
    manifest: realManifest,
    fallbackDepth: 0,
  },
});
const latestPrepare = raceRouter.prepareVoice({
  creatureId: raceCreatureId,
  species: "lead",
  soundVariant: "Glass FM",
  soundMode: "8bit",
  voice: {
    requestedVoiceId: toneManifest.id,
    resolvedVoiceId: toneManifest.id,
    manifest: toneManifest,
    fallbackDepth: 0,
  },
});
await Promise.all([slowPrepare, latestPrepare]);
const raceEvent: PerformanceEvent = {
  id: "race-note",
  creatureId: raceCreatureId,
  role: "lead",
  startBeat: 0,
  durationBeats: 1,
  pitches: [72],
  velocity: 0.8,
  articulation: "normal",
};
const raceTransport: AudioTransportSnapshot = {
  bpm: 120,
  timeSignature: [4, 4],
  targetTime: 0,
};
raceRouter.schedule(raceEvent, raceTransport);
check(
  fastTone.scheduled.includes(raceCreatureId) &&
    !slowWeb.scheduled.includes(raceCreatureId),
  "J2",
  "快速真实→8-bit 切换只允许最新 prepare 取得路由所有权"
);

class PatchRecorder implements SoundFontChannelTarget {
  readonly messages: {
    type: "cc" | "program";
    channel0: number;
    controller?: number;
    value: number;
  }[] = [];

  controllerChange(
    channel0: number,
    controller: number,
    value: number
  ): void {
    this.messages.push({ type: "cc", channel0, controller, value });
  }

  programChange(channel0: number, program0: number): void {
    this.messages.push({ type: "program", channel0, value: program0 });
  }
}

const expectedBandIds = new Set([
  "garage-pollinators",
  "midnight-jazz",
  "neon-house",
  "brass-relay",
]);
let allBatchMappingsStable =
  PRODUCT_BAND_PRESETS.length === expectedBandIds.size &&
  PRODUCT_BAND_PRESETS.every((band) => expectedBandIds.has(band.id));
for (const band of PRODUCT_BAND_PRESETS) {
  let baselineChannels: number[] | undefined;
  for (let repetition = 0; repetition < 12; repetition += 1) {
    const allocator = new MidiChannelAllocator();
    const planned = await Promise.all(
      band.creatures.map(async (preset, memberIndex) => {
        const voice = resolveVoice(preset.requestedVoiceId!, {
          isWindowsDesktop: false,
          supportsWindowsMidi: false,
          supportsSoundFont: true,
          supportsOfflineRender: true,
        });
        const preparation: AudioVoicePreparation = {
          creatureId: `${band.id}-${repetition}-${memberIndex}`,
          creatureDefinitionId: preset.creatureDefinitionId,
          species: preset.species,
          soundVariant: preset.soundVariant,
          soundMode: "real",
          voice,
        };
        // The production backend reserves synchronously before SoundFont I/O.
        const assignment = allocator.assign(preparation.creatureId, {
          program0: voice.manifest.gm?.program0,
          isPercussion:
            voice.manifest.gm?.percussion ?? preset.species === "drum",
        });
        await new Promise((resolve) =>
          setTimeout(resolve, (repetition * 7 + memberIndex * 3) % 5)
        );
        return {
          preparation,
          assignment,
          patch: soundFontChannelPatch(preparation, assignment),
        };
      })
    );
    const channels = planned.map((item) => item.assignment.channel0);
    baselineChannels ??= channels;
    const recorder = new PatchRecorder();
    // Simulate the Worklet's global channel reset after adding another bank.
    for (const item of planned) {
      applySoundFontChannelPatch(recorder, item.patch);
    }
    allBatchMappingsStable &&=
      channels.every((channel, index) => channel === baselineChannels![index]) &&
      new Set(channels).size === channels.length &&
      planned.every((item) => {
        const gm = item.preparation.voice!.manifest.gm;
        const messages = recorder.messages.filter(
          (message) => message.channel0 === item.assignment.channel0
        );
        return (
          item.preparation.voice!.manifest.backend === "web-soundfont" &&
          item.patch.bankMsb === (gm?.bankMsb ?? 0) &&
          item.patch.bankLsb === (gm?.bankLsb ?? 0) &&
          item.patch.program0 === (gm?.program0 ?? 0) &&
          messages[0]?.type === "cc" &&
          messages[0]?.controller === 0 &&
          messages[1]?.type === "cc" &&
          messages[1]?.controller === 32 &&
          messages[2]?.type === "program"
        );
      });
  }
}
check(
  allBatchMappingsStable,
  "J3",
  "四个预设各重复 12 次并发初始化；backend/channel/Bank/Program 与重置恢复始终一致"
);

const dedicatedSaxId = "web:freepats:tenor-sax-small";
const fallbackWeb = new DelayedTestBackend(
  "web-soundfont",
  0,
  new Set([dedicatedSaxId])
);
const fallbackTone = new DelayedTestBackend("tone", 0);
const fallbackRouter = new AudioBackendRouter(
  new Map([
    ["tone", fallbackTone],
    ["web-soundfont", fallbackWeb],
  ]),
  "tone"
);
const dedicatedSax = VOICE_BY_ID.get(dedicatedSaxId)!;
await fallbackRouter.prepareVoice({
  creatureId: "fallback-sax",
  creatureDefinitionId: "sax-beetle",
  species: "lead",
  soundVariant: "Glass FM",
  soundMode: "real",
  voice: {
    requestedVoiceId: dedicatedSax.id,
    resolvedVoiceId: dedicatedSax.id,
    manifest: dedicatedSax,
    fallbackDepth: 0,
  },
});
const fallbackStatus = fallbackRouter.getVoiceStatus("fallback-sax");
check(
  fallbackStatus?.state === "fallback" &&
    fallbackStatus.backend === "web-soundfont" &&
    fallbackStatus.resolvedVoiceId === "web:gm:66" &&
    fallbackStatus.fallbackReason?.includes("fixture load failure") === true,
  "J4",
  "专用包加载失败时透明降级到对应 GeneralUser 音色，而不是错误钢琴"
);

console.log("== K：真实/8-bit 音量校准回归 ==");
const referenceTrims = VOICE_MANIFESTS.filter(
  (voice) => voice.backend === "web-soundfont"
).map(
  (voice) =>
    (voice as typeof voice & { referenceTrimDb?: number }).referenceTrimDb
);
check(
  referenceTrims.every(
    (trim) => typeof trim === "number" && trim >= -3 && trim <= 6
  ),
  "K1",
  "所有 Web SoundFont 均有可解释的参考校准，避免系统性过度衰减"
);
const calibratedMidiVolumes = VOICE_MANIFESTS.filter(
  (voice) => voice.backend === "web-soundfont"
).map((voice) =>
  gainToMidiVolume(dbToLinear(voice.referenceTrimDb ?? 0))
);
check(
  Math.min(...calibratedMidiVolumes) >= 75 &&
    gainToMidiVolume(
      computeMixerGain({
        volumeDb: 0,
        arrangementGain: 1,
        safetyGain: 0.85,
      }) * dbToLinear(Math.max(...referenceTrims as number[]))
    ) <= 108,
  "K2",
  "零增益真实乐器保持可听；多声部安全增益后仍保留 limiter/CC7 峰值余量"
);

if (failed > 0) {
  console.error(`\n${failed} CRITERIA FAILED`);
  process.exit(1);
}
console.log("\nALL V5 CRITERIA PASSED");
