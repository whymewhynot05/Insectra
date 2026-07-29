import { WorkletSynthesizer } from "spessasynth_lib";
import * as Tone from "tone";
import type { PerformanceEvent } from "@/engine/types";
import type {
  AudioBackend,
  AudioBackendCapabilities,
  AudioTransportSnapshot,
  AudioVoicePreparation,
} from "@/audio/AudioBackend";
import {
  MidiChannelAllocator,
  type MidiChannelAssignment,
} from "@/audio/windows-midi/MidiChannelAllocator";
import {
  computeMixerGain,
  dbToLinear,
  gainToMidiVolume,
} from "@/audio/mixerMath";
import { audioDiagnostic } from "@/audio/audioDiagnostics";

const CAPABILITIES: AudioBackendCapabilities = {
  supportsPerCreatureGain: true,
  supportsPerCreaturePan: true,
  supportsPitchBend: true,
  supportsCustomEffects: true,
  supportsOfflineRender: true,
  supportsExactScheduling: true,
};

const GENERAL_USER_URL = "/soundfonts/generaluser-gs.sf2";
const MASTER_OUTPUT_GAIN = 0.9;

const clamp7 = (value: number): number =>
  Math.max(0, Math.min(127, Math.round(value)));

interface ChannelMixerState {
  volumeDb: number;
  muted: boolean;
  arrangementGain: number;
  safetyGain: number;
}

interface PreparedVoiceState {
  preparation: AudioVoicePreparation;
  assignment: MidiChannelAssignment;
  mixer: ChannelMixerState;
  soundFontUrl?: string;
  bankMsb: number;
  bankLsb: number;
  program0: number;
  referenceTrimDb: number;
  loadedAtMs: number;
  programChangedAtMs: number;
}

interface LoadedAsset {
  bankOffset: number;
  promise: Promise<void>;
}

export interface WebSoundFontVoiceSnapshot {
  creatureId: string;
  creatureDefinitionId?: string;
  requestedVoiceId?: string;
  resolvedVoiceId?: string;
  backend: "web-soundfont";
  soundFontUrl?: string;
  channel0: number;
  bankMsb: number;
  bankLsb: number;
  program0: number;
  loadedAtMs: number;
  programChangedAtMs: number;
}

export interface SoundFontChannelPatch {
  channel0: number;
  bankMsb: number;
  bankLsb: number;
  program0: number;
}

export interface SoundFontChannelTarget {
  controllerChange(channel0: number, controller: number, value: number): void;
  programChange(channel0: number, program0: number): void;
}

export function soundFontChannelPatch(
  preparation: AudioVoicePreparation,
  assignment: MidiChannelAssignment
): SoundFontChannelPatch {
  const gm = preparation.voice?.manifest.gm;
  return {
    channel0: assignment.channel0,
    bankMsb: gm?.bankMsb ?? 0,
    bankLsb: gm?.bankLsb ?? 0,
    program0: gm?.program0 ?? 0,
  };
}

/** The order is part of the contract: Bank Select must precede Program Change. */
export function applySoundFontChannelPatch(
  target: SoundFontChannelTarget,
  patch: SoundFontChannelPatch
): void {
  target.controllerChange(patch.channel0, 0, clamp7(patch.bankMsb));
  target.controllerChange(patch.channel0, 32, clamp7(patch.bankLsb));
  target.programChange(patch.channel0, clamp7(patch.program0));
}

const DEFAULT_CHANNEL_MIXER: ChannelMixerState = {
  volumeDb: 0,
  muted: false,
  arrangementGain: 1,
  safetyGain: 1,
};

export class WebSoundFontBackend implements AudioBackend {
  readonly id = "web-soundfont" as const;
  readonly capabilities = CAPABILITIES;
  readonly allocator = new MidiChannelAllocator();
  private context?: AudioContext;
  private synth?: WorkletSynthesizer;
  private limiter?: DynamicsCompressorNode;
  private masterGain?: GainNode;
  private readonly loadedAssets = new Map<string, LoadedAsset>();
  private readonly registeredBanks = new Map<string, number>();
  /**
   * SpessaSynth resolves SoundBankManager acknowledgements by one shared
   * message type. Only Worklet registration is serialized; downloads may run
   * concurrently and same-URL callers share one promise.
   */
  private soundBankMutationTail: Promise<void> = Promise.resolve();
  private readonly voices = new Map<string, PreparedVoiceState>();
  private readonly preparationGenerations = new Map<string, number>();
  private initializePromise?: Promise<void>;
  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;
    if (this.initializePromise) return this.initializePromise;
    this.initializePromise = (async () => {
      const context = new AudioContext({ sampleRate: 44_100 });
      await context.audioWorklet.addModule(
        new URL("audio/spessasynth_processor.min.js", window.location.href)
      );
      const synth = new WorkletSynthesizer(context, {
        eventsEnabled: false,
      });
      const limiter = context.createDynamicsCompressor();
      limiter.threshold.value = -1;
      limiter.knee.value = 0;
      limiter.ratio.value = 20;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.08;
      const masterGain = context.createGain();
      masterGain.gain.value = MASTER_OUTPUT_GAIN;
      synth.connect(limiter);
      limiter.connect(masterGain);
      masterGain.connect(context.destination);
      if (context.state !== "running") await context.resume();
      this.context = context;
      this.synth = synth;
      this.limiter = limiter;
      this.masterGain = masterGain;
      this.initialized = true;
    })();
    try {
      await this.initializePromise;
    } finally {
      this.initializePromise = undefined;
    }
  }

  async dispose(): Promise<void> {
    this.stopAll();
    for (const creatureId of this.preparationGenerations.keys()) {
      this.bumpGeneration(creatureId);
    }
    this.allocator.clear();
    this.loadedAssets.clear();
    this.registeredBanks.clear();
    this.soundBankMutationTail = Promise.resolve();
    this.voices.clear();
    this.synth?.destroy();
    this.limiter?.disconnect();
    this.masterGain?.disconnect();
    await this.context?.close();
    this.synth = undefined;
    this.context = undefined;
    this.limiter = undefined;
    this.masterGain = undefined;
    this.initialized = false;
  }

  async prepareVoice(preparation: AudioVoicePreparation): Promise<void> {
    const generation = this.bumpGeneration(preparation.creatureId);
    if (!this.initialized) await this.initialize();
    const manifest = preparation.voice?.manifest;
    if (!manifest) throw new Error("A resolved voice is required");
    // Reserve the channel before any network wait so batch recruitment keeps
    // deterministic creature → channel ownership regardless of fetch timing.
    const assignment = this.allocator.assign(preparation.creatureId, {
      program0: manifest.gm?.program0,
      isPercussion:
        manifest.gm?.percussion ?? preparation.species === "drum",
    });
    const asset = manifest.asset;
    if (asset) {
      await this.loadSoundBank(asset.url, asset.bankOffset ?? 0);
    }
    if (!this.isLatest(preparation.creatureId, generation)) {
      if (this.allocator.get(preparation.creatureId) === assignment) {
        this.allocator.release(preparation.creatureId);
      }
      return;
    }
    const patch = soundFontChannelPatch(preparation, assignment);
    const state: PreparedVoiceState = {
      preparation,
      assignment,
      mixer: { ...DEFAULT_CHANNEL_MIXER },
      soundFontUrl: asset?.url,
      bankMsb: patch.bankMsb,
      bankLsb: patch.bankLsb,
      program0: patch.program0,
      referenceTrimDb: manifest.referenceTrimDb ?? 0,
      loadedAtMs: performance.now(),
      programChangedAtMs: 0,
    };
    this.voices.set(preparation.creatureId, state);
    this.configureChannel(state);
    audioDiagnostic("voice-prepared", this.snapshotFor(state));
  }

  /**
   * Prewarms only the supplied melodic banks. The 219 MiB Muldjord kit is not
   * in the startup list and therefore stays demand-loaded.
   */
  async preloadSoundBanks(urls: readonly string[]): Promise<void> {
    if (!this.initialized) await this.initialize();
    for (const url of urls) {
      try {
        await this.loadSoundBank(url, this.bankOffsetForUrl(url));
      } catch (error) {
        audioDiagnostic("soundfont-preload-failed", {
          soundFontUrl: url,
          reason: error instanceof Error ? error.message : String(error),
        });
      }
      await new Promise<void>((resolve) => globalThis.setTimeout(resolve, 0));
    }
  }

  releaseVoice(creatureId: string): void {
    this.bumpGeneration(creatureId);
    this.stopCreature(creatureId);
    this.allocator.release(creatureId);
    this.voices.delete(creatureId);
  }

  hasVoice(creatureId: string): boolean {
    return this.voices.has(creatureId);
  }

  getVoiceSnapshots(): WebSoundFontVoiceSnapshot[] {
    return [...this.voices.values()]
      .map((state) => this.snapshotFor(state))
      .sort((a, b) => a.creatureId.localeCompare(b.creatureId));
  }

  schedule(event: PerformanceEvent, transport: AudioTransportSnapshot): void {
    const state = this.voices.get(event.creatureId);
    const context = this.context;
    if (!state || !this.synth || !context) return;
    if (context.state === "suspended") void context.resume();
    // Tone and SoundFont use different AudioContexts. Convert Tone's absolute
    // target to a relative delay before scheduling on this context.
    const delay = Math.max(0, transport.targetTime - Tone.now());
    const startTime = context.currentTime + delay;
    const endTime =
      startTime +
      (event.durationBeats * 60) / Math.max(1, transport.bpm);
    for (const pitch of event.pitches) {
      const note = clamp7(pitch);
      this.synth.noteOn(
        state.assignment.channel0,
        note,
        clamp7(event.velocity * 127),
        { time: startTime }
      );
      this.synth.noteOff(state.assignment.channel0, note, { time: endTime });
    }
  }

  setCreatureGain(creatureId: string, gainDb: number): void {
    this.updateMixer(creatureId, { volumeDb: gainDb });
  }

  setCreaturePan(creatureId: string, pan: number): void {
    this.control(
      creatureId,
      10,
      clamp7((Math.max(-1, Math.min(1, pan)) + 1) * 63.5)
    );
  }

  setCreatureMuted(creatureId: string, muted: boolean): void {
    this.updateMixer(creatureId, { muted });
  }

  setCreatureArrangementGain(creatureId: string, gain: number): void {
    this.updateMixer(creatureId, { arrangementGain: gain });
  }

  setCreatureSafetyGain(creatureId: string, gain: number): void {
    this.updateMixer(creatureId, { safetyGain: gain });
  }

  stopCreature(creatureId: string): void {
    const state = this.voices.get(creatureId);
    if (state) {
      this.synth?.controllerChange(state.assignment.channel0, 123, 0);
    }
  }

  stopAll(): void {
    this.synth?.stopAll(false);
  }

  private bumpGeneration(creatureId: string): number {
    const next = (this.preparationGenerations.get(creatureId) ?? 0) + 1;
    this.preparationGenerations.set(creatureId, next);
    return next;
  }

  private isLatest(creatureId: string, generation: number): boolean {
    return this.preparationGenerations.get(creatureId) === generation;
  }

  private control(creatureId: string, controller: number, value: number): void {
    const state = this.voices.get(creatureId);
    if (state) {
      this.synth?.sendMessage([
        0xb0 | state.assignment.channel0,
        clamp7(controller),
        clamp7(value),
      ]);
    }
  }

  private updateMixer(
    creatureId: string,
    patch: Partial<ChannelMixerState>
  ): void {
    const state = this.voices.get(creatureId);
    if (!state) return;
    state.mixer = { ...state.mixer, ...patch };
    this.applyMixer(state);
  }

  private applyMixer(state: PreparedVoiceState): void {
    const sourceGain = dbToLinear(state.referenceTrimDb);
    this.control(
      state.preparation.creatureId,
      7,
      gainToMidiVolume(computeMixerGain(state.mixer) * sourceGain)
    );
  }

  /**
   * addSoundBank() resets every Worklet MIDI channel. Reapply the complete
   * Bank Select → Program Change → mixer state after each registration.
   */
  private configureChannel(state: PreparedVoiceState): void {
    const synth = this.synth;
    if (!synth) return;
    const channel0 = state.assignment.channel0;
    applySoundFontChannelPatch(synth, {
      channel0,
      bankMsb: state.bankMsb,
      bankLsb: state.bankLsb,
      program0: state.program0,
    });
    state.programChangedAtMs = performance.now();
    synth.controllerChange(channel0, 11, 127);
    this.applyMixer(state);
    audioDiagnostic("program-change", this.snapshotFor(state));
  }

  private restoreAllChannels(): void {
    for (const state of this.voices.values()) {
      this.configureChannel(state);
    }
  }

  private bankOffsetForUrl(url: string): number {
    const existing = this.loadedAssets.get(url);
    if (existing) return existing.bankOffset;
    if (url.endsWith("/finger-bass.sf2")) return 1;
    if (url.endsWith("/drawbar-organ.sf2")) return 2;
    if (url.endsWith("/tenor-sax-small.sf2")) return 3;
    if (url.endsWith("/jazz-guitar-small.sf2")) return 4;
    if (url.endsWith("/clarinet.sf2")) return 5;
    if (url.endsWith("/muldjord-kit.sf2")) return 6;
    return 0;
  }

  private soundBankPriorityOrder(): string[] {
    return [...this.registeredBanks.keys()].sort((a, b) => {
      if (a === GENERAL_USER_URL) return b === GENERAL_USER_URL ? 0 : 1;
      if (b === GENERAL_USER_URL) return -1;
      const offsetDifference =
        (this.registeredBanks.get(a) ?? 0) -
        (this.registeredBanks.get(b) ?? 0);
      return offsetDifference || a.localeCompare(b);
    });
  }

  private loadSoundBank(url: string, bankOffset: number): Promise<void> {
    const existing = this.loadedAssets.get(url);
    if (existing) {
      if (existing.bankOffset !== bankOffset) {
        return Promise.reject(
          new Error(
            `SoundFont bank offset mismatch for ${url}: ` +
              `${existing.bankOffset} vs ${bankOffset}`
          )
        );
      }
      return existing.promise;
    }

    const pending = (async () => {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`SoundFont download failed (${response.status}): ${url}`);
      }
      const buffer = await response.arrayBuffer();
      const mutation = this.soundBankMutationTail.then(async () => {
        if (!this.synth) {
          throw new Error("SoundFont backend is not initialized");
        }
        const startedAtMs = performance.now();
        await this.synth.soundBankManager.addSoundBank(
          buffer,
          url,
          bankOffset
        );
        this.registeredBanks.set(url, bankOffset);
        // The setter is asynchronous internally, but MessagePort ordering
        // guarantees it is processed before the channel messages below.
        this.synth.soundBankManager.priorityOrder =
          this.soundBankPriorityOrder();
        this.restoreAllChannels();
        audioDiagnostic("soundfont-loaded", {
          soundFontUrl: url,
          bankOffset,
          loadedAtMs: performance.now(),
          loadDurationMs: performance.now() - startedAtMs,
          priorityOrder: this.soundBankPriorityOrder(),
        });
      });
      this.soundBankMutationTail = mutation.catch(() => undefined);
      await mutation;
    })();
    this.loadedAssets.set(url, { bankOffset, promise: pending });
    void pending.catch(() => this.loadedAssets.delete(url));
    return pending;
  }

  private snapshotFor(
    state: PreparedVoiceState
  ): WebSoundFontVoiceSnapshot {
    return {
      creatureId: state.preparation.creatureId,
      creatureDefinitionId: state.preparation.creatureDefinitionId,
      requestedVoiceId: state.preparation.voice?.requestedVoiceId,
      resolvedVoiceId: state.preparation.voice?.resolvedVoiceId,
      backend: this.id,
      soundFontUrl: state.soundFontUrl,
      channel0: state.assignment.channel0,
      bankMsb: state.bankMsb,
      bankLsb: state.bankLsb,
      program0: state.program0,
      loadedAtMs: state.loadedAtMs,
      programChangedAtMs: state.programChangedAtMs,
    };
  }
}
