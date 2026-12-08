# Phase 5 completion — Human

## Implemented

- Replaced the `/human` placeholder with an editorial article, using the shared site frame, navigation, footer and draggable pile.
- Stored the supplied essay in editable `src/data/human.ts`. The page shows 256 words and a calculated two-minute reading time. The publication date is December 8, 2026.
- Added the lowercase essay title, author/date metadata, two quotes from the essay, the licensed handwritten-font sign-off, and a closing link back to the homepage.
- Added a local listening player using the existing licensed “Local Forecast” file. It shares the global provider with the footer cassette, supports play/pause, seeking, elapsed/total time, loading/error display, global mute and single-track behavior. Playback begins only after interaction. Audio listeners are removed on provider unmount, and replay starts at the beginning after the track ends.
- Reused the existing local Eye thumbnail and goldfish painting in a small overlapping print gallery. Captions credit both to the user's brother. Prints open a lightbox with previous/next controls, Escape and arrow-key navigation, focus management, and background scroll locking. This viewer is limited to the two authorized local assets.
- Applied the reference article typography and spacing, the established theme tokens, and the reference frame. Gallery hover movement respects reduced motion. The shared draggable pile and existing footer remain in place.
- Set the page title to “Human — Santhosha Mohananda” and added a route-specific meta description.

## Reference findings and differences

The reference was opened in Chromium at 1440×900 and 390×844 in both themes. Its 720px frame, 672px desktop content, 16px/30.4px article text, 52px desktop and 38px mobile serif title, 24px serif pull quotes, and 672×112px player informed the layout. Screenshots and DOM measurements are in `docs/phase5-qa/reference/`; local route captures, including gallery hover and viewer states, are in `docs/phase5-qa/local/`.

The essay is the user's supplied original draft, not the reference owner's copy. Text, category, author, date, quotes, signature, and actual essay length are customized. The local player uses “Local Forecast” by Kevin MacLeod under CC BY 4.0; the reference's `music.mp3` was not reused because a reuse license was not established. The reference's floating photo collages and bell recording are likewise omitted because no matching authorized local assets are available. The reference's 48-piece expansion is not offered because that collection is not available for this project.

## Artwork needed to complete the six-piece wall

The current gallery has the authorized Eye and Goldfish artworks. To add the remaining reference pieces, provide local files or authorize these specific pieces for reuse: **Kid**, **Krishna**, **Peacock feather**, and **Moon and vines**. No additional collection count is shown. No authorized versions of those four pieces were found locally. The reference's article photo collages and cycle-bell recording are also not copied into the project.

## QA results

- `npm run test:phase5`: passed at 1920×1080, 1440×900, 1366×768, 1024×768, 768×1024, 430×932, 390×844, 375×812, 360×800, and 320×720 in light and dark themes. Checks covered overflow, frame width, image loading, viewer navigation/Escape/focus/scroll behavior, audio activation/play/seek/pause, page title, and browser console.
- `npm run test:home`: passed; existing homepage behaviors and all seven route shells checked, with no console errors.
- `npm run test:phase3`: passed at its ten widths in both themes, including About email copy and Work disclosures.
- `npm run typecheck`: passed.
- `npm run build`: passed.

## Owner review and Phase 6

Please review the first-person essay copy and publication date before treating them as final public statements. No personal detail beyond the supplied background was added. The draggable pile is reused unchanged; its comprehensive reference-interaction audit remains part of Phase 6. Phase 6 has not started.
