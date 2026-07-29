/* ============================================================
   beat.ts — 节拍读数格式化（纯函数，可单测）
   引擎按 16 分步进，beatInBar 以**四分音符**为单位（浮点）：
   6/8 时 beatsPerBar = 3（四分），但显示拍是八分音符 1..6。
   显示规则：显示拍单位 = 拍号分母单位
     displayBeat = floor(beatInBar * 分母 / 4) + 1，钳制 1..分子
     4/4 → 1..4（每显示拍 4 个 16 分）
     3/4 → 1..3（每显示拍 4 个 16 分）
     6/8 → 1..6（每显示拍 2 个 16 分）
   ============================================================ */

const EPS = 1e-9;

/** 拍号分子（每小节显示拍数），防御性取整 */
function numeratorOf(timeSignature: [number, number]): number {
  return Math.max(1, Math.round(timeSignature[0]));
}

/** 拍号分母（显示拍单位：4=四分音符，8=八分音符），防御性取整 */
function denominatorOf(timeSignature: [number, number]): number {
  return Math.max(1, Math.round(timeSignature[1]));
}

/** 浮点 beatInBar（四分音符单位）→ 整数显示拍（1-based，钳制 1..拍号分子） */
export function integerBeat(beatInBar: number, timeSignature: [number, number]): number {
  const beats = numeratorOf(timeSignature);
  const den = denominatorOf(timeSignature);
  const safe = Number.isFinite(beatInBar) ? beatInBar : 0;
  const b = Math.floor((Math.max(0, safe) * den) / 4 + EPS) + 1;
  return Math.min(beats, Math.max(1, b));
}

/** `6/8` 形式的整数拍标签（任意浮点输入输出都是整数显示拍） */
export function formatBeatLabel(beatInBar: number, timeSignature: [number, number]): string {
  return `${integerBeat(beatInBar, timeSignature)}/${numeratorOf(timeSignature)}`;
}

/** 完整 BAR:BEAT 读数，如 `BAR 167 · 3/4`、`BAR 003 · 6/8` */
export function formatBarBeatLabel(
  bar: number,
  beatInBar: number,
  timeSignature: [number, number]
): string {
  return `BAR ${String(Math.max(0, Math.floor(bar))).padStart(3, "0")} · ${formatBeatLabel(beatInBar, timeSignature)}`;
}

/** 每个显示拍内的 16 分格数（/4 → 4 格，/8 → 2 格），供像素点指示渲染数量 */
export function subdivCount(denominator: number): number {
  return Math.max(1, Math.round(16 / Math.max(1, Math.round(denominator))));
}

/** 当前显示拍内的 16 分位置（0..subdivCount-1），像素点指示用（数字不随 16 分跳） */
export function subdivIndex(beatInBar: number, denominator = 4): number {
  const den = Math.max(1, Math.round(denominator));
  const count = subdivCount(den);
  const beatSize = 4 / den; // 一个显示拍 = 4/den 个四分音符
  const safe = Number.isFinite(beatInBar) ? Math.max(0, beatInBar) : 0;
  const displayIdx = Math.floor(safe / beatSize + EPS);
  const posInDisplayBeat = safe - displayIdx * beatSize;
  // 每格 = 一个 16 分音符 = 0.25 个四分音符
  const idx = Math.floor(posInDisplayBeat * 4 + EPS);
  return Math.min(count - 1, Math.max(0, idx));
}
