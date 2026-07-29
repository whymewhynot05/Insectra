/* ============================================================
   timeline.ts — 全局音乐时间线（§6）
   内部统一 PPQ=96 tick；对外事件仍以 beat(float) 表示（契约不变）。
   所有明显变化量化到合法边界（小节 / 半小节）。
   ============================================================ */

export const PPQ = 96; // 四分音符 = 96 ticks
export const TICKS_16TH = PPQ / 4; // 十六分 = 24
export const TICKS_8TH_TRIPLET = PPQ / 3; // 八分三连音 = 32
/** 公共网格：16 分与三连音的最小公倍 = 1/12 beat = 8 ticks */
export const TICKS_GRID = PPQ / 12; // 8

export function beatsToTicks(beats: number): number {
  return Math.round(beats * PPQ);
}

export function ticksToBeats(ticks: number): number {
  return ticks / PPQ;
}

/** 吸附到 1/12 beat 公共网格 */
export function quantizeTicks(ticks: number): number {
  return Math.round(ticks / TICKS_GRID) * TICKS_GRID;
}

export function quantizeBeats(beats: number): number {
  return ticksToBeats(quantizeTicks(beatsToTicks(beats)));
}

/** 每小节拍数（支持 4/4、3/4、6/8 等） */
export function beatsPerBar(ts: [number, number]): number {
  return (ts[0] * 4) / ts[1];
}

export function barOfBeat(beat: number, bpb: number): number {
  return Math.floor(beat / bpb + 1e-9);
}

export function isBarBoundary(beat: number, bpb: number): boolean {
  return Math.abs(beat / bpb - Math.round(beat / bpb)) < 1e-9;
}

export interface MusicalTimeline {
  absoluteTick: number;
  bar: number;
  beat: number; // beat in bar (float)
  subdivision: number; // 16th index in bar
  sectionIndex: number;
  sectionBar: number;
  harmonyIndex: number;
  phraseCycle: number;
}
