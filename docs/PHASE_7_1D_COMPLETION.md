# Phase 7.1D completion

Status: implemented and browser-checked locally. No deployment was performed.

## Gallery and viewer

- Added the original Human page painting introduction and the six overlapping, individually rotated prints. The positions, scroll sequence, 75vh entry distance, and cubic-out easing follow the reference page behavior. The layout keeps the existing 720px site frame and sticky 56px navigation.
- Downloaded and stored all 54 reference gallery works locally: six featured paintings plus 48 additional works. Both full images and thumbnails are present for every ID; no image is missing.
- Added the 6-column desktop / 3-column mobile gallery and the shared full-image viewer, including image fit, blur, swipe, arrows, wraparound, Escape, focus restoration, background inertness, and scroll lock.
- Added Human-page document reading progress under the sticky navigation.

## Rendering and character

- Footer toy illustrations are the original local SVGs. Their `viewBox` backgrounds are transparent; the visible rectangles came from button/card CSS (background, border, box shadow, and wrapper-level hover filters), not from the art. Reset those control styles and put alpha-aware drop shadows on the SVG artwork. Physics bodies and hit areas remain separate.
- The footer character responds to pointer or keyboard activation with the reference line ?that tickles.?, a smile, blush, and short wiggle. The bubble now anchors to the character wrapper.
- Switched the tab icon declarations to the original local 32px and 192px portrait PNGs. The browser requested both local PNGs successfully. The project has not captured the operating-system browser chrome, so tab rendering itself is not claimed as screenshot-verified.

## Audio limitation

The reference player uses `/music.mp3`. Its redistribution license could not be established. The page now shows a stable 64-bar waveform and the reference player layout, with the disabled play affordance and an explicit unavailable note; it does not substitute the separately licensed site-wide track. Playback, progress, and seeking therefore remain unavailable until the original audio is cleared for reuse or another track is approved. This is the remaining media blocker.

## Verification

`npm run test:phase7.1d` passed 16 browser cases. The Playwright run checks all 11 required viewport sizes (1920, 1440, 1366, 1280, 1024, 768, 430, 390, 375, 360, 320) in light and dark themes for horizontal overflow, and checks gallery columns at each width. It also exercises gallery expansion, image loading, square thumbnails, viewer wraparound and keyboard behavior, focus return, progress, local favicon responses, toy transparency, and the ticklish reaction. Browser errors were empty.

Screenshots and a browser interaction recording are in [`phase7-1d-qa/local`](phase7-1d-qa/local/). The captured painting intro, final print arrangement, expanded gallery, viewer, toy stage, and character were visually inspected. The intro is intentionally a still state; the recording covers the page scroll, gallery open, viewer navigation, and footer reaction.

`npm run typecheck` passed. `npm run build` passed. Vite reports its existing large JavaScript chunk warning (approximately 622KB main and 499KB postcard service before gzip). Regression checks also passed: full homepage QA (10 viewports, eight routes, touch, canvas, Q&A, avatar, toys, theme, and postcard fallback), Phase 5 Human route QA, Phase 6 responsive QA, Phase 7.1A, 7.1B, and 7.1C browser/physics QA (7.1C was rerun alone after a transient failure during parallel browser runs), plus Firestore rules (3 tests) and postcard UI emulator QA. No lint script is configured.

## Remaining differences

- The reference song cannot play without permission to redistribute its source audio.
- Browser-tab chrome was not included in Playwright captures; the local PNG dimensions, HTML icon links, and HTTP responses were verified.
- Human-contact thumbnail/full-image fidelity is from the reference files as served; the site frame remains the project's established 720px frame.
