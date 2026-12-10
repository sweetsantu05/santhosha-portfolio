# Character audio parity

## What was verified

The reference probe found Web Audio oscillator/buffer-source activity during toy, flute, and name interactions. It does not identify a licensed speech recording or establish the original timbre, syllable mapping, or mix. Previously supplied screenshots verify selected lines and expressions; they do not establish an exhaustive source dialogue catalogue.

## Local audio behavior

The existing `SoundProvider` remains the single AudioContext owner. It now adds short triangle-wave syllable cues when a visible footer character displays dialogue, plus small synthesized sleepy/wake expression cues. A new line cancels the previous speech oscillators. The global mute preference gates Web Audio cues and the global music element; the saved volume sets speech/music level. Music is not auto-started. The recorded source audio was not copied because its redistribution rights are unverified.

Flute and name melodies also use this shared context. The name action pauses the separate Local Forecast track to prevent song overlap. Cassette movement automation uses the same context and smooth gain ramps. A zero saved volume is supported without invalid exponential AudioParam targets.

## Dialogue and expression inventory

The local data registry contains 12 toy-specific dialogue entries; the tripod has no configured line. Additional locally handled contexts include the supplied greeting, eight-poke reaction, theme reaction, idle copy, sleep/wake copy, and the existing tickle interaction. These are implementation entries, not a claim that every phrase or trigger is source-authentic. The broader inventory with evidence notes is in `CHARACTER_REACTION_INVENTORY.md` and `TOY_INTERACTION_MATRIX.md`.

Local expression vocabulary is neutral, happy, curious, surprised, sleepy, and ticklish. Speech sounds are intentionally a light, original synthetic approximation instead of conventional text-to-speech. Speech, expression, and flute sound parity is therefore partial: the source's audio assets and exact sound design remain unavailable. Playwright confirms oscillator scheduling and mute wiring, not what a listener hears; manual listening with sound enabled is still required.
