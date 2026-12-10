# Phase 7.1F completion record

Browser and measured design values: Chromium at 1440 × 900 CSS px, 100% zoom, DPR 1. Reference `krishnagupta.web.app` was opened at the same dimensions. Full route measurements are in [`PRECISION_VISUAL_AUDIT.md`](PRECISION_VISUAL_AUDIT.md) and [`phase7-1f-qa/dimension-comparison.json`](phase7-1f-qa/dimension-comparison.json).

## Eleven corrections and results

| # | Requested correction | Root cause and implementation | Verification / remaining difference |
|---:|---|---|---|
| 1 | One continuous entrance | A second `portfolio:entrance-end` listener triggered a redundant route reveal. Removed it; homepage remains mounted. | Five Chromium reloads passed with stable `.route-content`, centered avatar start, 112px final portrait, no page errors. Slow network and every device size were not recorded in this run. See [`ENTRANCE_FRAME_ANALYSIS.md`](ENTRANCE_FRAME_ANALYSIS.md). |
| 2 | Greeting and living entrance | Intro lacked the requested greeting/expression. Added `hi :)`, a happy face and coordinated greeting fade. | Verified on five reloads and captured in `entrance-handed-off.png`; exact source timing remains unknown. |
| 3 | Sleep until visitor acts | Earlier visibility listener woke on tab return. It now changes title/sleep state on leave, restores title on return, and waits for trusted user input to wake. | QA verified hidden title/sleep, programmatic scroll staying asleep, then trusted pointer movement waking to curious dialogue. Covered in local results. |
| 4 | Shared About avatar | About heading used a static portrait. Replaced it with shared `ProfileAvatar` presentation and anchored speech layout. | Click produced happy expression and `hi :)`; see `about-portrait-interaction.png`. Fine-grained About pointer and keyboard states were not all separately recaptured. |
| 5 | Route-specific toy fall | A shared scene could retain settled positions, and drop observation started before the stage was visible. Keyed scene by pathname and set observer root margin to 0px. | Browser verified Home drop and fresh About scene starts only when visible. Exact collision mesh/stress sweep not established by this run. |
| 6 | Soft full-page theme reveal | Mask selection changed discretely while radius did not drive the mask. Mask now consumes the registered animated radius on the root View Transition snapshot. | Both directions have visible intermediate radius/mask in Chromium. Exact original timing and all-browser parity remain unknown. |
| 7 | Compact testimonials | Oversized quote, in-flow preview note and extra spacing inflated section to 397px locally. Tightened title/quote and spacing; preview note no longer consumes height. | Reference 268px; local Home 289px and About 274px at measured viewport. Quote 26px/35.88 reference vs 25.92px/35.77 local. Local copy is not the reference's genuine endorsement text. |
| 8 | Compact experience rows | Home/Work presentation gave too much visual weight to company heading. Consolidated into concise company/status/role/location/date rows with custom W monogram. | Captured by route audit; monogram is a local typographic mark, not an official Wise Work logo. Personal career facts preserved. |
| 9 | Human player proportions | Play control was larger than source and diagnostic rights copy appeared to visitors. Set control to 44px, removed diagnostic copy, and use concise unavailable state. | Browser measured 672 × 114px with 44px disabled control. Reference measured 672px,112px,44px. The 2px height delta remains. Original `/music.mp3` is omitted because licensing could not be verified. |
| 10 | Reusable authorized visual assets | Existing local authorized brother-owned goldfish and portrait layers remain local; no remote production hotlinks were added. | Asset authorization is recorded in [`ASSET_MANIFEST.md`](ASSET_MANIFEST.md). Painterly renderer values and any additional missing paintings are not asserted as exact. |
| 11 | Documentation and regression parity | Older 1C expectation contradicted the updated sleep requirement. Updated the regression to require actual user input after return. | Test results below. Postcard behavior remains pending moderation; no live Firebase config or delivery is fabricated. |

## Commands run

- `node scripts/phase7-1f-local-qa.mjs` — passed. Five entrance handoffs; sleep/return/wake; About click; Human player status and geometry; both theme directions; route scene reset; no page errors.
- `npm run typecheck` — passed.
- `npm run build` — passed. Vite reports a 629.60kB application chunk and a 499.24kB postcard service chunk; chunk splitting remains a build optimization opportunity.
- `npm run test:phase7.1b` — passed, including reload entrance, reduced motion, deep link, toy drag/cancel/tidy/resize, postcard validation and preserved draft without backend.
- `npm run test:phase7.1c` — passed, 8 cases. The stale visibility-return wake assertion was corrected to check that return/programmatic scroll leave the character asleep, then trusted pointer movement wakes it.
- `npm run test:phase7.1d` — passed, 16 cases. Existing QA was updated in Phase 7.1D for the intentionally unavailable audio player and no longer expects a visitor-facing licensing diagnostic.
- `npm run test:phase5` — passed at 10 widths (1920, 1440, 1366, 1024, 768, 430, 390, 375, 360, 320) in both themes; checks responsive frame/overflow, theme, gallery, viewer navigation, unavailable audio, title and console.
- `npm run test:phase3` — passed About and Work at 10 widths in both themes; checked overflow, frame width, email copy, disclosures and browser console. Its stale selector was updated to test the current home profile's accessible “Copy email address” action.
- `npm run test:postcard-rules` — passed all 3 Firestore rules tests in the emulator. Expected permission-denied logs correspond to test cases asserting denied writes/updates/deletes.
- `npm run test:postcard-ui` — passed browser-to-emulator creation, pending privacy, owner approval, approved mailbox display and escaped text.
- `npm run test:phase6` — passed, 8 routes × 10 viewports × 2 themes.

## Final responsive regression

`npm run test:phase6` passed: 8 routes, 10 viewports and both light/dark themes; it checked direct route response, 720px centered frame, nav bounds, horizontal overflow, postcard bounds/stamps, theme initialization and console errors. Phase 3 passed About/Work at 10 widths in both themes; Phase 5 passed Human at 10 widths in both themes; Phase 7.1D passed Human at 11 widths in both themes. Hardware-only touch physics and haptics remain unverified.

## Scope and remaining differences

No deployment was performed. There is no live Firebase configuration; postcard writes/mailbox delivery are not claimed. The 54 Human gallery assets and authorized avatar/paintings remain local. The Human soundtrack remains unavailable due to unverified redistribution rights. Testimonials remain preview-only in development and are hidden in production until authentic source material is supplied. Exact source shaders, physical simulation constants, collision meshes, subtle animation durations, and sound effects cannot be inferred reliably from supplied screenshots; local equivalents are documented as approximations. Phase 7.1F improves and measures practical parity, but does not claim pixel- or behavior-identical reconstruction.

Core implementation files changed in this pass: `src/App.tsx`, `src/components/layout/{SiteFrame,EntranceOverlay,CharacterPresence,DraggableScene,EditorialPageHeading}.tsx`, `src/components/layout/EntranceOverlay.css`, `src/components/home/{ProfileAvatar,ExperiencePreview,Testimonials,TestimonialsCarousel}.tsx`, the corresponding home CSS, `src/components/human/ReadingAudioPlayer.tsx`, `src/pages/{AboutPage,WorkPage,HumanPage.css}`, and `src/styles/global.css`. Regression selectors were corrected in `scripts/phase7-1c-qa.mjs` and `scripts/phase3-qa.mjs` to reflect the current explicit wake rule and current accessible email-copy control.
