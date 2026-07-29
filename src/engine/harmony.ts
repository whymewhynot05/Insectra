/* ============================================================
   harmony.ts — 和声环境（§8 / 任务约束）
   Rock/Punk: I–bVII–IV 类 vamp，和声漂移慢。
   Bebop:     IIm7–V7–Imaj7 类进行 + 延伸音与半音趋近。
   全部用相对 C 的半音数表示，确定性：只依赖 bar 序号与 stylePosition。
   ============================================================ */

export interface HarmonyContext {
  /** 当前和弦根音（相对 C 的半音偏移 0..11） */
  rootPc: number;
  /** 和弦音（pitch classes，bebop 含 7/9 延伸音） */
  chordTones: number[];
  /** 可用音阶（pitch classes） */
  scale: number[];
  /** 和弦名（调试 / 标签用） */
  label: string;
  /** 当前是否 bebop 进行 */
  bebop: boolean;
}

/** Rock/Punk vamp：4 小节循环 I–I–bVII–IV */
const ROCK_CYCLE: { rootPc: number; label: string }[] = [
  { rootPc: 0, label: "I" },
  { rootPc: 0, label: "I" },
  { rootPc: 10, label: "bVII" },
  { rootPc: 5, label: "IV" },
];

/** Bebop 进行：IIm7–V7–Imaj7–Imaj7，4 小节循环 */
const BEBOP_CYCLE: { rootPc: number; label: string; quality: "m7" | "7" | "maj7" }[] = [
  { rootPc: 2, label: "IIm7", quality: "m7" },
  { rootPc: 7, label: "V7", quality: "7" },
  { rootPc: 0, label: "Imaj7", quality: "maj7" },
  { rootPc: 0, label: "Imaj7", quality: "maj7" },
];

/** 音阶表（pitch class sets） */
const SCALES = {
  /** rock：dorian / 小调混合，适合 I–bVII–IV */
  rock: [0, 2, 3, 5, 7, 9, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  major: [0, 2, 4, 5, 7, 9, 11],
} as const;

function transposeScale(scale: readonly number[], rootPc: number): number[] {
  return scale.map((pc) => (pc + rootPc) % 12);
}

/**
 * 计算某小节的和声上下文。
 * stylePosition < 0.5 走 rock vamp，否则 bebop 进行；
 * harmonicMotion 低时每和弦停 2 小节（变化慢），高时逐小节变化。
 */
export function harmonyAt(
  bar: number,
  stylePosition: number,
  harmonicMotion: number
): HarmonyContext {
  const bebop = stylePosition >= 0.5;
  const holdBars = harmonicMotion < 0.35 ? 2 : 1;
  const idx = Math.floor(bar / holdBars) % 4;

  if (!bebop) {
    const c = ROCK_CYCLE[idx];
    const scale = transposeScale(SCALES.rock, c.rootPc);
    const chordTones = [c.rootPc, (c.rootPc + 3) % 12, (c.rootPc + 7) % 12];
    return { rootPc: c.rootPc, chordTones, scale, label: c.label, bebop: false };
  }

  const c = BEBOP_CYCLE[idx];
  const base =
    c.quality === "m7" ? SCALES.dorian : c.quality === "7" ? SCALES.mixolydian : SCALES.major;
  const scale = transposeScale(base, c.rootPc);
  const third = c.quality === "m7" ? 3 : 4;
  const seventh = c.quality === "maj7" ? 11 : 10;
  // 延伸音：7th + 9th
  const chordTones = [
    c.rootPc,
    (c.rootPc + third) % 12,
    (c.rootPc + 7) % 12,
    (c.rootPc + seventh) % 12,
    (c.rootPc + 14) % 12,
  ];
  return { rootPc: c.rootPc, chordTones, scale, label: c.label, bebop: true };
}

/** 把 pitch class 放到 base 附近并收进 [lo, hi] 音域 */
export function pcInRange(pc: number, base: number, lo: number, hi: number): number {
  let n = base - ((((base - pc) % 12) + 12) % 12);
  while (n < lo) n += 12;
  while (n > hi) n -= 12;
  return clamp(n, lo, hi);
}

export function clamp(n: number, lo: number, hi: number): number {
  return n < lo ? lo : n > hi ? hi : n;
}
