# Visual fidelity correction

## Shared frame

`SiteFrame` now wraps every registered route, navigation, recurring draggable pile, and footer. The frame is centered, capped at 720px, and uses 32px desktop / 18px mobile side margins when the viewport is narrower. This value comes from the existing 1440 × 900 live-reference capture in `docs/homepage-qa/reference-1440x900.png`: its outer vertical guides are at approximately x=360 and x=1080, a 720px inner frame. The previously separate homepage width and 1120px non-home token caused the mismatch. The new token and responsive shell remove that split. Page internals still set their own text widths and layouts.

## Homepage composition and artwork

- Kept the editorial banner/profile arrangement and replaced the monogram tile with an original illustrated SVG character. Its eyes track within a clamped range, the head tilts subtly, it blinks at irregular intervals while visible, and it reacts to click/touch. It remains a complete static drawing with reduced motion enabled.
- Enriched the original goldfish SVG with layered fin shapes, a gold gradient, hand-drawn scale texture, paper grain, watercolor-like displacement, additional water marks, and a subdued dark-theme treatment. Pointer and touch response remains GSAP-driven.
- Preserved the existing identity, role, education, location, GitHub, LinkedIn, question controls, and postcard entry. No portrait, email address, or additional professional claims were invented.

## Shared controls and recurring components

- Added an appearance toggle initialized before the app paints from a saved choice or the system color preference. Its choice persists across routes and reloads.
- Added a global sound provider and compact navigation controls. Playback is intentionally disabled because the locally hosted licensed MP3 was not supplied. A README gives the required local path and attribution; the footer contains the title, artist, source, and CC BY 4.0 license links.
- A haptics control appears only when `navigator.vibrate` exists. Enabling it vibrates only after the explicit button gesture. Physical-device behavior was not verified.
- Added a reusable draggable object pile with original desk-themed pieces, pointer/touch throw movement, arrow-key movement, and a GSAP tidy-up action. The shared pile appears on each route.
- Added an empty-ready artwork gallery component that renders only supplied entries; no personal artwork or Human page content was created.

## Visual evidence and limits

The local desktop and mobile route captures are in `docs/homepage-qa/`. The 720px frame and narrow/mobile margins match the measured reference capture. The page still uses system fonts and its own SVG illustrations in place of the reference's unknown font files, painted artwork, and portrait. The browser reference's “press r” footer note is visible in rendered text, but its key response could not be observed through the available reference capture, so no shortcut was guessed or added.
