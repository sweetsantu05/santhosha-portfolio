# Homepage QA

The Phase 2 homepage checks and the Phase 2.1 shared-frame, avatar, theme, and draggable-pile interaction checks are recorded in [INTERACTION_QA.md](INTERACTION_QA.md). The repeatable Playwright script is `scripts/homepage-qa.mjs`; captured local and reference images are in `homepage-qa/`.

The measured 1440px reference frame was 720px wide. All routes now share that centered maximum width with responsive side margins. TypeScript and production build results are recorded in the Phase 2.1 interaction QA note.

## Phase 2.3 authorized asset pass

- The reference goldfish canvas was exported at 720×240 and stored as `public/artwork/goldfish-reference-canvas.png`; Phase 6 adds pointer-driven local canvas deformation while retaining the measured 3:1 desktop and 2:1 mobile stages. The approved eye painting and goldfish source are used as local postcard stamp options.
- The authorized avatar base, eyebrow layers, and SVG face overlay are local project assets. Eye tracking, head movement, expression changes, speech, and blinking remain wired into the avatar.
- The user-provided email has a `mailto:` link and copy-to-clipboard button.
- `npm run test:home` covers 10 homepage viewport sizes and all 8 registered routes, including artwork deformation/recovery, postcard validation/stamp choice/email draft/copy, Q&A visibility, avatar interaction, tidy during pile motion, theme/audio controls, and browser history. Phase 6 responsive results are recorded in `phase6-qa/local/responsive-matrix.json`.
- `npm run typecheck`, `npm run build`, and `git diff --check` passed after the asset integration.

The original goldfish image and profile illustration remain locally served. Phase 6 adds pointer-driven canvas deformation; details and differences are documented in `PHASE_6_INTERACTION_AUDIT.md`.
