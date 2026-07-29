import type { PerformanceEvent } from "@/engine/types";
import type {
  AudioBackend,
  AudioBackendCapabilities,
  AudioTransportSnapshot,
  AudioVoicePreparation,
} from "@/audio/AudioBackend";
import { MidiChannelAllocator } from "./MidiChannelAllocator";
import type { WindowsMidiBridge } from "./MidiBridge";

const CAPABILITIES: AudioBackendCapabilities = {
  supportsPerCreatureGain: true,
  supportsPerCreaturePan: true,
  supportsPitchBend: true,
  supportsCustomEffects: false,
  supportsOfflineRender: false,
  supportsExactScheduling: false,
};

const clamp7 = (value: number): number =>
  Math.max(0, Math.min(127, Math.round(value)));

export interface WindowsMidiBackendOptions {
  bridge: WindowsMidiBridge;
  outputDeviceId?: string;
  outputLatencyMs?: number;
  now?: () => number;
}

export class WindowsMidiBackend implements AudioBackend {
  readonly id = "windows-midi" as const;
  readonly capabilities = CAPABILITIES;
  readonly allocator = new MidiChannelAllocator();
  private readonly activeNotes = new Map<string, Set<number>>();
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private initialized = false;
  private readonly options: WindowsMidiBackendOptions;

  constructor(options: WindowsMidiBackendOptions) {
    this.options = options;
  }

  async initialize(): Promise<void> {
    const devices = await this.options.bridge.enumerateOutputs();
    const requested = this.options.outputDeviceId;
    const selected =
      devices.find((device) => device.id === requested) ??
      devices.find((device) => /Microsoft GS Wavetable Synth/i.test(device.name)) ??
      devices[0];
    if (!selected) throw new Error("No Windows MIDI output available");
    await this.options.bridge.openOutput(selected.id);
    this.initialized = true;
  }

  async dispose(): Promise<void> {
    this.stopAll();
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
    this.allocator.clear();
    await this.options.bridge.closeOutput();
    this.initialized = false;
  }

  async prepareVoice(preparation: AudioVoicePreparation): Promise<void> {
    const gm = preparation.voice?.manifest.gm;
    const assignment = this.allocator.assign(preparation.creatureId, {
      program0: gm?.program0,
      isPercussion: gm?.percussion ?? preparation.species === "drum",
    });
    if (!assignment.isPercussion) {
      this.send([0xc0 | assignment.channel0, assignment.program0 ?? 0]);
    }
    this.activeNotes.set(preparation.creatureId, new Set());
  }

  releaseVoice(creatureId: string): void {
    this.stopCreature(creatureId);
    this.allocator.release(creatureId);
    this.activeNotes.delete(creatureId);
  }

  hasVoice(creatureId: string): boolean {
    return this.allocator.get(creatureId) !== undefined;
  }

  schedule(event: PerformanceEvent, transport: AudioTransportSnapshot): void {
    const assignment = this.allocator.get(event.creatureId);
    if (!assignment || event.pitches.length === 0) return;
    const latencyMs = Math.max(0, this.options.outputLatencyMs ?? 0);
    const timestampMs = Math.max(
      this.options.now?.() ?? performance.now(),
      transport.targetTime * 1000 - latencyMs
    );
    const velocity = clamp7(event.velocity * 127);
    const active = this.activeNotes.get(event.creatureId) ?? new Set<number>();
    this.activeNotes.set(event.creatureId, active);
    for (const pitch of event.pitches) {
      const note = clamp7(pitch);
      this.send([0x90 | assignment.channel0, note, velocity], timestampMs);
      active.add(note);
      const durationMs = Math.max(
        10,
        (event.durationBeats * 60_000) / Math.max(1, transport.bpm)
      );
      const timer = setTimeout(() => {
        this.send([0x80 | assignment.channel0, note, 0]);
        active.delete(note);
        this.timers.delete(timer);
      }, durationMs);
      this.timers.add(timer);
    }
  }

  setCreatureGain(creatureId: string, gainDb: number): void {
    const normalized = Math.pow(10, Math.max(-60, Math.min(12, gainDb)) / 20);
    this.control(creatureId, 7, clamp7(normalized * 100));
  }

  setCreaturePan(creatureId: string, pan: number): void {
    this.control(creatureId, 10, clamp7((Math.max(-1, Math.min(1, pan)) + 1) * 63.5));
  }

  setCreatureMuted(creatureId: string, muted: boolean): void {
    this.control(creatureId, 7, muted ? 0 : 100);
  }

  setCreatureArrangementGain(creatureId: string, gain: number): void {
    this.control(creatureId, 11, clamp7(Math.max(0, Math.min(1, gain)) * 127));
  }

  setCreatureSafetyGain(): void {}

  stopCreature(creatureId: string): void {
    const assignment = this.allocator.get(creatureId);
    if (!assignment || !this.initialized) return;
    this.send([0xb0 | assignment.channel0, 123, 0]);
    this.activeNotes.get(creatureId)?.clear();
  }

  stopAll(): void {
    if (!this.initialized) return;
    for (const assignment of this.allocator.snapshot()) {
      this.send([0xb0 | assignment.channel0, 123, 0]);
    }
    for (const notes of this.activeNotes.values()) notes.clear();
  }

  private control(creatureId: string, controller: number, value: number): void {
    const assignment = this.allocator.get(creatureId);
    if (!assignment) return;
    this.send([0xb0 | assignment.channel0, controller, value]);
  }

  private send(data: number[], timestampMs?: number): void {
    if (!this.initialized) return;
    this.options.bridge.send({ data, timestampMs });
  }
}
