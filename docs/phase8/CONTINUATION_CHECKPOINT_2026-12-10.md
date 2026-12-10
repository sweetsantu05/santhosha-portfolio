# Phase 8 continuation checkpoint - 2026-12-10

## Done this session

- Reviewed every saved Phase 8 heatmap and side-by-side through contact sheets. Refreshed all six About theme/viewport pairs after a measured mobile geometry correction.
- About mobile geometry now matches reference landmarks: heading x0/y56/390x170; breadcrumb y124; title y156.3; portrait x274/y100/96x96; divider y226/32px; story start y280. Desktop/tablet frame width is now full-bleed; a 2px vertical difference remains.
- Crawled linked public routes. The live messaging page is `/case-ambitio-chat`; voice calls is `/case-ambitio-calls`. The old real-time-messaging slug returns 404. No local page was fabricated.
- Compared a fresh 1440×900 light-theme reference/local entrance trace from document start. First >20px movement was observed at 2,164ms reference / 2,186ms local; arrival at the 112×112 destination at 2,631ms / 2,519ms; fade onset at 3,646ms / 3,469ms. The public page yielded fewer frames and varied between captures; later timing deltas are approximate. The local initial pause, travel and final fade were tuned from the measurements.
- Repeated 20 local reloads on the final animation values, 10 per theme with five warm and five cache-disabled/cleared. 2,785 RAF samples and 1,294 post-handoff samples had zero opacity/visibility dips, target jumps, avatar remounts, or app child mutations. The second flash was not reproduced in these conditions.
- Production TypeScript/build passed on final source. Main JS is 438.51 kB / 148.23 kB gzip.
- Re-probed tab presence with the existing Phase 7.1F browser script. Hidden state changed the title and set the Home portrait sleepy; return plus programmatic scroll left it asleep; a trusted pointer move woke it with the existing return line. Five additional entrance reloads kept the route root stable. About portrait click and lazy Home/About footer-scene activation also passed; the test script now waits for the lazy route and scene before querying them.
- Replayed local theme reveal in both directions at 1440×900 on `/human`; the View Transition API ran both ways and intermediate captures were saved. Rapid-toggle state preservation and matched reference timing remain open.
- Closed a lazy-mount sleep-state gap: a footer character created after the one-time hidden-tab event previously defaulted awake. `CharacterPresence` now retains the shared asleep state until trusted input; `ProfileAvatar` and `DraggableScene` inherit it on mount. Browser evidence confirmed the About portrait and lazy footer character both remain sleepy after programmatic scrolling and both wake on trusted pointer movement. The run completed without page errors; native tab scheduling and the complete reference reaction matrix remain open.

## Evidence

- `entrance/reload-audit-results.json`
- `entrance/matched-reference/sequence-results.json`
- `../phase7-1f-qa/local/phase7-1f-results.json`
- `src/components/layout/CharacterPresence.tsx`, `src/components/home/ProfileAvatar.tsx`, `src/components/layout/DraggableScene.tsx`
- `about-responsive-geometry.json`
- `reference-link-discovery.json` and `rediscovered-case-study-routes.json`
- `visual-qa/matrix/differences/measurements.json`
- `visual-qa/matrix/differences/heatmaps-contact.png` and `side-by-side-contact.png`

## Next

Continue the direct character/audio/theme/artwork/physics/toy interaction audit, then extend entrance comparisons across dark theme, mobile and constrained conditions if needed. Do not claim full site parity. Live Firebase postcards remain blocked on owner configuration.
