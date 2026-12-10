# Audio event matrix

The local shared audio context is `src/components/audio/SoundProvider.tsx`; earlier event and licensing notes are in `docs/CHARACTER_AUDIO_PARITY.md` and `docs/MUSICAL_NAME_ANIMATION.md`.

| Event | Local path / rights basis | Verification boundary |
|---|---|---|
| Character tones / expression cues | Synthesized through shared AudioContext | Prior tests confirm scheduled playback; not a recording or timbral match. |
| Musical name / flute | Synthesized local notes | Prior Phase 7.1G interaction tests; no current reference waveform comparison. |
| Cassette music | Local track with CC BY 4.0 attribution | Playback and motion-linked gain sampled; preserve attribution. |
| Original reference music/SFX | Not bundled | Redistribution terms were not verified; intentionally excluded. |
| Camera/toy event sounds | Local effects as documented in source | Per-event loudness/timing and all object collisions not measured this phase. |

No reference owner private backend or audio resource was used. Browser `AudioContext` state alone is not considered proof of acoustic parity.
