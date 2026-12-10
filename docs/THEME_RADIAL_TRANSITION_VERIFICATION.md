# Phase 7.1F radial theme transition

## Failure mechanism and change

The prior `mask-image` animation selected a new mask at the keyframe boundary while changing a custom radius value that the mask itself did not consume continuously. The old colors remained visible and then swapped abruptly. The correction places the radial gradient on `::view-transition-new(root)` and animates the registered `--theme-radius` used by that mask. The gradient has a 120px feather, expands from the theme control's measured origin, and uses an ease-in-out curve. Reduced motion remains respected.

## Verification

At 1440 × 900 in Chromium, the Phase 7.1F browser QA toggled both light-to-dark and dark-to-light. At the 180ms checkpoint, the view-transition pseudo-element reported `animation: theme-reveal` and a nonzero intermediate radius (91.18px for light-to-dark in the captured run). The computed mask was a radial gradient with the transitioning edge; the 360ms captures and the browser screenshots show the subsequent expansion. Both controls complete without route navigation or page exceptions.

Evidence: [`phase7-1f-qa/local/phase7-1f-results.json`](phase7-1f-qa/local/phase7-1f-results.json), [`theme-light-dark-180ms.png`](phase7-1f-qa/local/theme-light-dark-180ms.png), [`theme-light-dark-360ms.png`](phase7-1f-qa/local/theme-light-dark-360ms.png), [`theme-dark-light-180ms.png`](phase7-1f-qa/local/theme-dark-light-180ms.png), [`theme-dark-light-360ms.png`](phase7-1f-qa/local/theme-dark-light-360ms.png).

The exact reference easing, feather width, and duration are not extractable from screenshots. Chromium provides the observed View Transition path; browsers without it use the existing fallback and were not manually recorded at all requested sizes/routes in this phase.
