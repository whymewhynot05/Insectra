/* ============================================================
   sprites.ts — 四物种 16×16 像素 sprite（jam-stage.md §3.2 / design.md §10）
   调色板数组渲染（代码绘制，禁生成图片）。
   spriteSeed 决定体色与细节变体；渲染结果缓存为离屏 canvas。
   图例：  . 透明   O 暗部描边   B 体色   b 体色暗部
           S 物种色 E 眼睛      W 高光
   ============================================================ */

import type { Species } from "@/engine/types";
import type { CreatureDefinitionId } from "@/content/types";

export const SPRITE_SIZE = 16;

export const SPECIES_HEX: Record<Species, string> = {
  drum: "#E05A3A",
  bass: "#E8A33A",
  chord: "#8FA653",
  lead: "#5FA8A0",
};

/* 体色变体（cream 系，seed 决定） */
const BODY_VARIANTS = ["#EFE3CE", "#E7D5B6", "#DEC7A0", "#F2E7D2"];
const SHADE_VARIANTS = ["#C7B292", "#BFA681", "#B39A72", "#CDB995"];
const OUTLINE = "#241A10";
const EYE = "#120D09";
const GLINT = "#FFF7E8";

/* ---------- 16×16 网格（每物种 2 帧：待机循环 / 步行微变） ---------- */

function norm(rows: string[]): string[] {
  return rows.map((r) => (r + ".".repeat(SPRITE_SIZE)).slice(0, SPRITE_SIZE));
}

/* Drum Bug —— 矮胖甲虫：圆腹同心圆鼓面（S 外环 / O 环 / W 鼓皮），
   两根触角 = 鼓槌（S 槌头），四短腿。 */
const DRUM_A = norm([
  "................",
  "..S..........S..",
  "..O..........O..",
  "...O........O...",
  "...OOOOOOOOOO...",
  "..OEBBBBBBBBEO..",
  "..OBBBBBBBBBBO..",
  ".OBBBSSSSSSBBBO.",
  ".OBSSOOOOOOSSBO.",
  ".OBSOWWWWWWOSBO.",
  ".OBSOWWWWWWOSBO.",
  ".OBSSOOOOOOSSBO.",
  ".OBBBSSSSSSBBBO.",
  "...OBBBBBBBBO...",
  "...OO......OO...",
  "...OO......OO...",
]);
const DRUM_B = norm([
  "................",
  ".S............S.",
  "..O..........O..",
  "..O..........O..",
  "...OOOOOOOOOO...",
  "..OEBBBBBBBBEO..",
  "..OBBBBBBBBBBO..",
  ".OBBBSSSSSSBBBO.",
  ".OBSSOOOOOOSSBO.",
  ".OBSOWWWWWWOSBO.",
  ".OBSOWWWWWWOSBO.",
  ".OBSSOOOOOOSSBO.",
  ".OBBBSSSSSSBBBO.",
  "...OBBBBBBBBO...",
  "....OO....OO....",
  "....OO....OO....",
]);

/* Bass Bug —— 低趴长条毛虫（宽 14、高 8）：单只大眼（右侧为头），
   尾部小方块音叉（S 叉尖），背部 S 条纹；B 帧条纹蠕动 1px。 */
const BASS_A = norm([
  "................",
  "................",
  "................",
  "................",
  "S...............",
  "O...............",
  "OOOOOOOOOOOOOO..",
  "OBSBBSBBSBWBEO..",
  "OBBSBBSBBWBBEO..",
  "OBSBBSBBSBWBEO..",
  "OOOOOOOOOOOOOO..",
  ".OO...OO...OO...",
  "................",
  "................",
  "................",
  "................",
]);
const BASS_B = norm([
  "................",
  "................",
  "................",
  "................",
  ".S..............",
  ".O..............",
  "OOOOOOOOOOOOOO..",
  "OSBBSBBSBBWBEO..",
  "OBBSBBSBWBEBO...",
  "OSBBSBBSBBWBEO..",
  "OOOOOOOOOOOOOO..",
  "..OO...OO...OO..",
  "................",
  "................",
  "................",
  "................",
]);

/* Chord Bug —— 圆胖蛾：两片翼板（S 内纹）缓慢开合，
   头顶三点和弦印记（S）。B 帧翼板内收 1px。 */
const CHORD_A = norm([
  "................",
  ".....S..S..S....",
  ".....OOOOOOO....",
  "....OBBBBBBBO...",
  "...OOBBEBBBOO...",
  "..OSOOBBBBBOSO..",
  "..OSOSOBBBOSO...",
  "..OSOOBBBBBOSO..",
  "..OSOSOBBBOSO..",
  "..OSOOBBBBBOSO..",
  "..OSOSOBBBOSO..",
  "...OOOBBBBOOO...",
  "....OBBBBBBBO...",
  ".....OOOOOOO....",
  "....O.O...O.O...",
  "................",
]);
const CHORD_B = norm([
  "................",
  ".....S..S..S....",
  ".....OOOOOOO....",
  "....OBBBBBBBO...",
  "....OBBEBBBOO...",
  "....SOBBBBBOSO..",
  "....SSOBBBOSO...",
  "....SOBBBBBOSO..",
  "....SSOBBBOSO...",
  "....SOBBBBBOSO..",
  "....SOBBBBBOSO..",
  "....OOOBBBBOO...",
  "....OBBBBBBBO...",
  ".....OOOOOOO....",
  "....O.O...O.O...",
  "................",
]);

/* Lead Bug —— 瘦高蜻蜓/螳螂：大头针眼，尾部尖刺天线（S），
   双翅（S）高频抖动；B 帧翅下移 1px。 */
const LEAD_A = norm([
  "................",
  ".....OOOOOO.....",
  "....OEBBBBEO....",
  "....OBBBBBBO....",
  ".....OOBBOO.....",
  "..SS..OBBO..SS..",
  "...SSS.OBBOSS...",
  ".......OBBO.....",
  ".......OBBO.....",
  "....S..OBBO.S...",
  ".....SSOBOOS....",
  ".......OBO......",
  ".......OBO......",
  ".......OOS......",
  "........O.......",
  "................",
]);
const LEAD_B = norm([
  "................",
  ".....OOOOOO.....",
  "....OEBBBBEO....",
  "....OBBBBBBO....",
  ".....OOBBOO.....",
  ".......OBBO.....",
  "..SS...OBBOSS...",
  "...SSS.OBBOS....",
  ".......OBBO.....",
  ".......OBBO.....",
  "....S..OBOO.S...",
  ".....SSOBOOS....",
  ".......OBO......",
  ".......OOS......",
  "........O.......",
  "................",
]);

/* 新内容层视觉皮肤：仍使用同一 16×16 网格、同一调色板与两帧缓存协议。
   造型只表达身份，不参与音乐生成。 */
const GUITAR_MANTIS = norm([
  "....O......O....",
  "...OSO....OSO...",
  "....OO....OO....",
  "......OOOO......",
  ".....OEBBEO.....",
  "..OOOOBBBBOOOO..",
  ".OSSOOBBBBOOSSO.",
  "..OO..OBBO..OO..",
  "......OBBO......",
  ".....OOBBOO.....",
  "...OO..OBBO.OO..",
  "..O....OBBO...O.",
  ".......OBBO.....",
  ".......OBBO.....",
  "......OO..OO....",
  "................",
]);
const ORGAN_CICADA = norm([
  "......O..O......",
  ".....O....O.....",
  ".....OOOOOO.....",
  "....OEBBBBE0....".replace("0", "O"),
  "..SSOOBBBBOOSS..",
  ".SSSSOBBBBOSSSS.",
  ".SWSOBBBBBBOSWS.",
  "..SSOBBBBBBOSS..",
  "...OOBBBBBBOO...",
  ".....OBBBBO.....",
  ".....OBSBBO.....",
  ".....OBSBBO.....",
  ".....OBSBBO.....",
  ".....OO..OO.....",
  "....OO....OO....",
  "................",
]);
const PIANO_SPIDER = norm([
  "................",
  ".....OOOOOO.....",
  "....OEBBBBEO....",
  "....OBBBBBBO....",
  "..OOOBSSSSBOOO..",
  ".O...OBWBWBO..O.",
  "O....OBWBWBO...O",
  ".O...OBWBWBO..O.",
  "..OOOBBBBBBOOO..",
  ".O...OBBBBBBO..O",
  "O....OOBBBBOO..O",
  ".O..OO....OO..O.",
  "..OO........OO..",
  ".O............O.",
  "O..............O",
  "................",
]);
const SAX_BEETLE = norm([
  "....O......O....",
  ".....O....O.....",
  "....OOOOOOOO....",
  "...OEBBBBBBEO...",
  "...OBBSSSSBBO...",
  "..OOBBBBBBBBOO..",
  "..OBBBSSSSBBBO..",
  "..OBBBBBBBBBBO..",
  "..OBBBSSSSBBBO..",
  "..OOBBBBBBBBOO..",
  "....OBBBBBBO....",
  "....OOBBBBOO.S..",
  "...OO..OO..OSS..",
  "..OO........O...",
  "............S...",
  "................",
]);
const TRUMPET_FIREBUG = norm([
  "................",
  ".....O....O.....",
  "......O..O......",
  "....OOOOOOOO....",
  "...OEBBBBBBEO...",
  "...OBBSSSSBBO...",
  "..OOBBBBBBBBOOS.",
  "..OBBSSSSBBBOSS.",
  "..OBBBBBBBBBOSSS",
  "..OBBSSSSBBBOSS.",
  "..OOBBBBBBBBOOS.",
  "....OBBBBBBO....",
  "....OO....OO....",
  "...OO......OO...",
  "................",
  "................",
]);
const TROMBONE_STAG = norm([
  ".OO..........OO.",
  "O..O........O..O",
  "O...O......O...O",
  ".O..OOOOOOOO..O.",
  "..OOEBBBBBBEOO..",
  "...OBBBBBBBBO...",
  "..OOBBSSSSBBOO..",
  "..OBBBBBBBBBBO..",
  "..OBBSSSSSSBBO..",
  "..OBBBBBBBBBBO..",
  "..OOBBBBBBBBOO..",
  "....OBBBBBBO....",
  "....OO....OO....",
  "...OO......OO...",
  "................",
  "................",
]);
const CLARINET_WEEVIL = norm([
  "................",
  "....O.......O...",
  ".....O.....O....",
  "....OOOOOOOO....",
  "...OEBBBBBBEO...",
  "...OBBBBBBBBO...",
  "..OOBBSSSSBBOO..",
  "..OBBBBBBBBBBO...",
  "..OBBBBBBBBBBOOSS",
  "..OBBSSSSBBBBOOS.",
  "..OOBBBBBBBBOO...",
  "....OBBBBBBO.....",
  "....OO....OO.....",
  "...OO......OO....",
  "................",
  "................",
]);
const FLUTE_MOTH = norm([
  "......O..O......",
  ".....O....O.....",
  ".....OOOOOO.....",
  "....OEBBBBE0....".replace("0", "O"),
  "..SSOOBBBBOOSS..",
  ".SWSOOBBBBOOSWS.",
  "SSSSSOBBBOSSSSSS",
  ".SSSSOBBBOSSSSS.",
  "..SSSOBBBOSSSS..",
  "...SSOBBBOSS....",
  ".....OBBBO......",
  ".....OBBBO......",
  "......OBO.......",
  "......OSO.......",
  ".......S........",
  "................",
]);
const MALLET_FIREFLY = norm([
  "..S..........S..",
  "..O..........O..",
  "...O........O...",
  "....OOOOOOOO....",
  "...OEBBBBBBEO...",
  "...OBBBBBBBBO...",
  "..OOBBSSSSBBOO..",
  "..OBBBBBBBBBBO..",
  "..OBBSSSSSSBBO..",
  "..OBSSWWWWSSBO..",
  "..OBSSWWWWSSBO..",
  "...OBSSSSSSBO...",
  "....OBBBBBBO....",
  "....OO....OO....",
  "...OO......OO...",
  "................",
]);
const STRING_MOTH = norm([
  "......O..O......",
  ".....O....O.....",
  ".....OOOOOO.....",
  "....OEBBBBE0....".replace("0", "O"),
  "..SSOOBBBBOOSS..",
  ".SWSOBBBBBBOSWS.",
  "SSSSOBBSBBOOSSSS",
  "SWSOBBBSBBBOOSWS",
  "SSSSOBBSBBOOSSSS",
  ".SWSOBBBBBBOSWS.",
  "..SSOOBBBBOOSS..",
  ".....OBBBBO.....",
  ".....OOSSOO.....",
  "......OSO.......",
  ".......S........",
  "................",
]);
const PERCUSSION_ANT = norm([
  "....O......O....",
  ".....O....O.....",
  ".....OOOOOO.....",
  "....OEBBBBE0....".replace("0", "O"),
  ".....OBBBBO.....",
  "..O..OOSSOO..O..",
  "...OOOBBBBOOO...",
  ".....OBBBBO.....",
  "..O..OOSSOO..O..",
  "...OOOBBBBOOO...",
  ".....OBBBBO.....",
  "..O..OOSSOO..O..",
  "...OOOBBBBOOO...",
  "....OO....OO....",
  "...OO......OO...",
  "................",
]);

const GRIDS: Record<string, [string[], string[]]> = {
  drum: [DRUM_A, DRUM_B],
  bass: [BASS_A, BASS_B],
  chord: [CHORD_A, CHORD_B],
  lead: [LEAD_A, LEAD_B],
  "drum-bug": [DRUM_A, DRUM_B],
  "bass-bug": [BASS_A, BASS_B],
  "guitar-mantis": [GUITAR_MANTIS, GUITAR_MANTIS],
  "organ-cicada": [ORGAN_CICADA, ORGAN_CICADA],
  "piano-spider": [PIANO_SPIDER, PIANO_SPIDER],
  "sax-beetle": [SAX_BEETLE, SAX_BEETLE],
  "trumpet-firebug": [TRUMPET_FIREBUG, TRUMPET_FIREBUG],
  "trombone-stag": [TROMBONE_STAG, TROMBONE_STAG],
  "clarinet-weevil": [CLARINET_WEEVIL, CLARINET_WEEVIL],
  "flute-moth": [FLUTE_MOTH, FLUTE_MOTH],
  "mallet-firefly": [MALLET_FIREFLY, MALLET_FIREFLY],
  "string-moth": [STRING_MOTH, STRING_MOTH],
  "percussion-ant": [PERCUSSION_ANT, PERCUSSION_ANT],
};

export type AppearanceVariant = 0 | 1 | 2;
type PatchPixel = readonly [x: number, y: number, value: string];

/* 舞台强化型：保留虫种身份，但把乐器隐喻和外轮廓拉开。
   每个正式皮肤都有一组专属轮廓补丁，避免只做换色。 */
const EXPRESSIVE_PATCHES: Record<string, PatchPixel[]> = {
  drum: [[1, 1, "S"], [14, 1, "S"], [1, 2, "O"], [14, 2, "O"]],
  bass: [[0, 3, "S"], [1, 4, "O"], [0, 5, "O"], [14, 5, "S"]],
  chord: [[1, 5, "S"], [14, 5, "S"], [0, 6, "O"], [15, 6, "O"]],
  lead: [[1, 4, "S"], [14, 4, "S"], [0, 5, "O"], [15, 5, "O"]],
  "drum-bug": [[1, 0, "S"], [14, 0, "S"], [1, 1, "O"], [14, 1, "O"]],
  "bass-bug": [[0, 3, "S"], [1, 4, "O"], [0, 5, "O"], [14, 5, "S"], [15, 4, "S"]],
  "guitar-mantis": [[0, 4, "S"], [15, 4, "S"], [1, 5, "O"], [14, 5, "O"], [2, 11, "S"], [13, 11, "S"]],
  "organ-cicada": [[0, 5, "S"], [15, 5, "S"], [0, 6, "W"], [15, 6, "W"], [6, 13, "S"], [9, 13, "S"]],
  "piano-spider": [[0, 3, "O"], [15, 3, "O"], [0, 12, "O"], [15, 12, "O"], [3, 4, "W"], [12, 4, "W"]],
  "sax-beetle": [[13, 10, "O"], [14, 10, "O"], [15, 9, "S"], [15, 10, "S"], [15, 11, "S"]],
  "trumpet-firebug": [[13, 6, "S"], [14, 5, "S"], [15, 4, "S"], [15, 10, "S"], [14, 9, "S"]],
  "trombone-stag": [[0, 0, "S"], [15, 0, "S"], [1, 3, "O"], [14, 3, "O"], [13, 8, "S"], [14, 8, "S"], [15, 8, "S"]],
  "clarinet-weevil": [[13, 7, "O"], [14, 7, "O"], [15, 7, "S"], [13, 8, "O"], [14, 8, "S"]],
  "flute-moth": [[0, 6, "W"], [15, 6, "W"], [1, 9, "S"], [14, 9, "S"], [6, 14, "S"], [9, 14, "S"]],
  "mallet-firefly": [[1, 0, "W"], [14, 0, "W"], [0, 1, "S"], [15, 1, "S"], [4, 10, "W"], [11, 10, "W"]],
  "string-moth": [[0, 5, "S"], [15, 5, "S"], [0, 9, "W"], [15, 9, "W"], [6, 14, "S"], [9, 14, "S"]],
  "percussion-ant": [[1, 4, "S"], [14, 4, "S"], [0, 5, "O"], [15, 5, "O"], [1, 11, "S"], [14, 11, "S"]],
};

const EXPRESSIVE_AXIS: Record<string, "x" | "y" | "both"> = {
  drum: "x",
  bass: "x",
  chord: "both",
  lead: "y",
  "drum-bug": "x",
  "bass-bug": "x",
  "guitar-mantis": "y",
  "organ-cicada": "x",
  "piano-spider": "x",
  "sax-beetle": "x",
  "trumpet-firebug": "x",
  "trombone-stag": "x",
  "clarinet-weevil": "y",
  "flute-moth": "x",
  "mallet-firefly": "y",
  "string-moth": "x",
  "percussion-ant": "x",
};

/* 抽象舒适型：不画眼睛、触角、足部或节肢结构。
   每个虫子变为独立的 8×8 音乐图腾，保留身份色与像素节奏。 */
const ABSTRACT_GLYPHS: Record<string, string[]> = {
  drum: ["..OO....", ".OSSO...", "OSWWSSO.", "OSWWSOO.", "OSSSSSO.", ".OOOO...", "..SS....", "........"],
  bass: ["........", "OO......", "OSSSSO..", "...OSSO.", ".SSSO...", "OSSO....", "OO......", "........"],
  chord: ["..O.O...", ".OSOSO..", "OSSSSSO.", "OSWWSOO.", "OSSSSSO.", ".OSOSO..", "..O.O...", "........"],
  lead: ["...S....", "..OSO...", ".OSSSO..", "OSWWSOO.", "..OSO...", "..OSO...", "...S....", "........"],
  "drum-bug": [".OOOO...", "OSSSSO..", "OSOWSO..", "OSWWOO..", "OSOWSO..", "OSSSSO..", ".OOOO...", "........"],
  "bass-bug": ["........", "O.......", "OSSSSO..", "...OSSO.", ".SSSO...", "OSSO....", "O.......", "........"],
  "guitar-mantis": ["O.....O.", ".O...O..", "..OSO...", "...S....", "..OSO...", ".O...O..", "O.....O.", "........"],
  "organ-cicada": ["O.O.O.O.", "OSOSOSO.", "OSOSOSO.", "OSOSOSO.", "OSWSWSO.", "OSSSSSO.", ".OOOO...", "........"],
  "piano-spider": ["OOOOOOOO", "OSWSWSWO", "OSWSWSWO", "OSSSSSSO", "OWSWSWSO", "OSSSSSSO", "OOOOOOOO", "........"],
  "sax-beetle": ["..OOOO..", ".OSSSSO.", ".OS.....", ".OSSSO..", "....OSO.", ".SSSOSO.", ".OOOOO..", "........"],
  "trumpet-firebug": ["........", "OOO.....", "OSSSSSO.", "OWSSSSSO", "OSSSSSO.", "OOO.....", "........", "........"],
  "trombone-stag": ["........", "OOOOOOO.", "OSSSSSSO", "OWSSSSSO", "OSSSSSSO", "OOOOOOO.", "......S.", "........"],
  "clarinet-weevil": ["...OO...", "..OSO...", "..OSO...", "..OWO...", "..OSO...", ".OSSSO..", ".OOOO...", "........"],
  "flute-moth": ["........", "OOOOOOOO", "OSSSSWSO", "OOSSSSSO", "OOOOOOOO", ".....S..", "........", "........"],
  "mallet-firefly": ["O......O", ".O....O.", "..O..O..", "...SS...", "..OSSO..", ".OSWWSO.", "..OOOO..", "........"],
  "string-moth": ["O..O..O.", ".OO.OO..", "..OSO...", ".OSSSO..", "..OSO...", ".OO.OO..", "O..O..O.", "........"],
  "percussion-ant": ["O.O.O.O.", ".S.S.S..", "O.O.O.O.", ".S.W.S..", "O.O.O.O.", ".S.S.S..", "O.O.O.O.", "........"],
};

function patchGrid(base: string[], patches: PatchPixel[]): string[] {
  const rows = base.map((row) => row.split(""));
  for (const [x, y, value] of patches) {
    if (x >= 0 && x < SPRITE_SIZE && y >= 0 && y < SPRITE_SIZE) {
      rows[y][x] = value;
    }
  }
  return rows.map((row) => row.join(""));
}

function expandGrid(
  base: string[],
  axis: "x" | "y" | "both"
): string[] {
  const source = base.map((row) => row.split(""));
  const rows = base.map((row) => row.split(""));
  for (let y = 0; y < SPRITE_SIZE; y++) {
    for (let x = 0; x < SPRITE_SIZE; x++) {
      const value = source[y]?.[x] ?? ".";
      if (value === ".") continue;
      const expanded = value === "E" ? "O" : value;
      const offsets =
        axis === "x"
          ? [[-1, 0], [1, 0]]
          : axis === "y"
            ? [[0, -1], [0, 1]]
            : [[-1, 0], [1, 0], [0, -1], [0, 1]];
      for (const [dx, dy] of offsets) {
        const nx = x + dx;
        const ny = y + dy;
        if (
          nx >= 0 &&
          nx < SPRITE_SIZE &&
          ny >= 0 &&
          ny < SPRITE_SIZE &&
          source[ny][nx] === "."
        ) {
          rows[ny][nx] = expanded;
        }
      }
    }
  }
  return rows.map((row) => row.join(""));
}

function glyphGrid(gridId: string, species: Species): string[] {
  const glyph =
    ABSTRACT_GLYPHS[gridId] ??
    ABSTRACT_GLYPHS[species] ??
    ABSTRACT_GLYPHS.lead;
  const rows = Array.from({ length: SPRITE_SIZE }, () =>
    ".".repeat(SPRITE_SIZE).split("")
  );
  const targetSize = 12;
  for (let y = 0; y < targetSize; y++) {
    const sourceY = Math.min(7, Math.floor((y * 8) / targetSize));
    const source = (glyph[sourceY] ?? "").padEnd(8, ".").slice(0, 8);
    for (let x = 0; x < targetSize; x++) {
      const sourceX = Math.min(7, Math.floor((x * 8) / targetSize));
      rows[y + 2][x + 2] = source[sourceX];
    }
  }
  return rows.map((row) => row.join(""));
}

function appearanceGrid(
  gridId: string,
  species: Species,
  frame: 0 | 1,
  appearanceVariant: AppearanceVariant
): string[] {
  const base =
    GRIDS[gridId]?.[frame] ??
    GRIDS[species]?.[frame] ??
    GRIDS[species]?.[0] ??
    [];
  if (appearanceVariant === 2) return glyphGrid(gridId, species);
  if (appearanceVariant === 1) {
    const expanded = expandGrid(
      base,
      EXPRESSIVE_AXIS[gridId] ?? EXPRESSIVE_AXIS[species] ?? "x"
    );
    return patchGrid(
      expanded,
      EXPRESSIVE_PATCHES[gridId] ?? EXPRESSIVE_PATCHES[species] ?? []
    );
  }
  return base;
}

/* ---------- 调色板与渲染 ---------- */

export type SpriteMode = "normal" | "desat" | "flash";

type Rgb = [number, number, number];

function hexToRgb(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
}

function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

const cache = new Map<string, HTMLCanvasElement>();

/**
 * 取某物种某 seed 的 16×16 sprite 离屏 canvas。
 * @param frame 待机 2 帧循环（0/1）
 * @param mode  normal=全饱和；desat=背景虫降饱和；flash=打断闪白 1 帧
 * @param accent 自定义身份色（hex，覆盖物种色 S/高光 W；描边/眼睛对比逻辑不变）
 */
export function getSpriteCanvas(
  species: Species,
  spriteSeed: number,
  frame: 0 | 1,
  mode: SpriteMode = "normal",
  accent?: string,
  skinId?: CreatureDefinitionId | string,
  appearanceVariant: AppearanceVariant = 0
): HTMLCanvasElement {
  const bodyIdx = Math.abs(spriteSeed) % BODY_VARIANTS.length;
  const detail = (Math.abs(spriteSeed) >>> 3) % 2; // 细节变体：高光→物种色
  const accentHex = accent ?? SPECIES_HEX[species];
  const gridId = skinId ?? species;
  const key = `${gridId}|${bodyIdx}|${detail}|${frame}|${mode}|${accentHex}|${appearanceVariant}`;
  const hit = cache.get(key);
  if (hit) return hit;

  let palette: Record<string, Rgb>;
  if (mode === "flash") {
    const white = hexToRgb(GLINT);
    palette = { O: white, B: white, b: white, S: white, E: white, W: white };
  } else {
    palette = {
      O: hexToRgb(OUTLINE),
      B: hexToRgb(BODY_VARIANTS[bodyIdx]),
      b: hexToRgb(SHADE_VARIANTS[bodyIdx]),
      S: hexToRgb(accentHex),
      E: hexToRgb(EYE),
      W: hexToRgb(detail ? accentHex : GLINT),
    };
    if (mode === "desat") {
      // 背景虫：降饱和（整体向暖灰靠拢 55%）
      const gray = hexToRgb("#6B6257");
      for (const k of Object.keys(palette)) {
        palette[k] = mixRgb(palette[k], gray, 0.55);
      }
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = SPRITE_SIZE;
  canvas.height = SPRITE_SIZE;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(SPRITE_SIZE, SPRITE_SIZE);
  const grid = appearanceGrid(gridId, species, frame, appearanceVariant);
  for (let y = 0; y < SPRITE_SIZE; y++) {
    const row = grid[y] ?? "";
    for (let x = 0; x < SPRITE_SIZE; x++) {
      const ch = row.charAt(x);
      if (ch === "." || ch === " ") continue;
      const rgb = palette[ch] ?? palette.B;
      const i = (y * SPRITE_SIZE + x) * 4;
      img.data[i] = rgb[0];
      img.data[i + 1] = rgb[1];
      img.data[i + 2] = rgb[2];
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  cache.set(key, canvas);
  return canvas;
}
