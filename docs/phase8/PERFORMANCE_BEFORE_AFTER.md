# Performance before/after

## Production bundle evidence

| Metric | Before (baseline build) | After route + scene splitting | Change |
|---|---:|---:|---:|
| Initial JS chunk, decoded | 643.86 kB | 438.51 kB | −205.35 kB / −31.9% |
| Initial JS chunk, gzip | 210.60 kB | 148.23 kB | −62.37 kB / −29.6% |
| Postcard/Firebase chunk | bundled into initial graph | 499.28 kB / 152.21 kB gzip | Requested on postcard route |
| Matter/playground chunk | bundled into initial graph | 146.86 kB / 46.33 kB gzip | Requested near the footer |
| Build warning | Main chunk over 500 kB | None | Cleared |

These sizes are direct Vite production output. Browser verified the initial home request downloaded only `index-B8Yt0BE-.js` (148,499 transfer bytes / 438,334 decoded bytes); after footer approach the scene mounted with 13 objects.

## Repeated browser observations

The 10-run headless Chrome sample at 1440×900, DPR 1, unthrottled, measured normal-motion LCP median 2,352 ms and nearest-rank p75 2,428 ms; 2/10 samples exceeded 2.5 s. Five reduced-motion runs had LCP median 1,040 ms. The hero asset transferred in 84.35 kB and finished around 0.2–0.3 s, so no image bottleneck was confirmed. The intentional entrance affects visible-settled timing; details and limits are in `LCP_DIAGNOSTIC.md`. This is lab evidence, not field data; throttled conditions, memory, INP, TBT, and frame-time distribution remain unmeasured.
## Optimization

Secondary route modules now use `React.lazy`. The Matter.js scene waits until it is within 600 px of the viewport; a reserved block avoids a blank hole and the rendered page. Firebase and physics functionality remain available when their route/feature is needed.

