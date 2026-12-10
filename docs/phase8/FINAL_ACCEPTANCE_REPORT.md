# Phase 8 acceptance checkpoint

| Gate | Outcome | Evidence |
|---|---|---|
| Build/type safety | Pass | `npm run typecheck`; `npm run build`. |
| Existing browser regression | Pass | `test:home`, `test:phase3`, `test:phase5`, `test:phase6`, `test:phase7.1a`, `test:phase7.1b`, `test:phase7.1c`, `test:phase7.1d`, `test:postcard-rules`, and `test:postcard-ui`; details in `REGRESSION_SUITE_RESULTS.md`. |
| Route loading | Pass for local routes | 8 local routes returned 200 in Playwright; no page errors. |
| Performance correction | Pass for initial chunk reduction | 643.86→438.51 kB decoded and 210.60→148.23 kB gzip on the current build; no build warning. |
| Deferred playground | Pass for loading and object count | 0 objects before footer approach; 13 after; tidy control found. |
| Responsive overflow | Pass for 5 sampled local widths | 320, 390, 768, 1440, 1920; zero overflow. |
| Screenshot comparison | Pass for baseline route/theme/viewport capture and diff | 36 matched pairs, 36 heatmaps, and 12 desktop side-by-side images across six routes, two themes, and three viewport sizes. 1440x900 changed-pixel ratios: 3.5%-17.4%, median 6.5%; personal content differences remain intentionally visible. |
| About heading geometry | Pass within 2 px vertically | Reference/local breadcrumb, title and first story offsets measured in `phase8-layout-results.json`. |
| Postcard light/dark paper styling | Pass | Paper, ink, placeholder, and radius match the measured reference; dark desktop diff fell from 26.1% to 3.6%, light from 3.8% to 3.5%. |
| Full visual parity | Open | Baseline matrix compared; interactive states, dynamic artwork/physics states, and remaining route-specific styling still need review. |
| Stable LCP target | Pass for this unthrottled lab sample; constrained conditions open | Ten-run median 2,352 ms, p75 2,428 ms; 2/10 above 2.5 s. See `LCP_DIAGNOSTIC.md`. |
| Entrance/character/audio/physics completeness | Open | Final entrance stability and a limited matched trace are documented. Home/About/footer sleep persistence and About portrait click were re-probed locally; exhaustive character, audio and physics trigger matrices remain incomplete. |
| Live postcards | Blocked | No owner Firebase client config; see `POSTCARD_LIVE_STATUS.md`. |
| Cross-browser and all viewport interactions | Open | Chrome only, selected widths. |

This is a bounded Phase 8 progress checkpoint, not full completion and not a parity percentage.


## Continuation evidence - 2026-12-10

- **Mobile About geometry:** Verified at 390px against reference landmarks; both themes were recaptured at 390, 768 and 1440 widths. Build passed.
- **Entrance stability/timing:** Improved, not fully verified. The final 20 local reloads (2,785 samples; 1,294 post-handoff) across both themes and warm/cleared-cache conditions showed no second flash, visibility dips, target jumps, remounts or app subtree mutations. One matched 1440×900 light trace aligns the initial move within about 25ms; sparse/variable reference sampling leaves landing and fade parity approximate. See `entrance/matched-reference/sequence-results.json`.
- **Reference case studies:** The current public messaging page is `/case-ambitio-chat` (200); calls is `/case-ambitio-calls` (200). The old slug is 404. Local project content remains intentionally owner-specific.
- **Full Phase 8 acceptance:** Open.
