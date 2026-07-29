# Contributing to Insectra

Thank you for helping musicians find ideas worth developing. Contributions from
musicians, sound designers, visual designers, testers, and developers are
welcome.

## Before you start

- Search existing issues before opening a new one.
- Use an issue to discuss large features, new engine concepts, file-format
  changes, or bundled audio assets before implementation.
- Never submit audio, samples, fonts, or artwork unless you can document their
  source and redistribution license.
- Keep generated music deterministic: the same engine version, seed, band, and
  tonal context must produce the same musical event stream.

## Development setup

```bash
npm ci
npm run dev
```

Node.js 20 or newer is required. The optional SoundFont pack is not required for
UI or engine development; see `docs/SOUNDFONTS.md` when testing realistic
instrument voices.

## Quality checks

Run these checks before opening a pull request:

```bash
npm run lint
npm run build
npm run verify:v5
```

If SoundFonts are not installed, use the same source-only verifier mode as CI:

```bash
INSECTRA_ALLOW_MISSING_SOUNDFONTS=1 npm run verify:v5
```

On PowerShell:

```powershell
$env:INSECTRA_ALLOW_MISSING_SOUNDFONTS = "1"
npm.cmd run verify:v5
```

## Contribution paths

### Musicians

Style presets, groove templates, chord vocabulary, phrase dialects, reference
bands, and reproducible example seeds are useful contributions. Explain the
musical intent and include a deterministic seed when possible.

### Sound designers

Voice packs and mappings must include:

- original source URL;
- author or recording credit;
- exact license identifier and license text or URL;
- whether attribution is required;
- SHA-256 checksum;
- confirmation that redistribution and modification are permitted.

Large binary audio files belong in release assets, not Git history.

### Developers

Keep the boundaries explicit:

- the Jam Core must not import browser audio or platform APIs;
- voices and visual skins belong in content registries;
- audio differences belong behind `AudioBackend`;
- new creatures should reuse roles and phrase dialect machinery instead of
  introducing species-specific branches into the core.

## Pull requests

Keep each pull request focused. Describe:

- what changed and why;
- user or developer impact;
- validation performed;
- licensing or attribution changes;
- screenshots or audio examples when the UI or sound changed.

By submitting a contribution, you agree that it may be distributed under the
project's Apache-2.0 license and that you have the right to submit it.
