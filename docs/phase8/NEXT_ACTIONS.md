# Phase 8 next actions

1. **Complete:** run the existing interaction, responsive, route, and postcard emulator suites; see `REGRESSION_SUITE_RESULTS.md`. Add cross-browser coverage if Phase 8 acceptance requires it.
2. **Complete:** ten normal-motion cold/warm LCP runs and five reduced-motion runs recorded. No slow hero asset identified; retain the entrance and revisit only with throttled/mobile or field data. See `LCP_DIAGNOSTIC.md`.
3. **Partial:** ten local entrance scenarios and 20-reload stability pass are recorded. One matched 1440×900 light-theme reference trace was compared and timings adjusted; start aligns within about 25ms in that sample, while sparse reference sampling leaves landing/fade deltas approximate. Expand to dark/mobile/constrained conditions before claiming timing parity.
4. **Complete for baseline states:** six routes x two themes x three viewport sizes captured and compared; 36 heatmaps and 12 desktop side-by-side images are in visual-qa/matrix/. Continue with matched hover, keyboard, touch, animation, and physics states.
5. **Partial:** refreshed home sleep/return, About portrait click and Home/About footer-scene visibility tests passed. Continue character instances and toy triggers, with matched reference timing and sound evidence; only mark observed behavior verified.
6. Complete keyboard/screen-reader/reduced-motion/browser checks, including gallery, postcard, toy alternatives, and dialogs.
7. Connect only the ownerâ€™s Firebase project after its configuration and reviewed rules/App Check are available; then verify real persistence and moderation.
8. **Complete for this checkpoint:** TypeScript, production build, browser route audit, baseline screenshot matrix/diff, and earlier existing QA suites. Update issue statuses after remaining interactive parity and controlled performance work.



## Current continuation point - 2026-12-10

1. Extend the matched entrance comparison to dark theme, mobile and constrained conditions; the second flash was not reproduced in the final 20 local reloads.
2. Continue direct character and toy trigger comparisons, then compare sound, artwork, physics and theme transitions against matched reference interactions. Local theme reveal ran both directions; rapid-toggle/state preservation is open.
3. Extend route and responsive checks beyond the existing six-route, three-width matrix, using only public reference links and authentic local content.
4. Keep live postcard persistence blocked until the owner supplies Firebase configuration.
