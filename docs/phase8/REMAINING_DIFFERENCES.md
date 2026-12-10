# Remaining differences and blockers

- Baseline matched-state image diff is complete for six routes, both themes, and 390x844 / 768x1024 / 1440x900. It does not cover all interaction states. Desktop changed-pixel ratios range 3.5%-17.4% (median 6.5%); these include intentional content and art differences and are not a parity score. See visual-qa/matrix/differences/measurements.json.
- The generic editorial kicker is removed and the About header/story geometry now matches within 2 px vertically. The Postcards dark paper now matches the measured reference palette. Other route typography, layout, art, content, and interaction differences remain visible in the unmasked comparisons.
- The unthrottled 10-run sample has LCP median 2.352 s and p75 2.428 s, with 2/10 over 2.5 s. No hero asset bottleneck was found. Field data and throttled mobile measurements remain open.
- The old messaging study slug returns 404, but public link discovery found the current `/case-ambitio-chat` route (200) and a calls study. The local portfolio has no equivalent messaging route because it presents the owner's own projects; no content was fabricated. See `reference-link-discovery.json`.
- Ten local entrance scenarios are now captured; matched public-reference frames under the same conditions and post-landing mutation checks remain open.
- Character reaction inventory, facial expressions, dialogue priority/bubble anchors, tab lifecycle, and about/footer instances need exhaustive direct probes.
- Reference sound events and timbre are not verified; current synthesized/local audio is the authorized fallback described in earlier docs.
- Physics coefficients, throw curves, every toy Ã— interaction combination, collision penetration, and scene reset geometry need measured comparisons.
- Postcard live persistence is blocked by absent owner Firebase config. No production backend test occurred.
- Accessibility, non-Chrome compatibility, memory, INP/TBT, and sustained frame-time profiling are still open.

See issue IDs in `PARITY_ISSUE_REGISTER.md` and actions in `NEXT_ACTIONS.md`.



- Mobile About header geometry is corrected and remeasured in both themes; its title/story positions now align within about 1px. The 768px and desktop header height remains approximately 2px taller than reference.
