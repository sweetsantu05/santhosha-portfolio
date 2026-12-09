# Avatar rendering fix — Phase 7.1C

## Root cause

The authorized `public/avatar/me.webp` is a 640×640 original. The profile frame renders it at 112×112 desktop and 92×92 mobile; the brows and facial details are separate original layers/vector overlay. The former pointer-follow behavior applied fractional rotation and vertical translation to the entire 173% raster portrait layer. Expression transitions also rotated/scaled the same layer, while the entrance and reveal sequences temporarily transformed the avatar's parent. Browsing, cursor tracking, blinking, and repeated interaction could therefore leave the raster layer sampled between device pixels, which looked softer than a fresh page render.

## Fix

- Keep the base portrait layer stationary during cursor tracking and expression changes. Pointer gaze moves only the vector pupil overlays; expression movement remains in eyebrows, eyelids, pupils, and mouth.
- Remove the profile avatar's initial scale/fade animation and skip the duplicate avatar reveal after the shared entrance. The entrance itself measures the destination and clears its temporary filter/opacity styles on completion, with a recovery path if the target is missing or motion is disabled.
- Keep the original authorized local portrait and brow sources. No replacement portrait or upscaled derivative was introduced.
- Sleep closes the pupils and shows the existing closed-lid SVG paths; wake holds the closed eyes briefly, opens the eyelids and pupils, then raises the curious brow and shows the recorded return line.

## Verification

`npm run test:phase7.1a`, `npm run test:phase7.1b`, and the Phase 7.1C browser run all passed without browser errors. Browser checks verified the original image loaded at 640 px, the homepage entrance completed on first and warm reload, avatar interaction remained available, hidden-tab title/wake handling worked, and theme switching retained the loaded image. Captures are in [`phase7-1c-qa/local/`](phase7-1c-qa/local/).

The screenshot before interaction is [`profile-avatar-dark.png`](phase7-1c-qa/local/profile-avatar-dark.png). The local recorded browser run includes portrait entrance and avatar visibility interactions. Rendering was visually inspected after removing the whole-art transforms.

## Limits

Sharpness was checked in Chromium at the tested desktop viewport and responsive tests cover down to 320 px. It was not compared with a pixel-difference sharpness metric on every GPU/browser/device-pixel ratio. The raster base is intentionally 640 px and is not replaced for extreme-DPR cases. The entrance briefly scales the portrait as a shared element; final CSS and GSAP transforms are cleared afterward.
