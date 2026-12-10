# Phase 7.1F physics final tuning

## Route lifecycle

`SiteFrame.tsx` keys `DraggableScene` by pathname. A route change therefore creates a fresh physics scene instead of carrying settled toy positions into the next page. The scene's `IntersectionObserver` now starts the initial fall when its stage enters view (zero root margin), avoiding a fall offscreen before the visitor reaches the toy area.

## Verification

The Phase 7.1F browser run observed Home `data-drop-started=true` after scrolling its stage into view; after navigating to About, the fresh scene had no drop marker until it became visible, then changed to `true`. This is in [`phase7-1f-qa/local/phase7-1f-results.json`](phase7-1f-qa/local/phase7-1f-results.json). Existing Phase 7.1B and 1C browser recordings exercise dragging, pointer cancellation, tidy, resize, collision, character impact, and toy response; see [`TOY_PHYSICS_PARITY.md`](TOY_PHYSICS_PARITY.md) and [`PHYSICS_COLLISION_AUDIT.md`](PHYSICS_COLLISION_AUDIT.md).

## Limits

The actual reference solver constants and silhouette collision meshes are unavailable. Local Matter.js bodies use approximate circles, polygons and compound shapes; they do not reproduce each original object's exact outline or guarantee zero overlap under every high-energy stack. The 1F run verified route reset and the initial fall, not a new quantitative collision-stress sweep. The older 1C test's visibility-return assertion was updated in this phase to require a trusted pointer input before waking, as the 1F brief supersedes that behavior. Do not interpret the available tests as exact source-physics parity.
