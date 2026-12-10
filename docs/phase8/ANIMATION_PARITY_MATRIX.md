# Animation parity matrix

| Animation | Local implementation / evidence | Phase 8 status |
|---|---|---|
| First visit portrait handoff | `src/components/layout/EntranceOverlay.tsx`; ten local scenarios in `entrance/entrance-frame-results.json`; 20 reload audit in `entrance/reload-audit-results.json`; matched trace in `entrance/matched-reference/sequence-results.json` | The user-reported second flash was not reproduced in 20 local runs across both themes/cache conditions (2,785 sampled frames; 1,294 post-handoff; zero dips, jumps, remounts, or app subtree mutations). One 1440×900 light-theme reference trace measured first >20px movement at 2,164ms, destination at 2,631ms and fade onset at 3,646ms; the local trace measured 2,186ms, 2,519ms and 3,469ms. Reference sampling was sparse (74 frames versus 171 locally), so the 22ms move-start difference is useful while landing/fade residuals remain approximate. Timing improved; exact parity is not claimed. |
| Route content reveal | GSAP in `SiteFrame.tsx`, keyed by route path | Direct routes loaded; timing/easing not frame-compared this run. |
| Scroll section reveal | Shared `[data-reveal]` targets in `SiteFrame.tsx` | Existing `SCROLL_ANIMATION_AUDIT.md`; not remeasured. |
| Theme reveal | View Transition API + CSS radial mask in `global.css` | `THEME_RADIAL_TRANSITION_VERIFICATION.md`; rapid-toggle preservation needs fresh state checks. |
| Painting deformation / switch | `PaintingCanvas.tsx` | Prior Phase 7 captures; per-pixel brush displacement comparison open. |
| Character / musical name / toy movement | Profile, audio and Matter.js scene modules | Existing Phase 7.1G evidence; complete route-trigger matrix open. |
| Human composition/gallery | `HumanPage.tsx` / GSAP | Earlier Phase 5 screenshots; individual transform/timing measurements open. |

Current reduced-motion fallback is present in `global.css`; no animation is marked exact solely because it uses GSAP.


## Additional entrance evidence - 2026-12-10

The final 20-reload audit ran at 1440×900 on localhost:5173: ten runs per theme, five warm-cache and five cache-disabled with cache cleared. Samples continued for 2.2 seconds after the entrance state changed to done. Aggregate: 2,785 recorded frames and 1,294 post-handoff frames; zero recorded opacity/visibility dips, position jumps, target-avatar remounts, or app subtree child mutations. The user-reported second flash was not reproduced under these conditions. A separate single-run matched trace records the reference and local sequence from document start. The reference page produced fewer samples and visible phase variability, so the remaining ~100–180 ms landing/fade differences are treated as approximate. This does not establish exact timing/easing parity or exclude conditions not covered by these captures. See `entrance/reload-audit-results.json` and `entrance/matched-reference/sequence-results.json`.
