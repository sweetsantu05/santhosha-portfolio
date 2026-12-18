# Phase 9 mobile physics report

## Scope

This change repairs the existing Matter.js playground and its touch-first toy interactions. It does not change routes, Firebase, postcard submission, or production hosting. No deployment was performed.

## Findings and fixes

- The toy renderer positioned artwork using the full registry dimensions, while several collision bodies used manually shortened bounds. The feather, flute, hourglass-adjacent pieces, and magnifying glass could visually extend beyond the collider. The undersized registry overrides were removed so collision bodies use the same dimensions as their rendered toys.
- Pointer coordinates were converted from the stage rectangle without compensating for CSS scaling. Pointer positions now map from the displayed rectangle into the measured physics-world dimensions.
- The character collider used screen-space rectangle measurements directly. It now converts those measurements into stage coordinates, including when the stage is scaled.
- A zero-size ResizeObserver update could overwrite valid world dimensions before the next layout. Zero-size updates are now ignored, and nonzero resize updates preserve toy positions and scale.
- A pointer cancellation could be interpreted as a short tap. Canceled gestures now discard momentum, release capture, reset drag styling, and never invoke tap actions. Lost pointer capture uses the same cleanup path. Additional pointers are ignored while one drag is active.
- Camera detachment previously allowed an immediate re-snap while the pointer was still moving the camera away. Attachment now requires a close contact-point match and valid orientation. After intentional detachment, the camera must pass a wider release distance before proximity can attach it again.
- Mobile scene height and character size now respond to the actual viewport height and width. Physics boundaries remain active in the Matter.js world. Stage clipping only contains visual overflow and is not the boundary solution.

The engine remains the existing single Matter.js engine with a fixed timestep, capped substeps and velocity recovery. The existing ResizeObserver, visibility pause, reduced-motion handling, collision resolution, and single animation loop remain in use.

## Camera and photography

The camera attaches to the tripod through a zero-length Matter constraint after contact-point and orientation checks. The attached toys share a noncolliding pair group. Dragging either object detaches them. The attach tolerance is narrower than the release threshold to reduce repeated snapping.

Camera activation now has a 600 ms cooldown, a roughly 110 ms flash centered on the camera, a roughly 150 ms recoil, and a generated print ejected from the camera lens with its own Matter body and directional momentum. Prints develop over 1.45 seconds, are capped at eight, can be dragged and thrown, open in the enlarged viewer, close through Escape or the close control, and link to the authorized full-resolution local gallery image for saving. Photo and shutter timers are cleared on tidy and unmount. Reduced-motion mode skips the development wait and flash animation.

Photo actions use the existing shared character speech and expression events, with varied dialogue for taking, viewing, and moving a print. The phone remains a physically draggable toy with its material sound and pickup/collision reactions. The hourglass now turns over on tap. The magnifier now opens on a single touch, and its cloned page remains live-updated within the lens.

## Screenshots

The pre-change comparison is an earlier local Phase 7.1C scene capture at a 1440px CSS viewport. A pre-change phone-width screenshot was not present in the supplied files, so a true mobile before-and-after pair could not be made without inventing baseline evidence.

![Earlier local 1440px playground baseline](screenshots/before-phase9-scene-1440-dark.png)

The following captures were produced after these changes. Viewport labels indicate CSS viewport width and theme.

![320px light theme](screenshots/stage-320-light.png)

![390px dark theme](screenshots/stage-390-dark.png)

![1440px light theme](screenshots/stage-1440-light.png)

![Mobile enlarged photo viewer](screenshots/photo-viewer-mobile-dark.png)

The browser regression also captures 320px and 390px light/dark scenes, 1440px light/dark scenes, and the post-tidy mobile state in `docs/phase9/screenshots/`.

## Verification limits

Viewport, orientation, and touch emulation were tested in Chromium. Physical iPhone Safari, physical Android Chrome, Firefox, and WebKit were not available in this session. The camera attachment regression uses a development-only deterministic geometry event to place camera and tripod at the valid contact point, then exercises the real production proximity, snap, constraint, and detachment code. It does not replace a manual physical-device gesture check.

See `TEST_RESULTS.json` for the executed browser matrix and individual interaction results. The mobile browser suite passed against the latest changes. TypeScript checking and the production build also passed. The production build reports the existing warning for JavaScript chunks larger than 500 kB.
