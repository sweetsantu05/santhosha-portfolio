# Homepage visual audit

Audited on 19 November 2026 with headless Chrome and Playwright against `https://krishnagupta.web.app/`. Captured the reference at desktop (1440 × 900) and mobile (390 × 844), plus full-page captures. The external reference is a live page; screenshots are audit artifacts and are not used as portfolio assets.

## Reference observations

- **Content width and alignment:** At 1440px, the main content is a centered column about 720px wide. The navigation and footer align to that column; the content inside the identity block has a modest inset.
- **Navigation:** A small serif monogram sits at left, with understated lowercase links at right. At 390px the navigation remains on one row.
- **Hero proportions:** A wide artwork canvas is approximately 720 × 240 at desktop. At mobile it runs edge to edge and is approximately 390 × 152. The identity block follows the art; the portrait overlaps its lower-left edge.
- **Typography:** Large names and section labels use a narrow editorial serif. Body copy is sans serif; small location, role, time, and link details use compact metadata styling. Exact font files were not identified.
- **Palette and dividers:** The page is white with dark type, restrained gray metadata, fine dotted separators, and color concentrated in the artwork.
- **Content order:** Artwork, identity and profile details, question entry, About, experience, case studies, testimonials, contact, and footer. About and experience use long-form text. Case studies use side-by-side project media and summaries.
- **Mobile layout:** The artwork fills the viewport width. The profile image overlaps the artwork; profile details stack below. Section copy uses roughly 20px side insets, and project media stacks.
- **Interactions:** The page exposes a `before you hire me` button and six question prompts. Clicking a prompt displays a speech-bubble answer. The artwork is a 720 × 240 canvas. A click on a question was reproduced in the audit browser; its answer bubble appeared in the captured screenshot. Precise artwork physics, hover timing, and touch behavior were not reverse engineered.
- **Footer:** The original includes additional personal illustration, sound controls, and details beyond the scope of this homepage phase.

## Implementation choices based on the audit

Phase 2.3 supersedes the initial art and avatar choices recorded above. With the user's explicit authorization, the homepage now uses a local export of the reference goldfish canvas and the original layered profile illustration; the reference eye painting is also used in the postcard stamp. See [REFERENCE_PARITY.md](REFERENCE_PARITY.md) and [ASSET_MANIFEST.md](ASSET_MANIFEST.md) for current status and asset provenance. The centered frame, dotted separators, profile composition, and responsive layout remain in place.

The fish, water rings, bubbles, and brush strokes are original vector paths. System Georgia/Arial fonts are deliberate licensed-safe approximations. White page background, muted metadata, and a restrained warm accent approximate the observed palette; no pixel-perfect or exact-font claim is made.

## Known differences and limits

- The reference artwork is a vivid painterly canvas. This portfolio uses a custom vector goldfish because Santhosha’s own artwork was not supplied.
- The reference uses a personal portrait; this version uses an original typographic monogram tile.
- Verified content is more limited. The experience section contains the supplied Wise Work role and areas of work; project descriptions, per-project technology stacks, screenshots, and repository links were not supplied. The AI-powered job matching project is omitted until its details are available.
- No testimonials, email, resume URL, clock, sound player, or decorative personal assets were invented.
- Exact font identities, color values, animation timings, and touch physics on the reference remain unverified.

Screenshots are stored in `docs/homepage-qa/` for local and reference comparison.

## Phase 2.1 updates

The former homepage-only 720px shell and wider non-home shell have been replaced by one shared 720px `SiteFrame`, matching the measured reference screenshot at 1440px. All routes now share responsive margins, navigation controls, the footer, and the reusable object pile. The original fish and avatar illustrations, theme/audio systems, and QA outcomes are detailed in `docs/VISUAL_FIDELITY_CORRECTION.md` and `docs/INTERACTION_QA.md`.
