# Phase 9.4 — testimonial and postcard refinement

## Changes

- The old stamp perforation mask was composed across the stamp artwork. The shared stamp now separates the painting from the paper and applies one scalable SVG alpha silhouette only to the ivory paper layer. A light paper texture is clipped to that silhouette. The homepage-only filter and blend treatment that altered painting colors has been removed.
- The shared stamp rendering is used for home thumbnails, selection choices, the selected composition, and approved mailbox cards. Rotation, selection, shuffle, drag-and-drop, and audio hooks remain in place. Dark mode keeps the paper ivory and the postcard message legible.
- The testimonial carousel keeps its entries centralized, renders only verified recommendations in production, and hides itself when none are verified. It now derives its count and pagination from the available entries, supports keyboard and touch navigation, uses the existing interaction sound, and honors reduced-motion preferences. The development-only sample disclaimer is not rendered in production. No names, companies, photographs, logos, or LinkedIn links are shown.
- Fixed the existing postcard regression assertion so it ignores the new stamp component’s nested paper/artwork spans. Its previous selector incorrectly treated those spans as decorations.

## Verification

- `npm run typecheck` — passed.
- `npm run build` — passed. Vite reports the existing large JavaScript chunk warning for the PDF worker and application chunks.
- `npm run test:fix10-postcard-ui` — passed: four contact stamps loaded, shuffle and selection passed, one approved Firestore postcard rendered, contact email copy passed, 10 responsive theme/width cases passed, and no browser errors.
- `scripts/phase94-qa.mjs` — passed: carousel keyboard, touch swipe and stable-height checks; stamp selection, shuffle and drag-and-drop; approved mailbox preview; 66 combinations across 11 widths, two themes and DPR 1/2/3 without horizontal overflow; production excludes unverified testimonial samples.
- No new postcard was submitted. The existing approved Firestore postcard was used for preview verification. Firebase submission and moderation logic were not changed.

## Captures

Before captures are from the prior rendering, before this refinement. After captures are from the updated local implementation.

- Before: [small stamps](before/small-stamps-1440-dark.png), [large stamp](before/large-stamp-1440-dark.png), [testimonials](before/testimonials-desktop-dark.png)
- After: [home stamp thumbnails, dark](after/home-small-stamps-desktop-dark.png), [home stamp thumbnails, light](after/home-small-stamps-desktop-light.png), [small stamp close-up](after/home-small-stamp-closeup.png)
- After: [selector stamps](after/postcard-selector-stamps-closeup.png), [selected stamp close-up](after/postcard-selected-stamp-closeup.png), [approved postcard stamp close-up](after/approved-postcard-stamp-closeup.png)
- After: [postcard composition, light](after/postcard-composition-desktop-light.png), [postcard composition, dark](after/postcard-composition-desktop-dark.png), [approved postcard preview](after/approved-postcard-preview.png)
- After: [testimonials, desktop dark](after/testimonials-desktop-dark.png), [testimonials, desktop light](after/testimonials-desktop-light.png), [testimonials, mobile dark](after/testimonials-mobile-dark.png), [390px postcard, dark](after/postcard-390-dark.png)
- Detailed browser results: [TEST_RESULTS.json](TEST_RESULTS.json)

## Remaining limitations

- The four local testimonial entries are explicitly unverified samples and remain development-only. The production carousel stays hidden until genuine recommendations are confirmed by the portfolio owner.
- Live postcard submission was not attempted, to avoid creating a real Firestore record during visual regression. Existing approved record retrieval was verified.
