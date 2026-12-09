# Footer toy rendering audit

## Cause

The authorized toys are inline SVG illustrations with transparent viewBox space. Inspection did not find a raster matte behind the art. The visible paper-like rectangles were produced by the `.pile-object` button styles carried over from an earlier card presentation: border, radius, background, padding/box shadow, plus hover/drag filters applied to the rectangular button box. The interaction wrapper is larger than the visible strokes of some toys, so a wrapper shadow exposed the box shape.

## Correction

The interaction element remains the Matter.js body/hit target, but is reset to transparent, borderless, shadowless, and nonselectable. The SVG stays overflow-visible and supplies the artwork. Lift shadows now use CSS `drop-shadow()` on the SVG child so they follow painted alpha. Keyboard users retain a `:focus-visible` indicator; ordinary pointer focus has no rectangle. Image dragging and selection are disabled only on toy controls. Character/dialogue text and normal page text keep their standard selection behavior.

## Preserved behavior and checks

The 13 original SVG toys remain in `src/assets/toys/`. Gravity, contact geometry, collisions, throws, boundaries, tidy, and keyboard movement are unchanged. The 7.1D browser run measured a transparent background, zero border, and no idle box shadow on a toy. The Phase 7.1C physics suite covers body bounds, release movement, tidy, and collision responses. Dark idle and ticklish screenshots are in `phase7-1d-qa/local/`; the updated browser recording includes the footer character response.

Limit: physical drag with a finger on a real phone/tablet was not hardware-tested.
