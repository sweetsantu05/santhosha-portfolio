# Phase 8 entrance capture summary

Frame-level local captures were sampled from `requestAnimationFrame`, at most once per 30 ms. Each frame records animation state, entrance portrait rectangle/opacity, profile avatar rectangle/opacity, and app content opacity. Full data: `entrance-frame-results.json`; viewport captures: `captures/`.

| Scenario | Samples | Time until settled | Notes |
|---|---:|---:|---|
| Cold, light, desktop 1440×900 | 63 | 3.78 s | 200×200 portrait centered at first sample; landing avatar 112×112. |
| Warm, light, desktop 1440×900 | 70 | 2.88 s | 200×200 portrait centered; avatar 112×112. |
| Cold, dark, desktop 1440×900 | 75 | 3.29 s | 200×200 portrait centered; avatar 112×112. |
| Warm, dark, desktop 1440×900 | 79 | 2.76 s | 200×200 portrait centered; avatar 112×112. |
| Reduced motion, light, desktop | 12 | 1.14 s | No entrance overlay; avatar remains visible at 112×112. |
| Reduced motion, dark, mobile 390×844 | 11 | 1.02 s | No entrance overlay; avatar remains visible at 92×92. |
| Cold, slow 3G, light, desktop | 75 | 7.29 s | 400 ms simulated latency, 50 KB/s down, 25 KB/s up. |
| Cold, slow 3G, dark, mobile | 75 | 7.09 s | Same network emulation. |
| Cold, 4× CPU throttle, light, desktop | 55 | 12.01 s | First sampled portrait appeared at 3.10 s after navigation start. |
| Cold, 4× CPU throttle, dark, mobile | 51 | 11.34 s | First sampled portrait appeared at 3.13 s after navigation start. |

In all normal-motion captures, the portrait began centered at 200×200 and the overlay was removed at the end. The portrait and profile avatar cross-faded during the handoff; app opacity reached 1 at the settled frame. The reduced-motion cases contained no overlay and left the profile visible, as expected.

These ten captures measure the local implementation; their performance totals include app startup and are not animation duration alone. Follow-up work added a matched 1440×900 light-theme reference trace and a 20-reload post-handoff mutation/visibility audit. Those results are documented in `ENTRANCE_FRAME_ANALYSIS.md`; they still do not prove frame-for-frame parity across all themes, viewports, or constrained conditions.
