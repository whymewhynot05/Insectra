# Insectra

**Jam with a band of digital insects and capture ideas worth developing.**

Insectra is an open-source musical inspiration tool where a virtual band
generates, exchanges, and develops ideas with you. Choose a musical direction,
start the band, keep the moments that work, and continue in your DAW.

[中文说明](README.zh-CN.md) ·
[Live demo](https://insectra-pixel-jam.sharp-badge-4827.chatgpt.site) ·
[Contributing](CONTRIBUTING.md) ·
[SoundFont setup](docs/SOUNDFONTS.md)

> Status: **0.1.0 alpha.** The core jam, capture, deterministic seed, MIDI/WAV
> export, and browser audio paths work. APIs and saved state may still change.

## Generate, capture, develop

### Generate

Build a band and let its members produce connected material:

- drum grooves and fills;
- basslines and rhythmic hooks;
- chord vamps and comping patterns;
- riffs, lead motifs, and countermelodies;
- call-and-response and section changes.

The output is rule-driven rather than a bag of unrelated random notes. Every
voice shares the same groove, harmony, arrangement, and interaction context.

### Capture

- Export the most recent eight bars as per-creature or per-role MIDI.
- Export the current mix as a stereo WAV.
- Copy and restore the deterministic jam seed.
- Lock the current section or harmony while the rest of the band develops.

### Develop

MIDI export is the bridge from Insectra to a DAW. The project is intentionally
an idea partner, not a one-click song generator: edit the captured phrase,
change its instrument, arrange it, or play it with a real band.

## From jam to song

```text
Choose a mood
    ↓
Start the band
    ↓
Discover a moment
    ↓
Lock the section or harmony
    ↓
Export MIDI or WAV
    ↓
Continue in your DAW
```

## Why a virtual band?

Random MIDI can produce many notes without continuity. Insectra models
musicians with roles, phrase dialects, memory, and relationships. A bass voice
can follow the kick; a lead voice can answer another phrase; supporting voices
can leave space. Those relationships help generated ideas feel connected and
explainable.

## Meet the band

Insectra currently ships 13 creature definitions. Their visual identity is fun,
but their musical function comes first.

| Creature | Musical value |
| --- | --- |
| Drum Beetle | Groove, backbeat variation, and fills |
| Bass Beetle | Basslines locked to the rhythmic foundation |
| Percussion Ant | Syncopation and rhythmic ornament |
| Piano Spider | Voicings, comping, and chord rhythm |
| Organ Cicada | Harmony beds, vamps, and section lift |
| Guitar Mantis | Riffs, power-chord patterns, and rhythmic hooks |
| Sax Beetle | Lead motifs, melodic questions, and phrase endings |
| Trumpet Firebug | Accent hooks, short answers, and climactic phrases |
| Clarinet Weevil | Countermelody and soft responses |
| Flute Moth | Airy hooks and high-register contrast |
| Mallet Firefly | Arpeggios, repeating hooks, and minimal pulse |
| Trombone Stag | Mid-low responses and brass support |
| String Moth | Sustained color, swells, and background movement |

## Quick start

Requirements:

- Node.js 20 or newer
- npm

```bash
git clone https://github.com/whymewhynot05/Insectra.git
cd Insectra
npm ci
npm run dev
```

Open the URL printed by Vite. Browsers require a user gesture before audio can
start, so enter the jam before expecting playback.

The source repository works without the optional SoundFont pack by falling back
to the built-in synthesis path. For the full set of realistic instrument
voices, follow [the SoundFont installation guide](docs/SOUNDFONTS.md).

## Validation

```bash
npm run lint
npm run build
npm run verify:v5
```

`verify:v5` performs asset integrity checks when the optional SoundFonts are
installed. CI skips only those binary-file checks and still validates the
registries, MIDI bridge, UI contracts, audio routing, and fallback behavior.

## Architecture

```text
Jam Core (deterministic TypeScript)
    ├── timeline, harmony, groove, arrangement
    ├── musical roles, phrase dialects, interactions
    └── PerformanceEvent stream
            ↓
AudioBackend Router
    ├── browser synthesis
    ├── Web SoundFont
    └── Windows MIDI abstraction
```

Useful starting points:

- [`src/engine`](src/engine) — deterministic music and interaction engine
- [`src/content`](src/content) — creatures, voices, dialects, and presets
- [`src/audio`](src/audio) — scheduling, export, and audio backends
- [`verifier`](verifier) — executable acceptance checks
- [`docs/JAM_EVENT_UNIFIED_ARCHITECTURE_PLAN.md`](docs/JAM_EVENT_UNIFIED_ARCHITECTURE_PLAN.md)
  — planned unified jam-event architecture
- [`docs/OPEN_VOICE_WINDOWS_MIDI_PLAN.zh-CN.md`](docs/OPEN_VOICE_WINDOWS_MIDI_PLAN.zh-CN.md)
  — Chinese design notes for open voices and Windows MIDI

## Roadmap

The following direction is intentional but is not presented as complete:

- lock an individual phrase or motif;
- generate controlled variations such as simpler, busier, or reharmonized;
- pass an idea from one virtual musician to another;
- browse and compare a history of captured moments;
- save a complete jam document with engine version and locked motifs.

See the [issue tracker](https://github.com/whymewhynot05/Insectra/issues) for
work that is ready to discuss.

## Contributing

Musicians, sound designers, and developers are all welcome:

- musicians can contribute style presets, groove templates, harmonic
  vocabulary, and example seeds;
- sound designers can contribute redistributable voice packs and articulation
  profiles;
- developers can contribute generators, operators, verifiers, backends, and UI
  tools.

Please read [CONTRIBUTING.md](CONTRIBUTING.md) and
[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before opening a pull request.

## License and third-party sounds

Source code is licensed under the [Apache License 2.0](LICENSE).

SoundFont files are distributed separately and retain their own licenses.
Attribution, source URLs, checksums, and redistribution terms are documented in
[THIRD_PARTY_SOUNDS.md](THIRD_PARTY_SOUNDS.md). Windows `gm.dls` is never
copied or distributed by this project.
