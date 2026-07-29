import type { Species } from "@/engine/types";

export interface MixerGainState {
  volumeDb?: number;
  muted?: boolean;
  arrangementGain?: number;
  safetyGain?: number;
}

export const MIXER_DB_RANGE = { min: -60, max: 12 } as const;

/**
 * Compatibility defaults for voices without a manifest calibration.
 * Current Web SoundFont voices use per-instrument referenceTrimDb values.
 */
export const WEB_SOUNDFONT_REFERENCE_TRIM_DB: Readonly<Record<Species, number>> = {
  drum: 0,
  bass: 0,
  chord: 0,
  lead: 0,
};

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function dbToLinear(db: number): number {
  return Math.pow(10, clamp(db, MIXER_DB_RANGE.min, MIXER_DB_RANGE.max) / 20);
}

/** 8-BIT 与真实音色共用的最终用户 mixer 公式。 */
export function computeMixerGain(state: MixerGainState): number {
  if (state.muted) return 0;
  const userGain = dbToLinear(state.volumeDb ?? 0);
  const arrangementGain = clamp(state.arrangementGain ?? 1, 0, 2);
  const safetyGain = clamp(state.safetyGain ?? 1, 0, 1);
  return userGain * arrangementGain * safetyGain;
}

/** CC7 的 100 作为统一电平基准，保留 MIDI 的 27% 峰值余量。 */
export function gainToMidiVolume(gain: number): number {
  return Math.round(clamp(gain * 100, 0, 127));
}
