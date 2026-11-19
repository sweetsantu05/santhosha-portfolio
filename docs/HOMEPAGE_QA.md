# Homepage QA

Run on 19 November 2026 with the Vite development server and Playwright controlling installed Chrome. The script is `scripts/homepage-qa.mjs`; screenshots are written under `docs/homepage-qa/`.

## Viewports

The page was checked at all requested sizes: 1920 × 1080, 1440 × 900, 1366 × 768, 768 × 1024, 390 × 844, 375 × 812, and 360 × 800. An additional 320 × 740 check covers the stated minimum width.

At every width, the document stayed within the viewport, the heading fit, the artwork stage and goldfish stayed within their layout bounds, and the navigation fit. The mobile navigation remained on one row; the artwork became edge to edge and the profile details stacked. The postcard entry stayed within the artwork column at every tested viewport.

## Interactions and routes

- Q&A entry opens; a question opens and closes by keyboard (Enter/Space), and the answer becomes visible with its `aria-expanded`/`aria-controls` state updated.
- Goldfish responds to pointer movement and touch input. With reduced motion enabled, it still responds through a color change while transform motion is disabled.
- Postcard entry opens and closes its local note; it does not claim to mail anything.
- The About and project links navigate to their routes. All seven routes returned HTTP 200.
- No browser console or page errors were observed.

## Build checks

- `npm run typecheck` passed.
- `npm run build` passed (`tsc -b` and Vite production build; 79 modules transformed).

## Screenshot comparison and known differences

Desktop and mobile reference screenshots were captured alongside local screenshots during the live reference audit. In the final automated rerun, the reference host could not be reached because the browser reported `ERR_NETWORK_ACCESS_DENIED`; local viewport and interaction checks completed successfully. The 720px centered desktop column, wide art banner, compact profile, small lowercase headings, dotted dividers, one-row mobile navigation, and edge-to-edge mobile art are reproduced as close observed approximations.

The reference's painterly goldfish canvas and portrait are replaced by original SVG artwork and a monogram tile. Longer employment narratives, project media and implementation details, testimonials, and reference-specific sound/clock/footer features are not represented because they were not supplied or are outside Phase 2. System fonts are used because the exact reference fonts could not be verified.
