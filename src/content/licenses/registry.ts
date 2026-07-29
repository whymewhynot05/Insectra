export interface LicenseRecord {
  sourceId: string;
  title: string;
  licenseId: string;
  attributionText: string;
  sourceUrl: string;
  redistributable: boolean;
}

export const LICENSE_REGISTRY: readonly LicenseRecord[] = [
  {
    sourceId: "generaluser-gs",
    title: "GeneralUser GS",
    licenseId: "GeneralUser-GS-License-2.0",
    attributionText: "GeneralUser GS by S. Christian Collins.",
    sourceUrl: "https://github.com/mrbumpy409/GeneralUser-GS",
    redistributable: true,
  },
  {
    sourceId: "freepats",
    title: "FreePats sound banks",
    licenseId: "CC0-1.0",
    attributionText:
      "Selected FreePats sound banks are dedicated to the public domain under CC0 1.0.",
    sourceUrl: "https://freepats.zenvoid.org/",
    redistributable: true,
  },
  {
    sourceId: "muldjordkit",
    title: "MuldjordKit for FreePats",
    licenseId: "CC-BY-4.0",
    attributionText:
      "MuldjordKit recorded by Lars Muldjord; FreePats SF2 assembly by Roberto.",
    sourceUrl:
      "https://freepats.zenvoid.org/Percussion/acoustic-drum-kit.html",
    redistributable: true,
  },
  {
    sourceId: "windows-gm",
    title: "Windows system MIDI synthesizer",
    licenseId: "SYSTEM-CAPABILITY",
    attributionText:
      "Uses the MIDI synthesizer installed on the user's Windows system.",
    sourceUrl:
      "https://learn.microsoft.com/windows/apps/develop/audio-video-camera/midi",
    redistributable: false,
  },
] as const;

export function licenseFor(sourceId: string): LicenseRecord | undefined {
  return LICENSE_REGISTRY.find((record) => record.sourceId === sourceId);
}

