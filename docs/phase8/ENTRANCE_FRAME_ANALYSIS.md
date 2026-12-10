# Entrance frame analysis

The ten-scenario Phase 8 local capture is documented in `entrance/ENTRANCE_CAPTURE_SUMMARY.md`. Frame samples record the portrait and target-avatar bounds and opacity through the entrance handoff; full frame data and screenshots are linked there.

Normal-motion cold/warm captures finished in 2.76–3.78 s at 1440×900. Reduced motion skipped the overlay and exposed the static profile in about 1.0–1.1 s. Slow 3G scenarios took about 7.1–7.3 s from navigation start to settled content; 4× CPU scenarios took 11.3–12.0 s. These latter totals include app startup before the entrance frame was first observed.

This confirms the local entrance sequence across sampled cache, theme, reduced-motion, network, CPU, and mobile conditions.


## Repeated reload stability - 2026-12-10

A final 20-reload audit sampled both themes (five warm-cache and five cache-disabled/cleared per theme) and continued 2.2 seconds past handoff. Across 2,785 frames (1,294 post-handoff), the app and destination avatar stayed at full opacity; no visibility dips, target jumps, remounts, or app child mutations were observed. The reported secondary flash was not reproduced in these conditions. See `reload-audit-results.json`.

## Matched reference trace - 2026-12-10

The reference and local homepage were captured in fresh light-theme Chrome contexts at 1440×900. Both timelines start at the earliest document-init sample. The reference trace recorded 74 frames and the local trace 171 frames over 4.2 seconds, with no screenshot capture or whole-DOM scan during timing. In this sample, first portrait displacement over 20px was observed at 2,164ms on the reference and 2,186ms locally; the first frame at the 112×112 destination was 2,631ms and 2,519ms; opacity first fell below .99 after landing at 3,646ms and 3,469ms. The reference sampling rate was lower and its phase varied between captures, so treat the start as closely aligned and the later differences as approximate, not proof of exact parity. Full samples and separate stills are in `matched-reference/sequence-results.json` and `matched-reference/`.
