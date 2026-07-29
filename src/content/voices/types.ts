import type { AudioBackendId } from "@/audio/AudioBackend";
import type { InstrumentRole } from "@/content/types";

export type VoiceSource =
  | "builtin"
  | "generaluser-gs"
  | "freepats"
  | "vsco2-ce"
  | "windows-gm";

export interface VoiceManifest {
  id: string;
  label: string;
  backend: AudioBackendId;
  source: VoiceSource;
  roleCompatibility: InstrumentRole[];
  register: [number, number];
  gm?: {
    bankMsb?: number;
    bankLsb?: number;
    program0: number;
    percussion?: boolean;
  };
  /**
   * Source-level loudness calibration applied before the shared
   * user × arrangement × safety mixer gain.
   */
  referenceTrimDb?: number;
  asset?: {
    url: string;
    format: "sf2" | "sf3" | "sfz" | "ogg";
    preload: "eager" | "lazy";
    estimatedBytes: number;
    sha256?: string;
    /** Shift Bank 0 single-preset packs onto an isolated selectable bank. */
    bankOffset?: number;
  };
  license: {
    id: string;
    attributionRequired: boolean;
    notice: string;
    sourceUrl: string;
  };
  fallbackVoiceIds: string[];
}

export interface ResolvedVoice {
  requestedVoiceId: string;
  resolvedVoiceId: string;
  manifest: VoiceManifest;
  fallbackDepth: number;
}

