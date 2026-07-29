import type { AudioEnvironmentCapabilities } from "@/audio/capabilities";
import type { InstrumentRole } from "@/content/types";
import type { ResolvedVoice, VoiceManifest } from "./types";

const ALL_MELODIC: InstrumentRole[] = [
  "bass",
  "harmonic-bed",
  "comping",
  "riff",
  "lead",
  "counterline",
  "accent",
  "arpeggio",
  "texture",
];

const license = (
  id: string,
  notice: string,
  sourceUrl: string,
  attributionRequired = false
) => ({ id, notice, sourceUrl, attributionRequired });

/**
 * CC7 uses 100 as the nominal 0 dB point. These trims compensate source
 * mastering differences without changing the shared mixer law or consuming
 * the final limiter's headroom.
 */
const GM_REFERENCE_TRIM_DB: Readonly<Record<number, number>> = {
  0: 1.5,
  11: 2,
  16: -1,
  26: 1,
  27: 1,
  33: 1.5,
  48: 0,
  56: -1.5,
  57: -1,
  66: 1,
  71: 1.5,
  73: 2,
};

const gm = (
  program0: number,
  label: string,
  roles: InstrumentRole[],
  register: [number, number] = [24, 108]
): VoiceManifest => {
  if (import.meta.env?.MODE === "sites") {
    return {
      id: `web:gm:${program0}`,
      label: `WEB 路 ${label} Synth`,
      backend: "tone",
      source: "builtin",
      roleCompatibility: roles,
      register,
      gm: { program0 },
      referenceTrimDb: GM_REFERENCE_TRIM_DB[program0] ?? 0,
      license: license("BUILTIN", "Built into Insectra.", ""),
      fallbackVoiceIds: ["tone:role-fallback"],
    };
  }

  return {
  id: `web:gm:${program0}`,
  label: `WEB · ${label}`,
  backend: "web-soundfont",
  source: "generaluser-gs",
  roleCompatibility: roles,
  register,
  gm: { program0 },
  referenceTrimDb: GM_REFERENCE_TRIM_DB[program0] ?? 0,
  asset: {
    url: "/soundfonts/generaluser-gs.sf2",
    format: "sf2",
    preload: "eager",
    estimatedBytes: 32_319_396,
    sha256: "9575028c7a1f589f5770fccc8cff2734566af40cd26ed836944e9a5152688cfe",
  },
  license: license(
    "GeneralUser-GS-License-2.0",
    "GeneralUser GS by S. Christian Collins.",
    "https://github.com/mrbumpy409/GeneralUser-GS",
    true
  ),
  fallbackVoiceIds: ["tone:role-fallback"],
  };
};

const win = (
  program0: number,
  label: string,
  roles: InstrumentRole[],
  register: [number, number] = [24, 108]
): VoiceManifest => ({
  id: `win:gm:${program0}`,
  label: `WIN · ${label}`,
  backend: "windows-midi",
  source: "windows-gm",
  roleCompatibility: roles,
  register,
  gm: { program0 },
  license: license(
    "SYSTEM-CAPABILITY",
    "Uses the MIDI synthesizer installed on the user's Windows system.",
    "https://learn.microsoft.com/windows/apps/develop/audio-video-camera/midi"
  ),
  fallbackVoiceIds: [`web:gm:${program0}`, "tone:role-fallback"],
});

const freepats = (
  slug: string,
  label: string,
  file: string,
  estimatedBytes: number,
  roles: InstrumentRole[],
  gmProgram0: number,
  register: [number, number],
  bankMsb: number,
  referenceTrimDb: number
): VoiceManifest => ({
  id: `web:freepats:${slug}`,
  label: `WEB · ${label} HQ`,
  backend: "web-soundfont",
  source: "freepats",
  roleCompatibility: roles,
  register,
  // FreePats instrument packs contain one preset at Bank 0 / Program 0.
  // A unique offset makes each pack independently addressable per channel.
  gm: { bankMsb, bankLsb: 0, program0: 0 },
  referenceTrimDb,
  asset: {
    url: `/soundfonts/packs/${file}`,
    format: "sf2",
    preload: "lazy",
    estimatedBytes,
    bankOffset: bankMsb,
  },
  license: license(
    "CC0-1.0",
    "FreePats sound bank, dedicated to the public domain under CC0 1.0.",
    "https://freepats.zenvoid.org/"
  ),
  fallbackVoiceIds: [`web:gm:${gmProgram0}`, "tone:role-fallback"],
});

const withHash = (manifest: VoiceManifest, sha256: string): VoiceManifest => ({
  ...manifest,
  asset: { ...manifest.asset!, sha256 },
});

const acousticDrums = (): VoiceManifest => {
  if (import.meta.env?.MODE === "sites") {
    return {
      ...gm(0, "Acoustic Drum Kit", ["drum", "percussion"], [35, 81]),
      id: "web:freepats:acoustic-drums",
      label: "WEB 路 Acoustic Drum Kit GM",
      gm: { program0: 0, percussion: true },
      fallbackVoiceIds: ["web:gm:drums", "tone:role-fallback"],
    };
  }

  const manifest = freepats(
    "acoustic-drums",
    "Acoustic Drum Kit",
    "muldjord-kit.sf2",
    219_362_048,
    ["drum", "percussion"],
    0,
    [35, 81],
    6,
    -2.5,
  );
  return {
    ...manifest,
    asset: {
      ...manifest.asset!,
      sha256: "fec611c55b5e1c53ea3e6df1e6779c9f18502fc6455ee45edc51d5a2b4881055",
    },
    gm: { bankMsb: 6, bankLsb: 0, program0: 0, percussion: false },
    referenceTrimDb: -2.5,
    license: license(
      "CC-BY-4.0",
      "MuldjordKit recorded by Lars Muldjord; FreePats SF2 assembly by Roberto.",
      "https://freepats.zenvoid.org/Percussion/acoustic-drum-kit.html",
      true,
    ),
  };
};

export const VOICE_MANIFESTS: readonly VoiceManifest[] = [
  {
    id: "tone:role-fallback",
    label: "WEB · Insectra Synth",
    backend: "tone",
    source: "builtin",
    roleCompatibility: [...ALL_MELODIC, "drum", "percussion"],
    register: [24, 108],
    license: license("BUILTIN", "Built into Insectra.", ""),
    fallbackVoiceIds: [],
  },
  gm(0, "Acoustic Grand Piano", ["comping", "harmonic-bed", "lead"], [21, 108]),
  gm(11, "Vibraphone", ["arpeggio", "comping", "counterline"], [53, 89]),
  gm(16, "Drawbar Organ", ["harmonic-bed", "comping"], [36, 96]),
  gm(26, "Jazz Guitar", ["riff", "comping", "lead"], [40, 88]),
  gm(27, "Clean Guitar", ["riff", "comping", "lead"], [40, 88]),
  gm(33, "Finger Bass", ["bass"], [28, 67]),
  gm(48, "String Ensemble", ["harmonic-bed", "texture"], [36, 96]),
  gm(56, "Trumpet", ["accent", "lead"], [52, 88]),
  gm(57, "Trombone", ["counterline", "harmonic-bed"], [36, 72]),
  gm(66, "Tenor Sax", ["lead", "counterline"], [46, 88]),
  gm(71, "Clarinet", ["lead", "counterline"], [50, 92]),
  gm(73, "Flute", ["lead", "texture"], [60, 100]),
  {
    ...gm(0, "Acoustic Drum Kit", ["drum", "percussion"], [35, 81]),
    id: "web:gm:drums",
    gm: { program0: 0, percussion: true },
    referenceTrimDb: -2,
  },
  withHash(
    freepats(
      "finger-bass", "Finger Bass", "finger-bass.sf2", 4_220_300,
      ["bass"], 33, [28, 67], 1, 1
    ),
    "bd1332696f61c0cb254ce7f202fb6b945ff46ccb1dcdd62e345a50bde3afb165"
  ),
  withHash(
    freepats(
      "drawbar-organ", "Drawbar Organ", "drawbar-organ.sf2", 6_505_320,
      ["harmonic-bed", "comping"], 16, [36, 96], 2, -1
    ),
    "200b7d762fb1d4d7dbee34760a768319c7548e94b1a6ba76108f0702888b33ce"
  ),
  withHash(
    freepats(
      "tenor-sax-small", "Tenor Sax", "tenor-sax-small.sf2", 7_379_338,
      ["lead", "counterline"], 66, [46, 88], 3, 1.5
    ),
    "d7b9a7ef796484fa25af7ecbdeb2b23b228568d404007a4ab3259768d3481a5d"
  ),
  withHash(
    freepats(
      "jazz-guitar-small", "Jazz Guitar", "jazz-guitar-small.sf2", 7_768_132,
      ["riff", "comping", "lead"], 26, [40, 88], 4, 1.5
    ),
    "6d27ffb6e0401720fbbc551f1449a15899479f85044a06cacca5685ac15602f1"
  ),
  withHash(
    freepats(
      "clarinet", "Clarinet", "clarinet.sf2", 7_394_048,
      ["lead", "counterline"], 71, [50, 92], 5, 2
    ),
    "b5324e7659c2b5994f5e2020e4de3706462bfeec8a79d488f9759eb03aa2ccb9"
  ),
  acousticDrums(),
  win(0, "Acoustic Grand Piano", ["comping", "harmonic-bed", "lead"]),
  win(11, "Vibraphone", ["arpeggio", "comping", "counterline"]),
  win(16, "Drawbar Organ", ["harmonic-bed", "comping"]),
  win(26, "Jazz Guitar", ["riff", "comping", "lead"]),
  win(27, "Clean Guitar", ["riff", "comping", "lead"]),
  win(33, "Finger Bass", ["bass"]),
  win(48, "String Ensemble", ["harmonic-bed", "texture"]),
  win(56, "Trumpet", ["accent", "lead"]),
  win(57, "Trombone", ["counterline", "harmonic-bed"]),
  win(66, "Tenor Sax", ["lead", "counterline"]),
  win(71, "Clarinet", ["lead", "counterline"]),
  win(73, "Flute", ["lead", "texture"]),
  {
    ...win(0, "GM Drum Kit", ["drum", "percussion"], [35, 81]),
    id: "win:gm:drums",
    gm: { program0: 0, percussion: true },
    fallbackVoiceIds: ["web:gm:drums", "tone:role-fallback"],
  },
] as const;

/**
 * Melodic official-insect banks. MuldjordKit stays lazy: preloading its
 * optional 219 MiB drum kit would make entering the application unreasonably slow.
 */
export const STARTUP_SOUNDFONT_URLS = [
  "/soundfonts/generaluser-gs.sf2",
  "/soundfonts/packs/finger-bass.sf2",
  "/soundfonts/packs/drawbar-organ.sf2",
  "/soundfonts/packs/tenor-sax-small.sf2",
  "/soundfonts/packs/jazz-guitar-small.sf2",
  "/soundfonts/packs/clarinet.sf2",
] as const;

export const VOICE_BY_ID = new Map(
  VOICE_MANIFESTS.map((manifest) => [manifest.id, manifest])
);

function supported(
  manifest: VoiceManifest,
  capabilities: AudioEnvironmentCapabilities
): boolean {
  if (manifest.backend === "windows-midi") return capabilities.supportsWindowsMidi;
  if (manifest.backend === "web-soundfont") return capabilities.supportsSoundFont;
  return true;
}

export function resolveVoice(
  requestedVoiceId: string,
  capabilities: AudioEnvironmentCapabilities
): ResolvedVoice {
  const queue: { id: string; depth: number }[] = [{ id: requestedVoiceId, depth: 0 }];
  const visited = new Set<string>();
  while (queue.length > 0) {
    const candidate = queue.shift()!;
    if (visited.has(candidate.id)) continue;
    visited.add(candidate.id);
    const manifest = VOICE_BY_ID.get(candidate.id);
    if (!manifest) continue;
    if (supported(manifest, capabilities)) {
      return {
        requestedVoiceId,
        resolvedVoiceId: manifest.id,
        manifest,
        fallbackDepth: candidate.depth,
      };
    }
    for (const fallback of manifest.fallbackVoiceIds) {
      queue.push({ id: fallback, depth: candidate.depth + 1 });
    }
  }
  const fallback = VOICE_BY_ID.get("tone:role-fallback")!;
  return {
    requestedVoiceId,
    resolvedVoiceId: fallback.id,
    manifest: fallback,
    fallbackDepth: 1,
  };
}
