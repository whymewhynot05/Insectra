import type { PerformanceEvent } from "@/engine/types";
import {
  createSpeciesVoice,
  type SpeciesVoice,
} from "./synths";
import type {
  AudioBackend,
  AudioBackendCapabilities,
  AudioTransportSnapshot,
  AudioVoicePreparation,
} from "./AudioBackend";

const CAPABILITIES: AudioBackendCapabilities = {
  supportsPerCreatureGain: true,
  supportsPerCreaturePan: false,
  supportsPitchBend: false,
  supportsCustomEffects: true,
  supportsOfflineRender: true,
  supportsExactScheduling: true,
};

export class ToneAudioBackend implements AudioBackend {
  readonly id = "tone" as const;
  readonly capabilities = CAPABILITIES;
  private readonly voices = new Map<string, SpeciesVoice>();

  async initialize(): Promise<void> {}

  async dispose(): Promise<void> {
    this.stopAll();
    for (const voice of this.voices.values()) voice.dispose();
    this.voices.clear();
  }

  async prepareVoice(preparation: AudioVoicePreparation): Promise<void> {
    this.releaseVoice(preparation.creatureId);
    const requestedMode =
      preparation.voice?.manifest.backend === "tone"
        ? preparation.soundMode
        : preparation.soundMode;
    this.voices.set(
      preparation.creatureId,
      createSpeciesVoice(
        preparation.species,
        preparation.soundVariant,
        preparation.creatureId,
        requestedMode,
        undefined,
        preparation.chipVoiceId
      )
    );
  }

  releaseVoice(creatureId: string): void {
    this.voices.get(creatureId)?.dispose();
    this.voices.delete(creatureId);
  }

  hasVoice(creatureId: string): boolean {
    return this.voices.has(creatureId);
  }

  schedule(event: PerformanceEvent, transport: AudioTransportSnapshot): void {
    if (event.pitches.length === 0) return;
    this.voices
      .get(event.creatureId)
      ?.trigger(
        event.pitches,
        event.durationBeats,
        event.velocity,
        transport.targetTime
      );
  }

  setCreatureGain(creatureId: string, gainDb: number): void {
    this.voices.get(creatureId)?.setVolumeDb(gainDb);
  }

  setCreaturePan(): void {}

  setCreatureMuted(creatureId: string, muted: boolean): void {
    this.voices.get(creatureId)?.setMuted(muted);
  }

  setCreatureArrangementGain(creatureId: string, gain: number): void {
    this.voices.get(creatureId)?.setArrangementGain?.(gain);
  }

  setCreatureSafetyGain(creatureId: string, gain: number): void {
    this.voices.get(creatureId)?.setSafetyGain?.(gain);
  }

  stopCreature(creatureId: string): void {
    this.voices.get(creatureId)?.setMuted(true);
  }

  stopAll(): void {
    for (const voice of this.voices.values()) voice.setMuted(true);
  }
}
