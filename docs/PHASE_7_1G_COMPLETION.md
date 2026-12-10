# Phase 7.1G completion

## Scope

This phase extends the existing portrait, artwork, shared sound provider, and Matter.js toy scene. It does not start Phase 3 of another project or deploy the site.

## Implemented

- Footer toys retain the existing Matter.js scene and now include camera-developed local gallery prints, an accessible local-image viewer with download, an optically magnified view, a synthesized flute phrase, and a cassette whose authorized CC BY 4.0 track and tape motion respond to playback and movement.
- The hero name has a two-wave letter animation with a synthesized note sequence. Character speech and expression cues use the shared AudioContext and honor the site's sound settings.
- The first-visit portrait handoff now crossfades the destination avatar with the entrance overlay rather than leaving a blank interval.
- Interaction implementation and known parity limits are recorded in `TOY_INTERACTION_MATRIX.md`, `CHARACTER_REACTION_INVENTORY.md`, `TOY_PHYSICS_PARITY.md`, `REFERENCE_PARITY.md`, `ASSET_MANIFEST.md`, and the focused magnifier/camera/cassette/audio docs.

## Rights and local assets

The user expressly authorized the brother-owned artwork, profile illustration, toy art, and gallery art for this project. Interactions use files already stored under `public/artwork/human-gallery/`, `public/avatar/`, and `src/assets/toys/`; production pages do not hotlink the reference. Reference audio/effects whose redistribution terms are unverified remain excluded. The flute and character tones are locally synthesized. Cassette playback uses the existing Kevin MacLeod track with attribution under CC BY 4.0.

## Verification

Local Playwright QA: `scripts/phase7-1g-local-qa.mjs`. Captures and JSON results: `docs/phase7-1g-qa/local/`. It checks root entrance frames, local camera print/viewer/download, magnifier activation, flute and name controls, cassette tape response, route availability, and horizontal overflow at eleven viewport sizes. TypeScript and production build commands are `npm run typecheck` and `npm run build`.

Browser-generated entrance clips and measurements are sampled evidence rather than exhaustive validation across physical devices. Real hardware speaker output, touch dragging, and haptics are not certified by desktop Chromium. The reference's original sound recordings remain unavailable for redistribution; exact source synthesis and physics constants are not exposed.

## Evidence summary

- Thirteen reference toys were inspected through the public browser probe and are represented in the local matrix. The probe confirmed the magnifier's double-click activation, a camera click producing a print, audio activity during flute/cassette/name interactions, and the accessible name-music control. The user separately reported cassette movement-sensitive playback and tape unwinding. Exact hover/idle/repeat/throw-specific features for every toy remain unverified.
- Four prominent special toys are functional locally: magnifier, camera/prints, flute, and cassette; the existing other toys retain physics and character reactions. Playwright verified an 08.jpg local print, full-image source and filename, Escape close, 2.6× lens activation, synthesized flute oscillator activity and the supplied flute line, animated name letters, cassette playback state, and a rendered tape ribbon. The volume-sensitive gain path was sampled while moving at nonzero volume.
- Twelve toy-specific character lines remain configured in `src/data/toyReactions.ts`; the supplied screenshot set establishes the phone, glass, flute, and repeated-poke reactions among other avatar states. The local expression vocabulary has six states: neutral, happy, curious, surprised, sleepy, and ticklish. Browser checks confirm generated audio scheduling, not acoustic similarity; this phase did not individually reconfirm every configured line/state on the live reference.
- Dotted divider, dotted-section, and section-heading boundaries are present in the route DOM: the local QA measured 9 matches on About, 7 on Work, and 1 on each case-study route, Human, and Postcards. This is a structural count, not a claim that each individual dot position was pixel-diffed in this run.
- Ten entrance loads passed with stable route content across light/dark, warm/disabled cache, desktop/mobile. Eleven viewport widths from 320 to 1920 CSS px had no horizontal overflow. All seven non-home routes loaded and contained the shared 13-toy scene.
- TypeScript passed. Production build passed with Vite's advisory that the 643.86 kB main JS chunk is over its 500 kB warning threshold. No deployment was performed or required.

## Known limitation

The production bundle emits Vite's existing large-chunk advisory for the main JavaScript output. No missing authorized local painting, portrait, or toy asset was identified for this work.
