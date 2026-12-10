# Entrance avatar flash root cause

## Symptom

On a normal root visit, the animated portrait could disappear as the entrance portrait reached the profile location, leaving a short blank flash before the page was fully visible.

## Cause

The entrance root state `data-entrance="active"` applied an `opacity: 0 !important` rule to `[data-profile-avatar]`. The temporary entrance portrait faded out before the overlay state was cleared, while the destination portrait remained forcibly hidden. This ordering created the empty interval.

## Correction

The global hide rule was removed. `EntranceOverlay` now keeps the measured destination avatar hidden only for the active handoff, fades the destination in as the traveling portrait lands and the overlay fades, then clears the inline opacity after the entrance end event. The destination remains the normal profile image after handoff. Reduced-motion and direct-route behavior remain governed by their existing bypass logic.

## Evidence and scope

Inspect `src/components/home/EntranceOverlay.tsx`, the previous hide rule in the site stylesheet history, and `docs/phase7-1g-qa/local/entrance-frame-*.png`. The browser QA samples initial, mid-transition, and post-transition frames across repeated loads. This confirms the local Chromium handoff and does not claim performance equivalence across all devices or cold-network conditions.
