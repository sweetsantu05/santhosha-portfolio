# Phase 8 visual matrix report

Captured 10 December 2026 against the public reference and local production preview.

## Coverage

- Routes: Home, About, Work, Case Studies, Human, Postcards.
- Themes: light and dark.
- Viewports: 390x844, 768x1024, 1440x900.
- Evidence: 36 reference screenshots, 36 local screenshots, 36 heatmaps, and 12 desktop side-by-side pairs.
- Reference screenshots wait for a non-empty page heading and entrance motion, trigger scroll-reveal content using instant scroll positions, then return to scrollY = 0. Local screenshots wait for each lazy route, page title, heading, fonts, and the home entrance. No local page errors were recorded.

## Measurements

The diff counts a pixel when the largest absolute RGB channel difference exceeds 24. At 1440x900, changed-pixel ratios range from 3.5% to 17.4%, with a median of 6.5%. Across all 36 route/theme/viewport pairs, they range from 3.5% to 32.6%, with a median of 13.4%. Differences include personal identity and copy, current artwork, and content/layout; these numbers are descriptive and are not a parity score.

## Correction verified

The local postcard paper had fixed light-theme colors in dark mode and extra border/shadow weight in light mode. Measured public reference values are rgb(251, 248, 241) paper / rgb(35, 33, 29) ink in light, and rgb(28, 27, 24) paper / rgb(233, 229, 220) ink in dark, with a 6px radius. Local styles now match; the 1440x900 changed-pixel ratio moved from 26.1% to 3.6% in dark and 3.8% to 3.5% in light; see visual-qa/matrix/differences/postcards-dark-1440-side-by-side.png.

## Remaining scope

This is a route baseline matrix. It does not establish exact parity for hover, dragging, keyboard, touch, audio, character reactions, theme transitions, dynamic artwork, toy physics, or postcard submission. Live postcard persistence remains separately blocked by missing owner Firebase configuration.

## Continued review - 2026-12-10

- All 36 saved heatmaps and 12 desktop comparison pairs were reviewed via labeled contact sheets. The largest visual diffs remain in the homepage artwork and personal biography/work copy. These match the owner's identity and content and were not masked or treated as code defects.
- Refreshed the six About pairs after fixing mobile heading geometry. Desktop ratios range 3.5%-17.4% (median 6.5%); all sizes range 3.5%-32.6% (median 13.4%). These include intentional content and artwork differences.
- Refreshed screenshots, heatmaps and geometry are linked from `about-responsive-geometry.json` and `matrix/differences/measurements.json`.
