# Phase 8 master parity audit

**Run:** 2026-12-09 Â· **Base revision:** `ab9c421` Â· **Browser:** headless Chrome, DPR 1, 1440 Ã— 900 unless stated.

## Scope actually verified

- Read the Phase 7.1G implementation and its focused QA reports, then compared the deployed public reference and local production preview with Playwright.
- Probed 7 reference URLs (6 returned 200; the previously recorded `/case-studies/real-time-messaging` URL returned 404 on this run) and 8 local portfolio routes (all returned 200).
- Captured 36 reference and 36 local screenshots across Home, About, Work, Case Studies, Human, and Postcards at 390x844, 768x1024, and 1440x900 in both themes. The reference pass waited for page headings and entrance motion, swept scroll reveals with instant scrolling, then verified scrollY = 0; the local pass waited for each lazy route and its title/heading. Evidence: visual-qa/matrix/capture-results.json.
- Compared all 36 matched route/theme/viewport pairs with unmasked RGB heatmaps and generated 12 desktop side-by-side images. At 1440x900, changed-pixel ratios range 3.5%-17.4% (median 6.5%); across all sizes they range 3.5%-32.6% (median 13.4%). The threshold is max channel difference >24; personal identity, copy, artwork, and dynamic state remain visible in the metric. These are not parity scores. Evidence: visual-qa/matrix/differences/measurements.json.
- TypeScript and production build passed before and after the code change. There is no lint script in `package.json`.

## Confirmed corrections

The postcard paper previously remained cream with dark text in dark mode and had a visible border/heavier shadow in light mode. It now matches measured reference paper colors, ink, and 6px radius in both themes; light 1440x900 changed pixels fell from 3.8% to 3.5%, and dark from 26.1% to 3.6%. Evidence: visual-qa/matrix/differences/postcards-dark-1440-side-by-side.png and src/pages/PostcardPage.css.


Secondary routes now use `React.lazy` with a compact in-frame loading state. The Matter.js scene is dynamically imported only when within 600 CSS px of the viewport, while its reserved block preserves footer geometry. The production initial JS chunk changed from 643.86 kB / 210.60 kB gzip to 438.51 kB / 148.23 kB gzip. The 147.02 kB physics chunk and 499.28 kB postcard/Firebase chunk are separate. Browser evidence confirmed only the main chunk was requested on initial home load; scrolling to the footer rendered 13 toys and exposed the tidy-up button.

## Editorial geometry correction

The shared editorial heading no longer adds the generic `santhosha / portfolio` kicker, which was absent from the reference. The refreshed About geometry probe measures reference/local breadcrumb y positions of 109.92/110 px, title y positions of 141.92/142 px, and first story paragraph y positions of 280/282 px. Evidence: `phase8-layout-results.json`; paired captures are under `visual-qa/local-after/`.

## Repeated LCP diagnostic

Ten normal-motion headless Chrome runs measured LCP median 2,352 ms and p75 2,428 ms, with 2/10 above the 2.5 s line. Five reduced-motion samples had a 1,040 ms median. The hero image finished transferring around 0.2–0.3 s, so no asset bottleneck was confirmed; the intentional entrance correlates with later visible content. See `LCP_DIAGNOSTIC.md`. These unthrottled lab runs do not replace field or throttled mobile measurements.
## Limits

This is a measured Phase 8 checkpoint, not a claim of exhaustive pixel parity. The site is a deployed black-box reference; its source repository and private services were not accessed. The screenshot matrix covers six routes, two themes, and three viewport sizes in their initial states. It does not cover every hover, drag, keyboard, touch, audio, theme-transition, or physics state. This run did not rediscover every toy reaction, record reference audio, or compare reference entrance frame series under throttled mobile/CPU conditions. Ten unthrottled normal-motion runs measured LCP median 2,352 ms and p75 2,428 ms; two runs were above 2.5 s. These results and reduced-motion comparison are detailed in `LCP_DIAGNOSTIC.md`; they are not field or constrained-condition data. No deployment or live postcard submission occurred.

## Current outcome

The new route and scene loading path is type-safe, production-built, and exercised in Chrome. Existing typography, divider, entrance, character, audio, physics, artwork, theme, and postcard evidence remains linked from the previous phase reports; exact visual/behavioural parity for those areas is still open unless an individual report cites a direct measured result.



## Continuation checkpoint - 2026-12-10

### Newly completed

- Reviewed all existing 36 heatmaps and 12 side-by-side images. Recaptured the six About states after correcting a real mobile layout mismatch; values are reflected in `visual-qa/matrix/differences/measurements.json` and the new contact sheets.
- Recovered two currently linked reference case studies at `/case-ambitio-chat` and `/case-ambitio-calls`. The older `/case-studies/real-time-messaging` route remains unavailable. No local equivalent was invented because the local portfolio documents the owner's own projects.
- Captured one matched 1440×900 light-theme entrance trace from document start. First >20px movement was observed at 2,164ms on the reference and 2,186ms locally; the first sampled destination frame at 2,631ms and 2,519ms; fade onset at 3,646ms and 3,469ms. Reference sampling was sparse (74 frames vs 171 locally), and timing varied between fresh captures, so later deltas are approximate. Current timing was adjusted based on this evidence; see `entrance/matched-reference/sequence-results.json`.
- Repeated the 20 homepage reload audit after timing changes: 10 light and 10 dark, each split across five warm-cache and five cache-disabled/cleared runs. RAF recorded 2,785 samples, including 1,294 post-handoff samples. No post-handoff opacity/visibility loss, target motion jump, avatar remount, or app child-list mutation was observed. This establishes stability only for the tested conditions.
- Re-ran the focused Phase 7.1F browser QA on final code. It verified five stable entrance handoffs, the hidden/return/wake event path, About portrait click, both theme directions, and Home/About lazy scene activation. The test exposed and helped fix a lazy-mounted footer character missing tab sleep; a persistent document flag now keeps About/footer portraits sleepy until trusted input. The simulated visibility test does not emulate operating-system tab scheduling.
- Replayed local theme reveal light→dark and dark→light on `/human`; both used the View Transition API. Rapid toggle and state-preservation checks with an open gallery, active toy/audio and postcard form remain open.
- `npm run build` passed on final source. Main bundle is 438.51 kB (148.23 kB gzip).

### Still open

Expanded entrance comparisons across themes/viewports/constrained conditions, character/audio/physics/toy interactions, theme transitions, artwork rendering, expanded viewport coverage, accessibility/cross-browser checks, constrained performance, and live Firebase persistence are not complete. Firebase remains blocked on owner configuration. See `NEXT_ACTIONS.md`.
