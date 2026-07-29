import type { Species, StyleId } from "@/engine/types";

export type InstrumentRole =
  | "drum"
  | "percussion"
  | "bass"
  | "harmonic-bed"
  | "comping"
  | "riff"
  | "lead"
  | "counterline"
  | "accent"
  | "arpeggio"
  | "texture";

export type CreatureDefinitionId =
  | "drum-bug"
  | "bass-bug"
  | "guitar-mantis"
  | "organ-cicada"
  | "piano-spider"
  | "sax-beetle"
  | "trumpet-firebug"
  | "trombone-stag"
  | "clarinet-weevil"
  | "flute-moth"
  | "mallet-firefly"
  | "string-moth"
  | "percussion-ant";

export interface CreatureDefinition {
  id: CreatureDefinitionId;
  label: string;
  labelEn: string;
  generatorSpecies: Species;
  supportedRoles: InstrumentRole[];
  defaultRole: InstrumentRole;
  phraseDialectId: string;
  defaultVoiceId: string;
  compatibleVoiceIds: string[];
  visualSkinId: CreatureDefinitionId;
  suitableStyles: StyleId[];
}

export interface PhraseDialect {
  id: string;
  rhythmOperators: string[];
  pitchOperators: string[];
  articulationOperators: string[];
  register: [number, number];
  phrasePolicy: {
    minBars: number;
    maxBars: number;
    density: number;
    restBias: number;
    motifRetention: number;
    mutationLimit: number;
  };
}
