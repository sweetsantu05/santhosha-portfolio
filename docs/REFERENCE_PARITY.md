# Phase 2.3 — Reference parity record

Reference inspected live: [krishnagupta.web.app](https://krishnagupta.web.app/). Measurements below were taken in Chromium at the listed viewport widths, with both theme states checked. Captures are stored under [`homepage-qa`](homepage-qa/).

## Reference measurements and implementation

| Area | Reference observation | Local implementation / status |
|---|---|---|
| Site frame | Centered 720px column at 1920, 1440, 1366, 1024, and 768 CSS px. At 768 its left edge is 24px; at 430 and below it fills the viewport. Dotted vertical frame edges. | 720px max-width centered frame, 24px tablet inset, full-width mobile, dotted borders. Captured at 320, 360, 375, 390, 430, 768, 1024, 1366, 1440, and 1920px. |
| Header | 56px high, sticky; small serif italic wordmark at left; four text links and sound/theme controls at right. | Rebuilt with local Instrument Serif/Geist, matching layout and two controls. Haptics affordance is placed in the footer. |
| Theme | Near-white `#fdfdfc` with dark text; dark theme near-black `#0a0a0a` with off-white text. | Theme tokens match these observed colors; persistence and route behavior covered by browser QA. |
| Hero artwork | Canvas slot is 720×240 (3:1) on desktop and 390×195 (2:1) at 390px; painterly goldfish painting, counter `01 / 04 · goldfish`, handwritten interaction note and postcard/stamp details. Reference canvas pixels change with pointer movement and click advertises another painting. | The authorized 720×240 rendered canvas is now backed by a local interactive 2D canvas; mobile crops the image into a 2:1 stage and renders 720×360 pixels. The local counter is `01 / 01` because only one approved painting is available. |
| Profile | Overlaps artwork bottom edge: rounded square avatar, 40px Instrument Serif name, compact monospace role line, two-column icon metadata, compact social/action pills. | Recreated layout, type hierarchy, metadata, local time, GitHub/LinkedIn links, availability, education, and question launcher. Email uses the user-provided address with mailto and copy actions; resume is unavailable because no file was supplied. |
| Avatar | Reference layered illustration uses portrait, eyebrow WebP layers and inline SVG eyes/expression. | The authorized original base, brows, and face overlay are stored locally and wired into the existing focus, gaze, expression, blinking, speech, and click interactions. |
| Questions | “Before you hire me” opens selectable questions; choosing one shows an answer and contextual avatar speech. | Recreated as keyboard-accessible question chips with answer and avatar-speech event. |
| Type | Geist body/UI, Geist Mono for metadata, Instrument Serif for display, Architects Daughter for handwritten marks. | Font files are served locally with their OFL licenses. |
| Lower sections | Fine dotted separators and compact section titles/content; full site continues below the profile. | Existing homepage sections and routes retained, with frame and typography updated. The QA script captures route and viewport screenshots. |
| Sound | Header toggles the sound state. Reference has a footer player/track credit; no autoplay. | Header sound toggle is global. Footer cassette plays only on user activation and credits “Local Forecast” by Kevin MacLeod under CC BY 4.0. Avatar cue audio remains unavailable and off. |

## Verification and limits

- Local browser QA covers 10 widths and 8 routes, light/dark theme behavior, visible Q&A answers, avatar speech, profile controls, postcard form/drafts, navigation, responsive artwork, and pile interaction. See [`HOMEPAGE_QA.md`](HOMEPAGE_QA.md) and [`phase6-qa/local/`](phase6-qa/local/).
- Reference screenshots are for private comparison only and are kept in `docs/`; they are not application assets.
- Phase 6 confirmed the reference canvas deformation, route reveal timings, postcard route and mail form, and pile momentum. The local paint deformation and route entrance are implemented with documented differences in [`PHASE_6_INTERACTION_AUDIT.md`](PHASE_6_INTERACTION_AUDIT.md).
- Resume remains unavailable because no resume file was provided.

## Phase 6 interaction status

| Feature | Status | Phase 6 finding |
|---|---|---|
| Homepage, About, Work, case studies, Human | **Verified locally with documented differences** | Shared shell and route content remain; live route entrance timing was measured and local route entrance was added. Local QA covers each route. |
| Navigation and theme | **Implemented with documented differences** | Internal routes, back/forward, persisted theme, and color transition work. Exact theme-switch timing/sound was not verified. |
| Artwork pointer response | **Implemented with documented differences** | Approved goldfish canvas deforms locally and recovers; the reference advertises four paintings. Only one painting is approved/present, so local count is truthful and carousel switching is absent. |
| Avatar and Q&A | **Verified locally; reference timing differs** | Existing authorized avatar interactions remain. Selected answers are visibly rendered and trigger avatar speech. Exact voice/idle timing and avatar cue remain unavailable. |
| Postcard page and stamp selector | **Implemented with documented differences** | Dedicated route, message/signature limits, keyboard/touch alternatives, and the two authorized local stamps work. Additional shuffle art is missing/not approved. |
| Postcard delivery and mailbox | **Implemented locally; live backend setup required** | Postcards use the project's independent Firestore collection, start pending moderation, and only approved notes can be listed. Emulator rules tests pass. Live connection and App Check enforcement require the owner's Firebase configuration; there is no mailto fallback. |
| Draggable pile and throwing physics | **Implemented with documented differences** | Matter.js uses local material profiles, pointer momentum, keyboard movement, collision reactions, proportion-preserving resize, and animated tidy. Toy silhouettes use approximate primitive colliders; exact reference constants and collision paths are unavailable. |
| Cassette and music | **Implemented with documented differences** | One local, attributed track plays only after activation; mute/volume persist; reels spin during playback. Reference audio and reel timing were not fully verified. |
| Sound effects and haptics | **Partly implemented / asset-limited** | No unlicensed cue was reused. Haptics are opt-in and feature-detected; reference tidy is marked `poof`. Physical vibration was not device-tested. |
| `r` keyboard shortcut | **Could not verify** | A transient `sound-pulse` class appeared, but no semantic action/state change was confirmed. No local shortcut was guessed. |
| Initial and route transitions | **Implemented with documented differences** | A first-visit centered portrait moves to the measured profile avatar. Warm visits, direct routes, and reduced-motion preferences bypass the long entrance. Timing and easing are reconstructed from sampled browser frames; source animation code is unavailable. |

Phase 7.1B adds independent Firestore postcard moderation, a first-entry portrait transition, and corrections to toy interaction and tidy behavior. See [`PHASE_7_1B_COMPLETION.md`](PHASE_7_1B_COMPLETION.md), [`ENTRANCE_ANIMATION_AUDIT.md`](ENTRANCE_ANIMATION_AUDIT.md), [`TOY_PHYSICS_PARITY.md`](TOY_PHYSICS_PARITY.md), and [`POSTCARD_SECURITY_AUDIT.md`](POSTCARD_SECURITY_AUDIT.md). The backend is not live until the owner's project is configured; Firebase rules emulator results do not establish a deployed configuration.
| Gallery and mobile | **Implemented with documented differences** | Existing two-artwork gallery viewer remains keyboard/touch accessible. Eight local routes pass all ten requested sizes in light and dark; device-only haptics and touch-drag physics are not hardware-verified. |

The detailed interaction matrix is in [`PHASE_6_INTERACTION_AUDIT.md`](PHASE_6_INTERACTION_AUDIT.md). Local screenshots and route/theme/viewport results are under [`phase6-qa/local/`](phase6-qa/local/); reference captures are under [`phase6-qa/reference/`](phase6-qa/reference/). Additional reference art, a public guestbook service, the reference sound file, and the missing avatar cue remain unavailable for this project.

## Phase 7.1F precision pass

The 2026-12-09 live dimension comparison was performed at 1440 × 900 CSS px, DPR 1, using the same Chromium session conditions for local and reference pages. Shared frame/header measured 720px/56px on both. Home hero measured 720 × 240px on both. Reference/local home title was 40px/40px, reference/local testimonial title 30px/30px, quote 26px/25.92px, and Home testimonial section 268px/289px (local was previously 397px). About testimonial was 268px/274px. Human player's measured geometry is 672 × 114px with 44px control, against a 672px-wide, 112px-high, 44px reference. Full route section measurements and screenshots are indexed in [`PRECISION_VISUAL_AUDIT.md`](PRECISION_VISUAL_AUDIT.md) and [`phase7-1f-qa/`](phase7-1f-qa/).

The duplicate entrance reveal was removed after tracing it to `portfolio:entrance-end` starting a second GSAP reveal after handoff. Five reloads retained the same route-content node. Visibility return now leaves the character asleep until trusted visitor input, overriding the prior Phase 7.1C/1E wording that described immediate return wake. About uses the shared interactive avatar, route toy scenes reset before visible first fall, and root theme snapshot reveals through a registered animated radial mask. See [`PHASE_7_1F_COMPLETION.md`](PHASE_7_1F_COMPLETION.md), [`ENTRANCE_FRAME_ANALYSIS.md`](ENTRANCE_FRAME_ANALYSIS.md), and [`THEME_RADIAL_TRANSITION_VERIFICATION.md`](THEME_RADIAL_TRANSITION_VERIFICATION.md).

This is measured practical parity, not exact source parity. The local testimonials remain development fixtures and are hidden in production; exact toy meshes/source solver values and painting shader data are unavailable; the Human reference audio was not reused without license verification. The 720px shared frame and 56px navigation remain consistent at the audited viewport. Requested multi-viewport and both-theme regression suites are rerun for local routes; live-reference dimensions in this audit are desktop-only.

## Phase 3: About and Work

The live `/about` and `/work` references were inspected in light and dark themes at desktop and mobile sizes. Captures and interaction states are stored in [`phase3-qa/reference/`](phase3-qa/reference/). Both pages use the same 720px site frame, 56px global header, Instrument Serif headings, Geist body text, Geist Mono metadata, narrow editorial copy, fine dotted dividers, and the shared theme control.

The About page follows the reference's breadcrumb and title block, compact narrative section, labeled right-now rows, education row, and human-page link. The original animated local profile illustration is reused in the mobile title block. Santhosha's email has a copy-to-clipboard action. Testimonials are not shown because no authentic testimonials were supplied. Education is limited to the confirmed MCA and completion date.

The Work page follows the reference's introduction, experience heading, dated role, expandable quick summary, progressive long-version details, selected project list, and toolkit. The apprenticeship is marked completed (November 2025–November 2026). Project schematics are explicitly labeled conceptual rather than screenshots. No company logo, employee screenshots, or unsupported outcome metrics were added. Projects remain linked to their existing case-study routes and GitHub repositories; the case-study routes themselves were not expanded.

`npm run test:phase3` checks About and Work at 320, 360, 375, 390, 430, 768, 1024, 1366, 1440, and 1920px in light and dark themes, tests email copy and Work disclosures, and captures desktop/mobile page screenshots under `docs/phase3-qa/`. `npm run test:home` separately checks for homepage regressions.

## Phase 5: Human

The live `/human` reference was inspected at 1440×900 and 390×844 in light and dark themes. Its inner article width is 672px inside the 720px frame (24px desktop inset, 20px mobile); body copy is 16px Geist at 30.4px line height. The title is Instrument Serif at 52px desktop and 38px mobile. Pull quotes are 24px/32.4px serif with a fine left rule. The 672px player is 112px high with a 44px play button, compact monospace labels, seek rail, and time display. Reference page and measured DOM captures are under `phase5-qa/reference/`.

The local `/human` route presents Santhosha's supplied first-person draft as editable data, with date, word count and reading duration derived from that copy. It reuses the global sound provider and the existing locally stored CC BY 4.0 instrumental track; the player supports play, pause, seek, progress, loading, and failure state without autoplay. The reference music file was not reused because no reuse license was established. The artwork section shows only the locally authorized eye thumbnail and goldfish painting and credits both to the user's brother. Remaining gallery items and expansion are omitted pending authorization/assets. The existing draggable pile and footer remain shared through `SiteFrame`.

See [`HUMAN_REFERENCE_AUDIT.md`](HUMAN_REFERENCE_AUDIT.md), [`PHASE_5_COMPLETION.md`](PHASE_5_COMPLETION.md), and [`phase5-qa/`](phase5-qa/). Automated width/theme checks cover the requested ten widths; audio is only loaded after the reader presses Play. The reference's floating in-essay photo groups, bell sound, and 48-piece collection are not reproduced because those assets/recordings are outside the available authorization and are not required to make the supplied essay readable.

## Phase 7.1C correction

The shared footer toy scene now preserves above-stage spawn positions and drops items with a one-time-per-mount stagger on first viewport entry. Physics drag uses a Matter constraint and distinct per-object shapes, with physical stage boundaries and a multi-region character collision. Authorized local toy SVGs remain transparent and borderless except for keyboard focus. The local implementation approximates, rather than claims identity with, source physics constants and silhouette meshes. See [`PHYSICS_COLLISION_AUDIT.md`](PHYSICS_COLLISION_AUDIT.md) and its reference/local recordings.

The full homepage portrait entrance now replays on every normal full root load, including warm refresh; deep routes and reduced motion bypass it. The browser favicon uses the local authorized portrait and the navigation wordmark is unchanged. Hidden-tab title changes immediately and wake animates closed/open eyes. The raster avatar no longer follows the pointer with fractional whole-layer transforms. Theme transitions use a control-origin View Transition where supported and registered color-variable interpolation as fallback. Automated responsive, TypeScript, build, Firestore emulator, and browser-to-emulator results are in [`PHASE_7_1C_COMPLETION.md`](PHASE_7_1C_COMPLETION.md).


## Phase 7.1D ? Human gallery, rendering, and media correction

Phase 7.1D supersedes the earlier Phase 5 Human-page notes that described a two-image wall, no expansion, and no reading progress. The user later authorized the brother-owned original Human gallery artwork, character/toy illustrations, and associated interaction design. The current route includes all 54 local artworks, 6-print scroll composition, 48-item thumbnail wall, original full-image viewer, and Human-only scroll progress.

Reference-derived gallery geometry and ordering are documented in [`HUMAN_GALLERY_PARITY.md`](HUMAN_GALLERY_PARITY.md). Responsive screenshot evidence (11 widths, both themes) and interaction recordings/results are in [`phase7-1d-qa/local`](phase7-1d-qa/local/). `TOY_RENDERING_AUDIT.md` records the CSS origin of rectangular toy backplates and the alpha-aware fix. `FAVICON_RENDERING_AUDIT.md` records PNG rendering and checks.

The one unresolved parity difference is `/music.mp3`: its reuse license could not be confirmed, so the Human player displays the reference layout and static waveform in an explicit unavailable state. It does not substitute the other locally licensed song. Browser tab chrome and real-device touch dragging were not captured/verified. No deployment was performed.

## Phase 7.1E updated reference notes

The 2026-12-09 route audit is in [`UPDATED_REFERENCE_AUDIT.md`](UPDATED_REFERENCE_AUDIT.md) with route screenshots and control/interaction data in `phase7-1e-qa/reference/`. The reference has nine manually selectable testimonial entries on Home/About and a visible Instagram link. The local carousel uses fictional preview-only entries in development and hides unverified entries in production. Instagram points to the owner's supplied profile. The plural `/postcards` is live; `/postcard` is 404. The reference Human audio points to `/music.mp3` and remains excluded due to unclear licensing. The source's exact theme timing, painter shader values, entrance timing, sound effects, and physics constants remain unverified. See `THEME_TRANSITION_PARITY.md`, `FINAL_ENTRANCE_FIX.md`, and `LIVE_POSTCARD_CONFIGURATION_STATUS.md`.

## Phase 7.1G interaction and entrance pass

The local footer remains a shared, draggable 13-toy Matter.js scene. The camera produces bounded Polaroid prints from the locally authorized 54-image gallery, and the local viewer supports download and Escape. Double-clicking or keyboard-activating the magnifier opens a 2.6× clipped live local view. The flute plays an original synthesized phrase; the cassette uses the existing licensed local track and movement-responsive volume/tape effect. The name button animates the hero letters and plays a synthesized phrase. Interactions and known evidence limits are detailed in `TOY_INTERACTION_MATRIX.md` and `PHASE_7_1G_COMPLETION.md`.

Repeated Playwright root loads exercised light/dark mode, warm/disabled cache, and desktop/mobile frames. The destination avatar now crossfades into the landing portrait to address the observed blank handoff. Local route availability and horizontal overflow were checked at eleven widths (320 through 1920 CSS px). Evidence is in `phase7-1g-qa/local/`. The source's exact audio recordings/tones and Matter constants remain unavailable; synthesized cues and physics remain explicitly approximations. No authorized local source art was missing, and nothing was deployed.
