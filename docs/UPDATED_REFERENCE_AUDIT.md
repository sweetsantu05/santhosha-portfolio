# Updated reference audit — Phase 7.1E

Audited 2026-12-09 in Chromium at 1440×900 using the current public routes. The browser audit is saved in `docs/phase7-1e-qa/reference/route-audit.json`, with route captures beside it. Interaction capture is `interaction-audit.json` and its WebM. These records summarize public controls and route state; they do not copy testimonial text or postcard submissions.

| Feature | Latest reference observation | Local state / difference | Verification |
|---|---|---|---|
| Routes | `/`, `/about`, `/work`, `/case-studies`, `/human`, `/postcards` return 200. `/postcard` returns 404; the public page is plural. | Routes are retained; local postcard route is `/postcards`. | Route audit JSON + screenshots. |
| Profile/social | Instagram appears on the homepage. Order: LinkedIn, GitHub, resume, Instagram, hiring questions. | User's own Instagram added; list ordered to match; unavailable resume remains identified as unavailable. | Profile source and browser QA. |
| Testimonials | Home/About have nine selectable entries with person selector buttons and a 1/9 counter. Manual selection changes the active entry. No automatic change was observed during a nine-second observation. | Local carousel intentionally uses clearly labeled fictional fixtures in development only. Production hides unverified fixtures; verified owner-provided recommendations are required before public display. This is a safe content difference. | Reference selection and timed observation in interaction audit; local carousel QA. |
| Hidden tab / sleep | Hidden-tab and wake behavior is described by the user and prior captures. | One `CharacterPresence` listener changes/restores title and dispatches the established sleep/wake events. Local portrait gets closed-eye SVG lids, a resting mouth, animated Zs, and the supplied contextual lines on click/pointer. | Reference interaction probe's JavaScript-simulated visibility event changed/restored title. Native OS tab switching remains unverified. |
| Theme | Both themes and a toggle control are public. Soft radial reveal is supported by supplied screenshots; timing/origin were not measurable from the automated route capture. | View Transition uses a control-origin radial mask with a feathered edge; persistence remains in the existing theme control. Dark reaction uses screenshot-observed “who turned off the lights?”; light reaction copy is a local reconstruction. | Local theme screenshots and interaction test; exact source duration/feather measurement not claimed. |
| Human audio | Reference page points to `/music.mp3`. | Not redistributed: reuse terms remain unverified. Existing local player retains an unavailable state rather than using a different track. | Route audit reports public source URL only. |
| Postcards | Live public page exists at `/postcards`; the singular route is 404. The reference mailbox is not used. | Independent Firebase integration remains unconfigured; user messages are never sent to the reference backend. Visitor-facing setup text no longer exposes project file paths. | Route audit; local emulator QA. |
| Artwork, portrait, toys | User explicitly authorized the brother-owned assets and the supplied screenshots show the same artwork families. | Existing authorized assets remain local and production does not hotlink them. Krishna remains the requested default. | `docs/ASSET_MANIFEST.md`; build asset paths. |
| Dotted frame / paintings / entrance / toy pile | Route screenshots confirm overall dotted frame, painting hero, and footer toy scene. Exact source CSS, shaders and physics constants are not observable. | Existing reconstructed pattern, canvas renderer, measured entrance and Matter physics are preserved; only verified defects are corrected. | Local visual and responsive QA; not asserted pixel-identical. |

## Newly recorded interaction findings

- Carousel controls are named/selectable, and manual selection updates the counter. In the short observation it stayed on the first entry for nine seconds, so the local automatic advance was removed to avoid an unverified behavior.
- The Human player references a remote `music.mp3`; it is not copied because licensing is unknown.
- The live mailbox is independent and is not accessed for visitor content. No Firebase project or credentials are present locally.
- The JavaScript visibility simulation verified the listener's immediate title update and route-title restoration. It does not reproduce native background-tab scheduling; repeat the final timing check by switching tabs in a real browser.

## Asset gaps / limits

No missing authorized fish, portrait, gallery, or toy asset was identified in this audit. The reference Human track is deliberately not retrieved or bundled pending a verifiable license. Firebase production configuration is absent; live postcard delivery cannot be verified here.
