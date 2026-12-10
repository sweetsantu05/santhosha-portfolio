# Phase 7.1F precision visual audit

Browser: Chromium, 1440 × 900 CSS px, 100% zoom, DPR 1. Reference `https://krishnagupta.web.app/` and local Vite app were measured at the same viewport, route, and light theme. Captured DOM measurements are in [`phase7-1f-qa/dimension-comparison.json`](phase7-1f-qa/dimension-comparison.json); local interaction evidence is in [`phase7-1f-qa/local/`](phase7-1f-qa/local/).

| Component | Reference | Local after correction | Difference / status | Evidence |
|---|---:|---:|---|---|
| Shared frame and header | 720px / 56px | 720px / 56px | Match at audited desktop viewport | `dimension-comparison.json` |
| Home hero art | 720 × 240px | 720 × 240px | Match in dimensions; local paint deformation/rendering remains an approximation | `local/phase7-1f-results.json` |
| Home name | 40px | 40px | Size matches; wider local name is retained without clipping | `dimension-comparison.json` |
| Testimonial title | 30px / 33px | 30px / 33px | Match | `dimension-comparison.json` |
| Testimonial quote | 26px / 35.88px | 25.92px / 35.77px | Within 0.1px; local slide copy is shorter and can occupy fewer lines | `dimension-comparison.json` |
| Testimonial section | 268px | Home 289px; About 274px | 21px / 6px taller; reduced from 397px Home before this correction. Preview notice is taken out of flow. | `local/home-testimonials.png`, `reference/home-testimonials.png` |
| Human audio control | 672px wide, reference player 112px high, 44px play button | 672px wide, 114px high, 44px play button | Button and width match; 2px height delta. Disabled because `/music.mp3` rights are unverified. | `local/human-audio-player.png` |
| About title portrait | 84px square observed in local route capture | 84px square, shared interactive avatar | Layout is retained; portrait now uses the shared expression component | `local/about-portrait-interaction.png` |
| About / work / case studies / human / postcards | 720px frame; 56px header | 720px frame; 56px header | Shared dimensions match. Route heights naturally differ with Santhosha's content; see full JSON rather than claiming text parity. | `dimension-comparison.json` |
| Theme | Soft control-origin radial reveal observed in supplied reference captures | Registered radius animation, feathered radial mask on View Transition snapshot | Both directions produce a continuous expanding radial reveal in Chromium. Other browsers use their support-dependent fallback. | `local/theme-light-dark-180ms.png`, `local/theme-dark-light-180ms.png` |
| Toy physics | Original silhouettes and collision behavior | Local Matter.js bodies and per-route fresh drop | Fresh fall and route isolation verified; collider outlines/material constants are approximations, not source-identical. | Phase 7.1C recordings and `PHYSICS_FINAL_TUNING.md` |
| Footer scene | Character/toys align to shared 720px frame | Existing shared footer scene and dotted floor retained | At 1440px frame alignment is inherited from 720px shell; device-specific collision behavior not newly hardware-tested. | Phase 7.1D/1C evidence |

## Route height differences (same 1440 × 900 audit)

| Route | Reference main height | Local main height | Local minus reference |
|---|---:|---:|---:|
| Home | 2778px | 2637px | −141px |
| About | 1776px | 2119px | +343px |
| Work | 2847px | 2464px | −383px |
| Case Studies | 750px | 879px | +129px |
| Human | 4621px | 4011px | −610px |
| Postcards | 1731px | 1169px | −562px |

These differences reflect page content and section structure as well as text length, so they are not all appropriate targets for padding changes. Home title and shared frame sizes match; Human has a one-line local title versus three measured reference title lines. Work and postcard totals are materially shorter than the source and remain visual/content differences rather than measured parity. No reference personal story or endorsement was copied merely to force equal page height.

## Corrections made in 7.1F

1. Removed a second post-entrance route reveal that flashed after the avatar landed.
2. Added the centered `hi :)` greeting and matching happy entrance expression.
3. Kept the character asleep on visibility return and made the first trusted visitor event the wake trigger.
4. Reused the interactive avatar on About.
5. Restarted the toy fall for a newly mounted route and deferred it until the stage is visible.
6. Repaired the theme mask so its radius animates continuously rather than switching at the end.
7. Reduced the oversized testimonial section and quote, matching title and quote sizes to measured reference values.
8. Replaced tall company heading presentation with compact experience rows on Home and Work.
9. Removed the Human player’s diagnostic licensing message and matched its 44px disabled control.
10. Recorded the unavailable Human music instead of substituting an unrelated track.
11. Updated the old wake regression check to reflect trusted-interaction-only waking.

The complete implementation is not pixel-identical across all reference routes. In particular, only dimensions and observable interaction states were measured; source animation constants, exact toy meshes, original Human audio licensing, and the painter renderer's shader are not available. See [`PHASE_7_1F_COMPLETION.md`](PHASE_7_1F_COMPLETION.md) for outstanding differences and test results.
