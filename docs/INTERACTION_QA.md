# Interaction QA

## Automated browser checks

Run with `npm run test:home` while Vite is running. Playwright drives installed Chrome and writes captures to `docs/homepage-qa/`.

Tested widths: 1920, 1440, 1366, 1024, 768, 430, 390, 375, 360, and 320px. The 320px minimum was tested at 720px height. On each size, the home document had no horizontal overflow, headings fit, navigation and artwork stayed in bounds, the fish stayed inside its stage, and the shared site frame remained centered.

All seven routes were directly loaded at 1440 × 900, 390 × 844, and 320 × 720. Every route returned HTTP 200, retained the centered shared frame, and kept navigation within the viewport. Desktop and mobile captures were written for each route.

Verified interactions:

- Goldfish pointer response, touch pointer delivery, and reduced-motion response.
- Q&A entry and prompt open/close by keyboard with accessible expanded state.
- Avatar pointer and touch tracking, click reaction, and an observed blink while visible.
- Draggable object pointer movement, arrow-key movement, release motion, and tidy-up.
- Appearance switch and saved preference across route navigation.
- Postcard note opens and closes without claiming to send mail.
- Internal About/project navigation and direct loading of each route.
- No browser console or page errors.

## Audio, haptics, and keyboard limits

Audio controls and a persistent provider are in place, but the play button is disabled because no local track file exists. The reference credits “Local Forecast” by Kevin MacLeod and CC BY 4.0. The official track listing and license terms are linked from the footer and `public/audio/README.md`. Playback, mute, and volume cannot be tested until an authorized local MP3 is added. No third-party audio is hotlinked or downloaded.

The optional haptics setting is rendered only if the browser exposes `navigator.vibrate`. The setting calls that API after an explicit click, but the current desktop browser does not establish that a physical vibration motor will respond; hardware behavior is unverified.

The live reference footer says “press r”. The available reference inspection exposed rendered text but not keyboard event behavior, and the browser automation could not interact with the external page in the final run (`ERR_NETWORK_ACCESS_DENIED`). The key's effect remains unknown. No `r` shortcut was added.

No audio file, portrait, personal gallery images, or full postcard service were supplied. The sound player stays disabled and the gallery component stays empty until those assets/content are provided. No new About/Work/Human page prose was invented.

## Final verification

- `npm run typecheck`: passed.
- `npm run build`: passed; Vite transformed 86 modules.
- `npm run test:home`: the final run includes ten homepage viewport sizes, three shared-frame viewport sizes on each of seven routes, avatar eye tracking/blink/click/touch, fish pointer/touch/reduced motion, pile pointer/keyboard/tidy-up, theme persistence, Q&A, postcard, route loading, and console-error checks.
- The available live-reference reader confirmed the footer's “press r” note, but did not provide keyboard behavior. External reference browser automation was unavailable in the final pass.

## Build check

- TypeScript project check passed (`npm run typecheck`).
- Production build passed (`npm run build`, Vite transformed 86 modules).

