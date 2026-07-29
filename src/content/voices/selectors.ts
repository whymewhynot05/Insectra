import type { CreatureDefinition } from "@/content/types";
import { VOICE_BY_ID } from "./registry";
import type { VoiceManifest } from "./types";

export function webVoicesForCreature(
  definition: CreatureDefinition
): VoiceManifest[] {
  return definition.compatibleVoiceIds
    .filter((id) => id.startsWith("web:"))
    .map((id) => VOICE_BY_ID.get(id))
    .filter((voice): voice is VoiceManifest => Boolean(voice));
}

export function defaultWebVoiceId(
  definition: CreatureDefinition,
  preferDedicatedPacks: boolean
): string {
  const voices = webVoicesForCreature(definition);
  if (preferDedicatedPacks) {
    const dedicated = voices.find((voice) => voice.source === "freepats");
    if (dedicated) return dedicated.id;
  }
  return (
    voices.find((voice) => voice.source === "generaluser-gs")?.id ??
    voices[0]?.id ??
    "tone:role-fallback"
  );
}

export function voiceShortLabel(voiceId: string): string {
  const voice = VOICE_BY_ID.get(voiceId);
  if (!voice) return "Insectra Synth";
  return voice.label.replace(/^WEB · /, "").replace(/ HQ$/, "");
}

export function voiceQualityLabel(voiceId: string): "HQ" | "GM" | "SYNTH" {
  const source = VOICE_BY_ID.get(voiceId)?.source;
  if (source === "freepats") return "HQ";
  if (source === "generaluser-gs") return "GM";
  return "SYNTH";
}

export function formatAssetBytes(bytes?: number): string {
  if (!bytes) return "内置";
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(bytes >= 100 * 1024 * 1024 ? 0 : 1)} MiB`
    : `${Math.round(bytes / 1024)} KiB`;
}
