# Portfolio implementation status

## Architecture

React, TypeScript, and Vite form the static client application. React Router DOM provides direct-loadable routes. Page content is separate from shared layout components. Plain CSS custom properties provide the design system; no remote fonts or image dependencies are used.

## Dependencies

Runtime: `react`, `react-dom`, `react-router-dom`, `gsap`, `@gsap/react`.
Development: `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom`.

Node.js LTS 26.13.1 and npm 11.20.0 were installed during setup. `npm install` completed and generated `package-lock.json`; npm's install-script approval was granted for esbuild so Vite could build.

## Routes

`/`, `/about`, `/work`, `/case-studies`, `/case-studies/ai-developer-platform`, `/case-studies/incident-management`, `/human`, and `/postcard` are registered. The homepage, shared shell, About, Work, case study index/detail pages, Human page, and Phase 6 postcard route are implemented.

## Shared components

`SiteLayout` wraps the accessible navigation, main landmark, and footer. Navigation uses active route state and responsive link spacing. Footer links use the supplied GitHub and LinkedIn profiles.

## Verification

TypeScript and production build pass. Browser QA scripts are `npm run test:home` and `npm run test:phase3`; see `docs/HOMEPAGE_QA.md`, `docs/PHASE_3_COMPLETION.md`, and `docs/phase3-qa/` for recorded coverage and captures.

## Design system

Tokens live in `src/styles/tokens.css`; reset/layout and reduced-motion rules are in `global.css`; type defaults are in `typography.css`. The visual direction uses a warm off-white canvas, charcoal text, muted gray metadata, restrained rust accent, local licensed fonts, serif display type, and fine dividers.

## GSAP organization

`src/animations/gsap.ts` registers ScrollTrigger once and exports a reduced-motion helper. Component-scoped GSAP reveals, the interactive goldfish canvas, route entrance, avatar tracking, and shared pile inertia use local effects with cleanup and reduced-motion handling where appropriate.

## Phase 3 boundaries

- About and Work content is based on verified user-provided career details and inspected public project repositories.
- Missing personal detail (college name, GPA, certificates, testimonials), company logo, and employee media remain omitted because none was supplied or authorized.
- Case-study and Human page work remains outside Phase 3.

## Phase 5 status

- `/human` is implemented with editable supplied essay text, owner-review copy, accurate word/read-time metadata, shared local audio, credited authorized art, and closing link.
- Reference inspection records live measurements and observed limits in `docs/HUMAN_REFERENCE_AUDIT.md`.
- Remaining paintings and expansion are deferred until the user supplies them or authorizes their specific reuse.

## Phase 6 status

- Added `/postcard` with a locally rendered card, two specifically authorized stamps, 240-character message and optional 30-character signature, validation, a reviewable `mailto:` draft, and message-copy fallback.
- Replaced the static fish display with a local Canvas 2D pointer displacement effect that restores the approved image, pauses offscreen/when hidden, handles resize, and stays static for reduced motion.
- Reworked shared draggable pile pointer handling, z-order, inertia, spin, clipping bounds, resize behavior, keyboard movement/Home tidy, and repeated tidy cancellation. Reused the local authorized avatar illustration.
- Made selected Q&A responses visibly render, persisted theme/audio preferences, added measured route-entry/reveal motion, and synchronized cassette reel rotation to playback.
- Haptic feedback is opt-in and limited to the observed tidy interaction; unsupported browsers are unaffected.
- Detailed evidence and limits: `docs/PHASE_6_INTERACTION_AUDIT.md`, `docs/PHASE_6_COMPLETION.md`, `docs/REFERENCE_PARITY.md`, and `docs/phase6-qa/`.
- Remaining known differences: only two stamps are authorized locally; other carousel paintings are missing/not approved; no public guestbook/mail server is present; exact `r` shortcut meaning could not be verified; local pile art/physics and route reveals approximate rather than reproduce every reference detail; physical haptics and touch-drag behavior need device verification.
- Phase 7 and deployment have not started.
