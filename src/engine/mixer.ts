/* ============================================================
   mixer.ts — 每虫实时混音状态（§18 §20）
   Mixer Loudness ≠ Musical Influence：mixer 只影响可听性，
   不影响音乐生成；实际静音由音频层执行，引擎在快照中反映状态。
   ============================================================ */

import type { CreatureMixerPatch } from "./types";

export interface CreatureMixerState {
  creatureId: string;
  volumeDb: number;
  muted: boolean;
  soloed: boolean;
  pan: number;
  targetGain: number;
}

export function defaultMixer(creatureId: string): CreatureMixerState {
  return { creatureId, volumeDb: 0, muted: false, soloed: false, pan: 0, targetGain: 1 };
}

export function applyMixerPatch(
  state: CreatureMixerState,
  patch: CreatureMixerPatch
): void {
  if (patch.volumeDb !== undefined) {
    state.volumeDb = Math.max(-60, Math.min(12, patch.volumeDb));
    state.targetGain = Math.pow(10, state.volumeDb / 20);
  }
  if (patch.muted !== undefined) state.muted = patch.muted;
  if (patch.soloed !== undefined) state.soloed = patch.soloed;
}

/** 可听性辅助：静音 或（有他人 solo 且自己未 solo）=> 不可听 */
export function isAudible(state: CreatureMixerState, anySolo: boolean): boolean {
  return !state.muted && (!anySolo || state.soloed);
}
