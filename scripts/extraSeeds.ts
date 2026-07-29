// 非验收 seed 抽查：防止只修好 [7,1337,90210] 三个固定 seed
import { createJamEngine, BAND_PRESETS } from "../src/engine/index";
import type { CreaturePreset, JamEngineAPI, MusicalEvent } from "../src/engine/types";

const BARS = 128, BPB = 4, STEP = 0.25;

function mixedBand(): CreaturePreset[] {
  return BAND_PRESETS.mixed.creatures.map((c, i) => ({ ...c, id: `m${i}`, spriteSeed: 100 + i }));
}
function bigBand(): CreaturePreset[] {
  const mk = (i: number, p: Omit<CreaturePreset, "id" | "spriteSeed">): CreaturePreset => ({ ...p, id: `b${i}`, spriteSeed: 200 + i });
  return [
    mk(0, { name: "DRUM-01", species: "drum", soundVariant: "Crushed Kit", styleLanguage: "rock-punk", timeFeel: "on-beat", rhythmStructure: "repetitive", phraseShape: "dense", primaryInteraction: "persist", secondaryInteraction: "respond", environmentResistance: 0.4, baseInfluence: 0.5 }),
    mk(1, { name: "DRUM-02", species: "drum", soundVariant: "Metallic Tick", styleLanguage: "bebop", timeFeel: "swing", rhythmStructure: "triplet", phraseShape: "burst", primaryInteraction: "respond", secondaryInteraction: "interrupt", environmentResistance: 0.6, baseInfluence: 0.4 }),
    mk(2, { name: "BASS-01", species: "bass", soundVariant: "Acid Pulse", styleLanguage: "rock-punk", timeFeel: "behind", rhythmStructure: "repetitive", phraseShape: "dense", primaryInteraction: "follow", secondaryInteraction: "persist", environmentResistance: 0.3, baseInfluence: 0.6 }),
    mk(3, { name: "BASS-02", species: "bass", soundVariant: "Soft Mono", styleLanguage: "bebop", timeFeel: "swing", rhythmStructure: "syncopated", phraseShape: "long-lines", primaryInteraction: "imitate", secondaryInteraction: "follow", environmentResistance: 0.5, baseInfluence: 0.4 }),
    mk(4, { name: "CHORD-01", species: "chord", soundVariant: "Tape Pad", styleLanguage: "bebop", timeFeel: "behind", rhythmStructure: "cross-bar", phraseShape: "sparse", primaryInteraction: "leave-space", secondaryInteraction: "respond", environmentResistance: 0.2, baseInfluence: 0.3 }),
    mk(5, { name: "CHORD-02", species: "chord", soundVariant: "Pixel Guitar", styleLanguage: "rock-punk", timeFeel: "on-beat", rhythmStructure: "syncopated", phraseShape: "burst", primaryInteraction: "respond", secondaryInteraction: "imitate", environmentResistance: 0.35, baseInfluence: 0.3 }),
    mk(6, { name: "LEAD-01", species: "lead", soundVariant: "Glass FM", styleLanguage: "bebop", timeFeel: "ahead", rhythmStructure: "irregular-group", phraseShape: "short-fragments", primaryInteraction: "interrupt", secondaryInteraction: "imitate", environmentResistance: 0.7, baseInfluence: 0.6 }),
    mk(7, { name: "LEAD-02", species: "lead", soundVariant: "Thin Laser", styleLanguage: "bebop", timeFeel: "free-drift", rhythmStructure: "polyrhythmic", phraseShape: "long-lines", primaryInteraction: "contradict", secondaryInteraction: "respond", environmentResistance: 0.8, baseInfluence: 0.5 }),
  ];
}

function run(
  seed: number,
  band: CreaturePreset[],
  env: Parameters<JamEngineAPI["setEnvironment"]>[0]
): MusicalEvent[] {
  const eng = createJamEngine({ bpm: 120, timeSignature: [4, 4], seed });
  eng.setEnvironment(env);
  for (const c of band) eng.addCreature(c);
  const evs: MusicalEvent[] = [];
  for (let s = 0; s < Math.round((BARS * BPB) / STEP); s++) evs.push(...eng.advance(s * STEP).musicalEvents);
  return evs;
}

function check(tag: string, evs: MusicalEvent[]): string[] {
  const fails: string[] = [];
  // C9 重复
  const seen = new Set<string>();
  let dup = 0;
  for (const e of evs) { const k = `${e.creatureId}|${e.startBeat}|${e.midiNotes.join(",")}`; if (seen.has(k)) dup++; seen.add(k); }
  if (dup > 0) fails.push(`dup=${dup}`);
  // C6 孤立单音
  const bc = evs.filter((e) => e.role === "bass" || e.role === "chord");
  let iso = 0;
  for (const e of bc) { if (e.midiNotes.length !== 1) continue; if (!bc.some((o) => o !== e && o.creatureId === e.creatureId && Math.abs(o.startBeat - e.startBeat) <= 1 + 1e-9)) iso++; }
  const isoR = bc.length ? iso / bc.length : 0;
  if (isoR >= 0.1) fails.push(`isolated=${(isoR * 100).toFixed(1)}%`);
  // C7 lead 小节留白
  const leadIds = [...new Set(evs.filter((e) => e.role === "lead").map((e) => e.creatureId))];
  for (const id of leadIds) {
    let silent = 0;
    for (let b = 0; b < BARS; b++) if (!evs.some((e) => e.creatureId === id && Math.floor(e.startBeat / BPB) === b)) silent++;
    const r = silent / BARS;
    if (r < 0.2 || r > 0.7) fails.push(`lead ${id} silence=${(r * 100).toFixed(0)}%`);
  }
  return fails;
}

let anyFail = false;
for (const seed of [0, 1, 2, 42, 99, 2026]) {
  const f1 = check("S1", run(seed, mixedBand(), { stylePosition: 0.15, environmentMode: "fixed", complexity: 0.55, tension: 0.4 }));
  const f2 = check("S2", run(seed, bigBand(), { stylePosition: 0.85, environmentMode: "user-driven", complexity: 0.9, tension: 0.75, assimilationPressure: 0.7 }));
  const ok = f1.length + f2.length === 0;
  if (!ok) anyFail = true;
  console.log(`seed ${seed}: ${ok ? "PASS" : "FAIL"} ${[...f1.map(x=>"S1:"+x), ...f2.map(x=>"S2:"+x)].join("; ")}`);
}
process.exit(anyFail ? 1 : 0);
