# Entrance animation audit

## Observed in the reference

Fresh desktop and mobile contexts show the original portrait centered on the viewport before the page becomes visible. The sampled local sequence records a centered portrait of about 200 CSS px, held for roughly 0.8 seconds, followed by the page appearing behind a blur as the portrait moves to the profile avatar and resolves. The supplied reference screenshots show the same composition. Sample timings are approximate: browser screenshots are discrete frames, not source animation instrumentation. Warm visits and reduced-motion visits should enter directly without the full shared portrait move.

## Local implementation

`EntranceOverlay` reuses the local authorized portrait layers and face SVG. It keeps a centered 200px rounded square, reveals the page softly, measures the real profile-avatar rectangle, then animates the overlay portrait into that rectangle. Completion is recorded in local storage. Direct routes and reduced-motion preferences bypass the overlay. Theme CSS selects the correct local portrait layers. The sequence uses measured rectangles rather than an unverified source implementation claim.

## Limits and QA

The original Flutter site's internal animation code and exact easing curve are not observable from screenshots. Durations and easing here are a visual reconstruction. See `docs/phase7-1b-qa/reference/sequence-observations.json` and the screenshots beside it. Browser QA is run through the Phase 7.1B entrance script; local first-entry, warm refresh, reduced motion, theme, mobile, and profile alignment are tested there. The reference capture does not establish behavior with every cache, storage-blocking, browser-history, or assistive-technology configuration.

## Phase 7.1C correction — supersedes the warm-visit behavior above

The owner explicitly requested replay on every normal full reload of `/`. The local-storage completion flag has been removed; the entrance begins on every full homepage document load. Internal navigation does not remount it, direct non-home routes bypass it, and reduced motion bypasses it. The centered portrait holds for 1.35 seconds, blinks once, moves to the measured profile rectangle for .95 seconds, and resolves over .38 seconds. Together with the facial beat, the local sequence is about 3.0 seconds; the homepage reveal follows in about .35 seconds, with the first-screen elements settling over roughly .32 seconds. A missing target or disabled motion clears the pending state rather than trapping the page.

Updated first/warm reload, direct-route and reduced-motion checks pass in `npm run test:phase7.1b`. Local and reference motion recordings are in `docs/phase7-1c-qa/`. Exact source timing is not observable and is not claimed.
