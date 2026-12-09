# Favicon rendering audit

## Cause and fix

The previous SVG icon embedded `/avatar/me.webp` via an image element. That composition rendered blank in the reported tab. Replaced it with the reference portrait icon files served locally as `public/favicon-32.png` and `public/favicon-192.png`; `index.html` now declares those PNG variants and a matching Apple touch icon, with a cache-busting query token.

## Verification

Playwright confirmed the icon links exist, returned HTTP 200 and `image/png`, and the 32px PNG has the expected 32?32 IHDR dimensions. The 192px original portrait was present locally. Both PNGs were inspected. A Chromium page capture cannot include the browser's tab chrome here, so the actual system/browser tab presentation was not independently screenshot-verified. No favicon file is missing.
