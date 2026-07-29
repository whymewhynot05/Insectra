import { createJamEngine } from "../src/engine";
import { BAND_PRESETS, type CreaturePreset } from "../src/engine/types";
const eng = createJamEngine({ bpm: 96, timeSignature: [4,4], seed: 42 });
let id = 0;
for (const c of BAND_PRESETS.mixed.creatures.slice(0,2)) {
  eng.addCreature({ ...c, id: `X-0${++id}`, spriteSeed: 1000+id } as CreaturePreset);
}
for (let i = 0; i < 64; i++) eng.advance(i * 0.25);
const snap = eng.getSnapshot();
console.log(JSON.stringify(snap.creatures, null, 1).slice(0, 1500));
