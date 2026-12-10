# Character reaction matrix

The existing configured reaction catalogue is `src/data/toyReactions.ts`; the prior verified subset and limits are in `docs/CHARACTER_REACTION_INVENTORY.md` and `docs/CHARACTER_AUDIO_PARITY.md`.

| Instance/trigger | Existing verified evidence | Status |
|---|---|---|
| Homepage portrait poke/repeated poke | Phase 7.1A eight-poke checks and local light/dark captures; sleepy-state interception was corrected | Verified for that test path. |
| Footer toy interactions | Twelve configured toy lines; Phase 7.1G probe covered camera, magnifier, flute, cassette and user-supplied dialogue examples | Partial; not all toy × trigger combinations. |
| Away/return sleep | Refreshed local Playwright probe in `docs/phase7-1f-qa/local/phase7-1f-results.json` | Home profile: document-hidden changed title immediately and set sleepy expression; visibility return plus programmatic scroll left it asleep; trusted pointer movement woke it with the recorded return line. On About, the About portrait and lazily mounted footer character both inherited sleep, stayed asleep through programmatic scrolling, then both woke on the same trusted pointer input. This verifies local event-path behavior; native tab scheduling and reference timing remain open. |
| Theme reactions | Supplied screenshots include daylight/night dialogue; local phase reports track theme transition | Specific every-instance reaction matrix still open. |
| About portrait | `ProfileAvatar` on `/about`; refreshed Playwright probe in `docs/phase7-1f-qa/local/phase7-1f-results.json` | A trusted click produced the happy expression and `hi :)`; gaze, sleep/wake, theme and speech priority were not exhaustively captured for this instance. |

No new reference dialogue is asserted in this report. Future rows should include trigger, expression layers, speech timing, sound, priority, and screenshot/video evidence before marking verified.

## Phase 8 resumed probe - 2026-12-10

The refreshed `phase7-1f-local-qa.mjs` run also confirmed that the footer scene is absent before it approaches the viewport and starts after scrolling on both Home and About. Its route/scene waits now respect lazy loading. The sleep test overrides `document.visibilityState` to exercise the hidden/visible event path; it does not emulate OS tab scheduling. The initial test exposed a real state gap: a footer character mounted after the one-time sleep event started awake. `CharacterPresence` now holds the shared asleep flag on the document root until trusted visitor input wakes it, and both `ProfileAvatar` and `DraggableScene` initialize from that flag. The final rerun recorded the About portrait and lazy footer character both sleepy before input, both curious after the trusted pointer move, and no page errors. No reference reaction timing is claimed from local-only checks.
