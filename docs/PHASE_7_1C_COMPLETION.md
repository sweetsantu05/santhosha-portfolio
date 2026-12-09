# Phase 7.1C completion report

Phase 7.1C corrects the entrance, physics interactions, portrait rendering, tab presence, theme transition, and postcard setup documentation. The site was not deployed; Phase 7.2 was not started.

## Issue-by-issue results

| Issue | Root cause and correction | Verification and remaining limit |
|---|---|---|
| Toy-to-toy collisions | Startup boundary clamping stacked bodies together; direct pointer position updates bypassed the solver; many silhouettes used generic rectangles. Setup now preserves above-stage positions, dragging uses a Matter constraint, and shapes are distinct/compound where appropriate. | 13-body fall, drag/release and tidy passed in real-browser QA. Reference motion was recorded. Every pair and extreme collision path has not been exhaustively stress-tested; see [physics audit](PHYSICS_COLLISION_AUDIT.md). |
| Playground boundaries | Left/right/floor bodies, clamped drag target, resized boundaries, and numerical recovery are in the Matter scene. | All bodies stayed within sampled stage coordinates after the falling scenario. A full high-speed wall/floor stress matrix was not completed. |
| Toy borders/transparency | Source SVGs are transparent; local objects have no CSS mat or border. Keyboard focus remains visible only on focus. | Light/dark captures show no persistent white rectangle around the SVG artwork. Asset alpha and all line edges were not pixel-tested across browsers. |
| Falling animation | Immediate boundary setup clamped negative Y values before the simulation began. Initial clamp removed; the stage starts the once-per-mount staggered drop on first intersection. | Local motion recording and settled screenshot confirm above-stage fall and stack. Exact original constants are unavailable. |
| Throwing/stacking/tidy | Constraint-driven drag and bounded release momentum feed the same physics loop; tidy cancels motion/drag and repacks. | Flute drag/release, phone throw, tidy, resize, and pointer-cancel checks passed. Not every object/throw direction or touch device is certified. |
| Character impact | Coarse character collision geometry and dialogue property mismatch. Added head/shoulder/torso bodies, impact threshold/cooldown/shake, and maps the inventory's `dialogue` to the speech event. | A paced phone throw produced the matching phone dialogue; video and results saved. Precise per-body facial expressions and sound differences from source are not established. |
| Object expressions | Existing inventory reactions were not consistently delivered to both avatar views. Events now pass expression, message, and impact/pickup kind explicitly. | Phone impact reaction is browser-verified; 7.1A poke dialogue remains covered. Not every inventory line was independently triggered in this run. |
| Entrance replay | Local-storage completion flag suppressed warm reloads. Flag removed; fresh `/` document loads replay, internal routes and direct non-home paths do not. | Browser QA checked first and warm reload, reduced motion, and direct About route. |
| Entrance timing | Previous hold/move were too short. Centered 1.35s hold, natural blink, .95s measured shared-element move and .38s resolution yield about 2.9s including the brief facial movement. Home reveal is tuned to .42s. | Recorded video covers the sequence. Duration is local tuning, not claimed identical to source. |
| Favicon | Generic `S.` icon. `public/favicon.svg` now crops the authorized local portrait and `index.html` uses a cache-busted URL. | Browser request returned 200 and SVG references `/avatar/me.webp`. The browser tab chrome itself was not captured pixel-by-pixel. |
| Hidden-tab title | A 1.4s timer delayed title update. `visibilitychange` now changes it immediately and restores the active route title. | Browser test changed hidden/visible state and verified title and returning dialogue. Real OS tab-switch timing varies by browser. |
| Sleep/wake | There was no fully closed eye state and wake only changed speech/expression. Added eyelid paths, closed pupils, timed open, eyebrow reaction, and return dialogue; physics and blinking pause when hidden. | Event-sequence behavior passed browser QA. The capture uses Visibility API event simulation; OS-level sleeping capture was not recorded. |
| Theme | Root theme changed without a coordinated visual transition. Uses View Transition API radial reveal from the control, typed color-variable transitions as fallback, and reduced-motion bypass. | Browser toggled dark to light in QA; both-theme captures and responsive suite pass. Rapid repeated toggles while active physics were not separately stress-tested. |
| Portrait blur | Whole raster avatar was rotated/scaled on pointer and expression updates. Raster base is now stationary; gaze/expression changes use overlay vectors and brows. | Original image loads at 640×640; responsive QA and post-interaction screenshots passed. No automated sharpness metric or cross-GPU test. See [avatar rendering fix](AVATAR_RENDERING_FIX.md). |
| Firebase configuration | Existing modular Firebase/App Check/emulator code, indexes, rules and setup instructions were retained. No live project values were present. | Firestore rules tests passed 3/3 and browser-to-emulator submission/moderation tests passed. No project was created, no live write occurred, and no paid billing was enabled. |
| Responsive behavior | Existing layout/theme work retained. | `test:phase6` passed 8 routes at 10 widths in both themes; `test:phase7.1a` and updated `test:phase7.1b` passed. New entrance checks additionally cover desktop and mobile. |
| Build and dependency audit | Existing dependencies reused, then non-breaking audit fixes applied. | `npm run typecheck` and `npm run build` passed. Vite reports a ~616 KB main chunk and ~499 KB postcard service chunk. `npm audit fix` leaves 19 findings (6 high, 13 moderate); `npm audit --omit=dev` reports 4 high findings in the Firebase/@grpc-js dependency path. The automatic “fix all” suggestion downgrades Firebase to 9.14.0, so that breaking change was not applied. Other findings are largely Firebase CLI/emulator transitive dependencies. |

## Evidence

- Local interactions/video and screenshots: [`phase7-1c-qa/local/`](phase7-1c-qa/local/).
- Reference physics recording and measured interaction notes: [`phase7-1c-qa/reference/`](phase7-1c-qa/reference/).
- Postcard remains pending moderation until a live project is configured and rules are deployed. The project-specific owner action checklist is in [POSTCARD_BACKEND_SETUP.md](POSTCARD_BACKEND_SETUP.md).

## Still unverified

Exact original rigid-body constants and collision paths are private/unobservable; pixel parity of the favicon in actual Chrome tab chrome was not captured; touch hardware, all twelve object reactions, all physics stress cases, production App Check, and a real postcard submission await appropriate configuration/devices. These are not described as completed. No deployment took place.
