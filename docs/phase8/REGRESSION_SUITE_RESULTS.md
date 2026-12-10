# Phase 8 regression suite results

All listed commands completed successfully against the local Vite browser target on 2026-12-09. The separate Phase 8 browser route audit ran against the production preview. Phase 7.1B/C browser setup was updated to scroll the document near the footer before waiting for the intentionally deferred toy scene. Phase 7.1C also grabs a visible point on the phone and starts its collision trial from a tidy pile to avoid occluded input and incidental prior motion.

| Command | Outcome | Coverage recorded by suite |
|---|---|---|
| `npm run test:home` | Pass | Home profile, painting, themes, sound, email copy, draggable scene/tidy, postcard validation, route smoke, selected responsive widths. |
| `npm run test:phase3` | Pass | About/work, light/dark, ten widths, overflow, email copy, summary and long-version disclosures. |
| `npm run test:phase5` | Pass | Human gallery, viewer keyboard/Escape, focus restoration, unavailable original audio state, ten widths and both themes. |
| `npm run test:phase6` | Pass | Eight routes, ten viewports and both themes. |
| `npm run test:phase7.1a` | Pass | Goldfish, profile pokes, email, theme/sound, footer objects, tidy, and eleven viewports. |
| `npm run test:phase7.1b` | Pass | Entrance/reload, reduced motion, direct route, drag/cancel, tidy, resize, postcard validation and draft preservation. |
| `npm run test:phase7.1c` | Pass | Tab sleep/wake, bounded physics, throw, phone collision dialogue, toy interactions, tidy and keyboard behavior. |
| `npm run test:phase7.1d` | Pass | Gallery and toy keyboard/pointer/hover, viewer control, tidy, theme and postcard form interactions (16 cases). |
| `npm run test:postcard-rules` | Pass | Three Firestore emulator rule tests; no production database used. |
| `npm run test:postcard-ui` | Pass | Emulator create, pending privacy, owner approval, approved mailbox and escaped text. |

The Phase 7.1B/C commands initially exposed stale test assumptions: the scene is now deferred until near the footer. B was fixed by triggering the load before locator wait. C then exposed an occluded phone grab / unsettled pile in its impact attempt; after starting from tidy and grabbing a visible point, all eight cases passed. These changes affect QA setup only; the toy scene remains deferred in production.

This is not a cross-browser or exhaustive reference parity suite. The reference individual study URL remained 404, and no live Firebase project submission was made.

## Resumed Phase 8 browser re-probe - 2026-12-10

`node scripts/phase7-1f-local-qa.mjs` passed after its waits were updated for the About route and deferred playground. The run completed with no page errors and recorded five centered entrance handoffs with stable route roots; the Home tab-sleep/return/wake path; About portrait click; both local theme reveal directions; and lazy playground activation on Home and About. An added route-presence check verified that the About portrait and a footer character mounted after the hidden event both remain asleep until trusted pointer movement. The output is `docs/phase7-1f-qa/local/phase7-1f-results.json`. This targeted rerun adds coverage beyond the original ten-command suite; it is not a reference parity test or native OS-tab scheduling test.
