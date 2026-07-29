import type { AudioBackendId } from "@/audio/AudioBackend";

export interface WindowsMidiSettings {
  enabled: boolean;
  outputDeviceId?: string;
  outputLatencyMs: number;
}

export interface AudioSettings {
  preferredBackend: Extract<AudioBackendId, "tone" | "web-soundfont" | "windows-midi">;
  windowsMidi: WindowsMidiSettings;
}

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  preferredBackend: "web-soundfont",
  windowsMidi: {
    enabled: false,
    outputLatencyMs: 0,
  },
};

export interface CreatureAudioPreference {
  requestedVoiceId: string;
  lastWebVoiceId?: string;
  lastWindowsVoiceId?: string;
}

export function migrateCreatureAudioPreference(
  legacy: { instrument?: string; requestedVoiceId?: string } | undefined
): CreatureAudioPreference {
  const requestedVoiceId =
    legacy?.requestedVoiceId ??
    ({
      sax: "web:gm:66",
      organ: "web:gm:16",
      guitar: "web:gm:26",
      bass: "web:gm:33",
      piano: "web:gm:0",
    }[legacy?.instrument ?? ""] ?? "tone:role-fallback");
  return {
    requestedVoiceId,
    lastWebVoiceId: requestedVoiceId.startsWith("web:") ? requestedVoiceId : undefined,
    lastWindowsVoiceId: requestedVoiceId.startsWith("win:") ? requestedVoiceId : undefined,
  };
}

