# Final entrance review — Phase 7.1E

The entrance remains the existing measured shared-element sequence: the centered local portrait is measured against the mounted home avatar, the homepage is revealed behind it, and the overlay is removed only after the move completes. It replays on full homepage reload, bypasses reduced motion and direct deep routes, and does not navigate or reload at the end.

The reported second flash was reviewed against `EntranceOverlay`, `App`, and `SiteFrame`. The overlay completion still increments a reveal version so the already mounted homepage can settle; that path is not a second page load. The existing entrance/reveal timings and GSAP cleanup are preserved because this audit did not establish a reproducible second background flash or a different cause. In particular, no arbitrary delay was added to hide a symptom.

Verification: Phase 7.1B entrance checks passed on 2026-12-09, including replay on reload, reduced motion, and deep link. Phase 7.1D and the Phase 7.1E local route suite also passed. Exact reference easing is not observable. Browser capture is not a high-speed physical display recording, so subtle device-specific flashes may still require checking on the owner's browser/device.
