# Homepage QA

The Phase 2 homepage checks and the Phase 2.1 shared-frame, avatar, theme, and draggable-pile interaction checks are recorded in [INTERACTION_QA.md](INTERACTION_QA.md). The repeatable Playwright script is `scripts/homepage-qa.mjs`; captured local and reference images are in `homepage-qa/`.

The measured 1440px reference frame was 720px wide. All routes now share that centered maximum width with responsive side margins. TypeScript and production build results are recorded in the Phase 2.1 interaction QA note.

## Phase 2.3 authorized asset pass

- The reference goldfish canvas was exported at 720×240 and stored as `public/artwork/goldfish-reference-canvas.png`; the local responsive image uses the measured 3:1 desktop and 2:1 mobile stages. The reference eye painting is stored locally for the postcard stamp.
- The authorized avatar base, eyebrow layers, and SVG face overlay are local project assets. Eye tracking, head movement, expression changes, speech, and blinking remain wired into the avatar.
- The user-provided email has a `mailto:` link and copy-to-clipboard button.
- `npm run test:home` passed across 10 viewport sizes and 7 routes, including asset loading, frame bounds, avatar interactions, clipboard copy, themes, audio playback, and navigation. The browser reported no console errors.
- `npm run typecheck`, `npm run build`, and `git diff --check` passed after the asset integration.

The exported canvas is a static local image, so pointer-driven paint deformation from the source page is not reproduced. The avatar interaction remains active.
