import type { PhraseDialect } from "@/content/types";

const base = (
  id: string,
  register: [number, number],
  rhythmOperators: string[],
  pitchOperators: string[],
  articulationOperators: string[],
  density = 0.5,
  restBias = 0.3
): PhraseDialect => ({
  id,
  rhythmOperators,
  pitchOperators,
  articulationOperators,
  register,
  phrasePolicy: {
    minBars: 1,
    maxBars: 4,
    density,
    restBias,
    motifRetention: 0.65,
    mutationLimit: 1,
  },
});

export const PHRASE_DIALECTS: readonly PhraseDialect[] = [
  base("groove-drums", [35, 81], ["backbeat", "open-slot"], ["kit-map"], ["accent"], 0.72, 0.12),
  base("walking-bass", [28, 55], ["pulse", "syncopation"], ["root-guide-tone"], ["legato"], 0.58, 0.18),
  base("rock-guitar", [40, 76], ["chug", "riff", "offbeat-comp"], ["power-chord", "pentatonic"], ["staccato", "accent"], 0.62, 0.2),
  base("drawbar-comp", [48, 84], ["long-bed", "offbeat-stab"], ["voice-leading", "common-tone"], ["swell", "legato"], 0.42, 0.28),
  base("piano-comp", [36, 96], ["shell-comp", "octave-riff"], ["guide-tone", "chord-tone"], ["accent", "staccato"], 0.5, 0.25),
  base("bebop-reed", [50, 88], ["syncopation", "breath-gap"], ["chromatic-approach", "motif-transform"], ["fall", "scoop"], 0.5, 0.38),
  base("brass-accent", [52, 86], ["short-hit", "handoff"], ["chord-tone", "upper-extension"], ["accent", "fall"], 0.36, 0.5),
  base("low-brass", [38, 70], ["long-answer", "brass-bed"], ["descending-line", "avoid-bass"], ["legato", "swell"], 0.35, 0.42),
  base("light-reed", [50, 88], ["light-response", "space"], ["diatonic-line", "counterpoint"], ["legato"], 0.38, 0.48),
  base("air-lead", [60, 96], ["long-breath", "sparse-ornament"], ["ascending-ornament", "avoid-lead"], ["legato", "swell"], 0.3, 0.58),
  base("mallet-pulse", [48, 96], ["groove-lock", "arpeggio"], ["chord-tone", "repeating-cell"], ["staccato"], 0.55, 0.24),
  base("string-swell", [36, 88], ["long-bed", "section-swell"], ["common-tone", "slow-voice-leading"], ["swell", "legato"], 0.28, 0.4),
  base("aux-percussion", [35, 81], ["open-slot", "offbeat"], ["kit-map"], ["accent"], 0.4, 0.35),
] as const;

export const PHRASE_DIALECT_BY_ID = new Map(
  PHRASE_DIALECTS.map((dialect) => [dialect.id, dialect])
);

