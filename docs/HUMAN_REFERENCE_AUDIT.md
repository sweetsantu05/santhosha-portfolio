# Human page reference audit

Reference: [krishnagupta.web.app/human](https://krishnagupta.web.app/human)  
Inspected in Chromium at 1440×900 and 390×844, in light and dark mode. Capture and measurement files are saved in `docs/phase5-qa/reference/`.

## Layout and type

- The shared outer frame is 720px on desktop, centered; on mobile it fills the viewport. Navigation is the shared 56px bar.
- The essay uses a 672px content area inside 24px horizontal padding on desktop, and 350px inside 20px padding at 390px.
- The reference's category is compact monospace. Its title is Instrument Serif, 52px/54.08px on desktop and 38px/39.52px at 390px. The supplied title and actual author metadata replace the reference owner's copy.
- Metadata uses 12px/19.2px Geist Mono. Body copy is Geist 16px/30.4px with 22px paragraph spacing. Greeting is italic serif 30px/36px. Pull quotes are italic Instrument Serif 24px/32.4px, indented 16px with a fine left rule.
- Reference article padding is 34px 24px 40px on desktop and 34px 20px 40px on mobile. The audio wrapper is 720px wide and 142px tall including its bottom spacing; player card is 672px ×112px. It has a 44px round play button, two metadata labels, a seek line and elapsed/total labels.
- The six-image painting wall sits below the essay, using square images in white paper prints with rotated, overlapping placement. Its reference control says “see the other 48.” The given photographs and other paintings are not included locally because their authorization was not established.
- The reference uses a near-white `#fdfdfc` page background in light mode and `#0a0a0a` in dark mode. Body text and muted metadata shift appropriately. The local page uses project theme tokens.

## Observed interactions and limits

- The player exposes a play control and has a seek rail and elapsed/total labels. Its source is `music.mp3` on the reference host. The file's reuse license could not be established, so it is not copied or embedded. The local player reuses the existing licensed local music track through the shared sound provider. It does not autoplay; the track is fetched only after a reader presses play. The reference's precise end-of-track/seek keyboard behavior was not verified.
- Clicking a painting opens the reference lightbox. It adds previous/next controls and a full-screen overlay; the “see the other 48” button starts with `aria-expanded=false` and points to `#wall-rest`. The local page reuses that viewer pattern for its two approved pieces with Escape/arrow-key support, focus restoration, and scroll locking. It omits the extra collection because those assets are unavailable/unauthorized.
- The reference's floating article images, cycle-bell recording, and remaining wall art have no matching authorized local assets. They are intentionally omitted rather than copied without permission.
- No fixed reading-progress indicator was observed.
- The reference includes reveal/split classes and scroll-triggered transitions. The local Human page keeps text immediately readable, uses only restrained CSS print hover movement, and respects reduced motion. Fine-grained source animation timings were not independently measured.
- Reference footer and draggable-object pile are shared site-wide and remain provided by `SiteFrame` on Human.

## Reference artifacts

- `phase5-qa/reference/desktop-light.png`
- `phase5-qa/reference/desktop-dark.png`
- `phase5-qa/reference/mobile-light.png`
- `phase5-qa/reference/mobile-dark.png`
- `phase5-qa/reference/measurements.json`

These are private visual comparison artifacts, not production assets. Their screenshots may depict reference artwork; the application only loads assets listed in `ASSET_MANIFEST.md`.
