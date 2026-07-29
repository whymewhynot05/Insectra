# Optional SoundFont pack

Insectra's Git repository intentionally excludes `.sf2` and `.sf3` binaries.
This keeps clones small and prevents the 219 MB drum library from exceeding
GitHub's per-file Git limit.

The application remains usable without these files: unavailable realistic
voices fall back to registered browser synthesis or General MIDI alternatives.

## Install from the GitHub Release

1. Open the repository's **Releases** page.
2. Download `insectra-soundfonts-v1.zip` from the `soundfonts-v1` release.
3. Verify the archive against `SHA256SUMS.txt`.
4. Extract it at the repository root. The resulting files must be under:

```text
public/soundfonts/
├── generaluser-gs.sf2
└── packs/
    ├── clarinet.sf2
    ├── drawbar-organ.sf2
    ├── finger-bass.sf2
    ├── jazz-guitar-small.sf2
    ├── muldjord-kit.sf2
    └── tenor-sax-small.sf2
```

Then run:

```bash
npm run verify:v5
npm run dev
```

## Licensing

The archive contains assets under multiple licenses; it is not covered by the
project's Apache-2.0 code license. Read `THIRD_PARTY_SOUNDS.md` before
redistributing or modifying the pack. In particular, MuldjordKit requires
attribution under CC BY 4.0.

The release archive includes the attribution file and checksums. Windows
`gm.dls` is not part of the pack and must never be copied into the repository or
release.
