import { createJamEngine, BAND_PRESETS } from "../src/engine/index";
import type { CreaturePreset, MusicalEvent } from "../src/engine/types";
const eng = createJamEngine({ bpm: 120, timeSignature: [4,4], seed: 7 });
BAND_PRESETS.mixed.creatures.forEach((c, i) =>
  eng.addCreature({ ...c, id: `m${i}`, name: `m${i}`, spriteSeed: i } as CreaturePreset)
);
const all: MusicalEvent[] = [];
for (let s = 0; s < 128 * 16; s++) {
  const f = eng.advance(s * 0.25);
  all.push(...f.musicalEvents);
}
const seen = new Map<string, number>();
for (const e of all) {
  const k = `${e.creatureId}|${e.startBeat}|${e.midiNotes.join(",")}`;
  seen.set(k, (seen.get(k) ?? 0) + 1);
}
let n = 0;
for (const [k, c] of seen) if (c > 1) { console.log("DUP", c, k); n++; }
console.log("total:", all.length, "dups:", n);
