# Phase 2.3 — Reference parity record

Reference inspected live: [krishnagupta.web.app](https://krishnagupta.web.app/). Measurements below were taken in Chromium at the listed viewport widths, with both theme states checked. Captures are stored under [`homepage-qa`](homepage-qa/).

## Reference measurements and implementation

| Area | Reference observation | Local implementation / status |
|---|---|---|
| Site frame | Centered 720px column at 1920, 1440, 1366, 1024, and 768 CSS px. At 768 its left edge is 24px; at 430 and below it fills the viewport. Dotted vertical frame edges. | 720px max-width centered frame, 24px tablet inset, full-width mobile, dotted borders. Captured at 320, 360, 375, 390, 430, 768, 1024, 1366, 1440, and 1920px. |
| Header | 56px high, sticky; small serif italic wordmark at left; four text links and sound/theme controls at right. | Rebuilt with local Instrument Serif/Geist, matching layout and two controls. Haptics affordance is placed in the footer. |
| Theme | Near-white `#fdfdfc` with dark text; dark theme near-black `#0a0a0a` with off-white text. | Theme tokens match these observed colors; persistence and route behavior covered by browser QA. |
| Hero artwork | Canvas slot is 720×240 (3:1) on desktop and 390×195 (2:1) at 390px; painterly goldfish painting, counter `01 / 04 · goldfish`, handwritten interaction note and postcard/stamp details. | Exact rendered reference canvas is stored locally at 720×240 and displayed in the responsive stage. Counter and postcard interaction remain. The 2:1 mobile stage uses a centered crop of the original composition. The static export does not reproduce the source canvas's pointer-driven paint deformation. |
| Profile | Overlaps artwork bottom edge: rounded square avatar, 40px Instrument Serif name, compact monospace role line, two-column icon metadata, compact social/action pills. | Recreated layout, type hierarchy, metadata, local time, GitHub/LinkedIn links, availability, education, and question launcher. Email uses the user-provided address with mailto and copy actions; resume is unavailable because no file was supplied. |
| Avatar | Reference layered illustration uses portrait, eyebrow WebP layers and inline SVG eyes/expression. | The authorized original base, brows, and face overlay are stored locally and wired into the existing focus, gaze, expression, blinking, speech, and click interactions. |
| Questions | “Before you hire me” opens selectable questions; choosing one shows an answer and contextual avatar speech. | Recreated as keyboard-accessible question chips with answer and avatar-speech event. |
| Type | Geist body/UI, Geist Mono for metadata, Instrument Serif for display, Architects Daughter for handwritten marks. | Font files are served locally with their OFL licenses. |
| Lower sections | Fine dotted separators and compact section titles/content; full site continues below the profile. | Existing homepage sections and routes retained, with frame and typography updated. The QA script captures route and viewport screenshots. |
| Sound | Header toggles the sound state. Reference has a footer player/track credit; no autoplay. | Header sound toggle is global. Footer cassette plays only on user activation and credits “Local Forecast” by Kevin MacLeod under CC BY 4.0. Avatar cue audio remains unavailable and off. |

## Verification and limits

- Local browser QA covers 10 widths, 7 routes, light/dark theme behavior, question selection, avatar speech, profile controls, postcard disclosure, navigation, and responsive image dimensions. See [`HOMEPAGE_QA.md`](HOMEPAGE_QA.md) and [`homepage-qa/`](homepage-qa/).
- Reference screenshots are for private comparison only and are kept in `docs/`; they are not application assets.
- Fine-grained canvas pointer deformation and entrance/page transition timing were not established as stable requirements during inspection; no such response is claimed for the local empty artwork slot.
- The reference canvas' interactive paint deformation is not carried over by the static local image export. Resume remains unavailable because its file has not been provided.
