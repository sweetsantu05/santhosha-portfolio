# Phase 9.1 verification

## Changes

- The shared sound provider now creates one AudioContext and resumes it from trusted pointer, touch, or keyboard input. Effects triggered while it is suspended wait briefly for the context to run, then play once or expire quietly. Resume attempts are deduplicated and rejected promises are handled. Returning to a visible tab retries a suspended context. Mute remains persisted. The first interaction-effect graph is generated from local synthesis, so it has no remote decode or fetch delay. Existing MP3 paths are retained, and the cassette track uses `preload="auto"` when requested.
- Human painting reveals now play a quiet synthesized pop when each print first begins appearing. Each reveal is queued with an 86 ms gap, honors mute, avoids duplicate sounds on repeat scrolling, and stays silent when reduced motion is enabled.
- The Human-only progress bar is replaced by one shared indicator in Navigation. It updates with `requestAnimationFrame` and direct style writes, recalculates on route changes, scrolling, resize, font load, and observed content-size changes, and has no pointer events.
- The large blank area above the Human music player came from the essay header’s 300 px minimum height plus vertical padding. The header now sizes to its content with reduced bottom padding. Player controls, waveform, and timestamps keep their existing layout and behavior.

## Verification

- `npm run typecheck` passed.
- `npm run build` passed. Vite still reports the existing warning for JavaScript chunks larger than 500 kB.
- `scripts/phase91-production-qa.mjs` passed against the local Vite production preview. It verified first-gesture audio after a fresh browser context and reload, mute/unmute persistence, recovery from a suspended context, reading and cassette MP3 playback, cassette playback during sound effects, delayed cassette delivery, one shared AudioContext across in-app navigation, six painting reveal sounds without repeats, one progress indicator per route, top/bottom progress values, and no horizontal overflow across all 11 requested widths in both themes.
- All tested local audio assets returned valid HTTP 206 byte-range responses, and the browser reported no console or runtime errors.
- No deployment was performed.

## Screenshots

Before captures were taken from the local page before the layout change. After captures are from the built production preview. They are full-page images, so the player and the surrounding article context remain visible.

| View | Before | After |
| --- | --- | --- |
| Desktop | ![Human player before, desktop](screenshots/before-human-player-desktop.png) | ![Human player after, desktop](screenshots/after-human-player-desktop.png) |
| Mobile | ![Human player before, mobile](screenshots/before-human-player-mobile.png) | ![Human player after, mobile](screenshots/after-human-player-mobile.png) |

## Limits

Browser checks used Chromium against the local production build. Browser-tab/background recovery was simulated by suspending the context and dispatching visibility changes. Firefox, WebKit, physical iOS/Android devices, and real minimized-phone behavior were unavailable and were not claimed as tested.

- The existing Phase 9 mobile toy regression suite also passed after its QA harness was corrected to scroll the magnifier into view before tapping. It verifies the shared audio change did not break the interactive toy controls. This is Chromium touch emulation, not a physical handset test.
