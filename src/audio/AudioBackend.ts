import type { PerformanceEvent, Species } from "@/engine/types";
import type { ResolvedVoice } from "@/content/voices/types";

export type AudioBackendId = "tone" | "web-soundfont" | "windows-midi";

export interface AudioBackendCapabilities {
  supportsPerCreatureGain: boolean;
  supportsPerCreaturePan: boolean;
  supportsPitchBend: boolean;
  supportsCustomEffects: boolean;
  supportsOfflineRender: boolean;
  supportsExactScheduling: boolean;
}

export interface AudioTransportSnapshot {
  bpm: number;
  timeSignature: [number, number];
  targetTime: number;
}

export interface AudioVoicePreparation {
  creatureId: string;
  creatureDefinitionId?: string;
  species: Species;
  soundVariant: string;
  /** Official insects use this to select their distinct chip articulation. */
  chipVoiceId?: string;
  soundMode: "8bit" | "real";
  voice?: ResolvedVoice;
}

export interface AudioBackend {
  readonly id: AudioBackendId;
  readonly capabilities: AudioBackendCapabilities;
  initialize(): Promise<void>;
  dispose(): Promise<void>;
  prepareVoice(preparation: AudioVoicePreparation): Promise<void>;
  releaseVoice(creatureId: string): void;
  hasVoice(creatureId: string): boolean;
  schedule(event: PerformanceEvent, transport: AudioTransportSnapshot): void;
  setCreatureGain(creatureId: string, gainDb: number): void;
  setCreaturePan(creatureId: string, pan: number): void;
  setCreatureMuted(creatureId: string, muted: boolean): void;
  setCreatureArrangementGain(creatureId: string, gain: number): void;
  setCreatureSafetyGain(creatureId: string, gain: number): void;
  stopCreature(creatureId: string): void;
  stopAll(): void;
}

