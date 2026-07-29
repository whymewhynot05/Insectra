import type { CreaturePreset } from "@/engine/types";
import type { CreatureDefinitionId } from "@/content/types";
import { CREATURE_DEFINITION_BY_ID } from "@/content/creatures/registry";
import { defaultWebVoiceId } from "@/content/voices/selectors";

export interface ProductBandPreset {
  id: "garage-pollinators" | "midnight-jazz" | "neon-house" | "brass-relay";
  label: string;
  labelEn: string;
  tagline: string;
  accent: string;
  creatures: Omit<CreaturePreset, "id" | "spriteSeed">[];
}

const defaultsBySpecies = {
  drum: {
    soundVariant: "Dusty Break",
    timeFeel: "on-beat",
    rhythmStructure: "repetitive",
    phraseShape: "dense",
    primaryInteraction: "persist",
    secondaryInteraction: "respond",
    environmentResistance: 0.35,
    baseInfluence: 0.6,
  },
  bass: {
    soundVariant: "Soft Mono",
    timeFeel: "on-beat",
    rhythmStructure: "repetitive",
    phraseShape: "dense",
    primaryInteraction: "follow",
    secondaryInteraction: "persist",
    environmentResistance: 0.35,
    baseInfluence: 0.6,
  },
  chord: {
    soundVariant: "Tape Pad",
    timeFeel: "behind",
    rhythmStructure: "syncopated",
    phraseShape: "sparse",
    primaryInteraction: "respond",
    secondaryInteraction: "leave-space",
    environmentResistance: 0.3,
    baseInfluence: 0.4,
  },
  lead: {
    soundVariant: "Glass FM",
    timeFeel: "swing",
    rhythmStructure: "syncopated",
    phraseShape: "short-fragments",
    primaryInteraction: "respond",
    secondaryInteraction: "imitate",
    environmentResistance: 0.55,
    baseInfluence: 0.5,
  },
} satisfies Record<
  "drum" | "bass" | "chord" | "lead",
  Pick<
    CreaturePreset,
    | "soundVariant"
    | "timeFeel"
    | "rhythmStructure"
    | "phraseShape"
    | "primaryInteraction"
    | "secondaryInteraction"
    | "environmentResistance"
    | "baseInfluence"
  >
>;

function member(
  id: CreatureDefinitionId,
  styleLanguage: CreaturePreset["styleLanguage"],
  overrides: Partial<Omit<CreaturePreset, "id" | "spriteSeed">> = {}
): Omit<CreaturePreset, "id" | "spriteSeed"> {
  const definition = CREATURE_DEFINITION_BY_ID.get(id);
  if (!definition) throw new Error(`Unknown creature definition: ${id}`);
  return {
    name: definition.label,
    species: definition.generatorSpecies,
    creatureDefinitionId: definition.id,
    instrumentRole: definition.defaultRole,
    phraseDialectId: definition.phraseDialectId,
    requestedVoiceId: defaultWebVoiceId(definition, true),
    soundMode: "real",
    styleLanguage,
    nativeStyleId: styleLanguage,
    ...defaultsBySpecies[definition.generatorSpecies],
    ...overrides,
  };
}

export const PRODUCT_BAND_PRESETS: readonly ProductBandPreset[] = [
  {
    id: "garage-pollinators",
    label: "车库授粉队",
    labelEn: "GARAGE POLLINATORS",
    tagline: "真鼓与指弹贝斯托住吉他 riff，风琴填补中景。",
    accent: "#E05A3A",
    creatures: [
      member("drum-bug", "rock-punk", { soundVariant: "Crushed Kit" }),
      member("bass-bug", "rock-punk", { soundVariant: "Square Crawl" }),
      member("guitar-mantis", "rock-punk", { phraseShape: "burst" }),
      member("organ-cicada", "rock-punk", { phraseShape: "gradual" }),
    ],
  },
  {
    id: "midnight-jazz",
    label: "午夜甲壳乐团",
    labelEn: "MIDNIGHT JAZZ",
    tagline: "钢琴与贝斯建立和声语境，萨克斯和单簧管轮流回应。",
    accent: "#5FA8A0",
    creatures: [
      member("drum-bug", "bebop", { timeFeel: "swing" }),
      member("bass-bug", "bebop", { timeFeel: "swing", phraseShape: "long-lines" }),
      member("piano-spider", "bebop", { timeFeel: "swing" }),
      member("sax-beetle", "bebop", { phraseShape: "long-lines" }),
      member("clarinet-weevil", "bebop", { phraseShape: "short-fragments" }),
    ],
  },
  {
    id: "neon-house",
    label: "霓虹温室",
    labelEn: "NEON GREENHOUSE",
    tagline: "四拍地基、风琴反拍、键击琶音与长笛空气层。",
    accent: "#8FA653",
    creatures: [
      member("drum-bug", "rock-punk", { timeFeel: "on-beat" }),
      member("bass-bug", "rock-punk", { rhythmStructure: "repetitive" }),
      member("organ-cicada", "bebop", { rhythmStructure: "syncopated" }),
      member("mallet-firefly", "bebop", { phraseShape: "gradual" }),
      member("flute-moth", "bebop", { phraseShape: "sparse" }),
    ],
  },
  {
    id: "brass-relay",
    label: "铜管接力",
    labelEn: "BRASS RELAY",
    tagline: "小号发起短促信号，长号回答，弦乐蛾群维持长线。",
    accent: "#F08A2E",
    creatures: [
      member("percussion-ant", "rock-punk", { soundVariant: "Metallic Tick" }),
      member("bass-bug", "rock-punk"),
      member("trumpet-firebug", "bebop", { phraseShape: "burst" }),
      member("trombone-stag", "bebop", { phraseShape: "short-fragments" }),
      member("string-moth", "bebop", { phraseShape: "gradual" }),
    ],
  },
] as const;
