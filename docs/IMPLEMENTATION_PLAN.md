# Phase 1 implementation

## Architecture

React, TypeScript, and Vite form the static client application. React Router DOM provides direct-loadable routes. Page content is separate from shared layout components. Plain CSS custom properties provide the design system; no remote fonts or image dependencies are used.

## Dependencies

Runtime: `react`, `react-dom`, `react-router-dom`, `gsap`, `@gsap/react`.
Development: `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom`.

Node.js LTS 26.13.1 and npm 11.20.0 were installed during setup. `npm install` completed and generated `package-lock.json`; npm's install-script approval was granted for esbuild so Vite could build.

## Routes

`/`, `/about`, `/work`, `/case-studies`, `/case-studies/ai-developer-platform`, `/case-studies/incident-management`, and `/human` are registered. A fallback page handles unknown paths. The non-home routes are intentional page placeholders for the later content phase.

## Shared components

`SiteLayout` wraps the accessible navigation, main landmark, and footer. Navigation uses active route state and responsive link spacing. Footer links use the supplied GitHub and LinkedIn profiles.

## Verification

`npm run typecheck` passed. `npm run build` passed and produced the static Vite bundle. The built preview returned HTTP 200 for each of the seven configured route paths. Visual browser inspection of the local app remains to be done; the available page reader only inspected the external reference text.

## Design system

Tokens live in `src/styles/tokens.css`; reset/layout and reduced-motion rules are in `global.css`; type defaults are in `typography.css`. The visual direction uses a warm off-white canvas, charcoal text, muted gray metadata, restrained rust accent, serif display type, and fine dividers. System fonts avoid unlicensed font redistribution.

## GSAP organization

`src/animations/gsap.ts` registers ScrollTrigger once and exports a reduced-motion helper. Phase one intentionally does not add timeline behavior or artwork physics. Component-scoped `useGSAP` can be introduced when those interactions are implemented.

## Remaining work

- Install Node.js/npm, install packages, generate the lockfile, and run typecheck/build.
- Verify direct navigation, keyboard interactions, browser console, and responsive layouts in a real browser.
- Refine reference fidelity with visual comparison and verified local assets.
- Populate About, Work, case studies, and Human pages using confirmed user content.
- Add scoped GSAP interactions, artwork, and drag behavior in their later phases.
