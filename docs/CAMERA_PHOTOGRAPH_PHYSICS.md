# Camera photographs and physics

## Reference evidence and authorization

The public reference browser probe showed one camera click creating one small physical print; the photo viewer opened that print. The user also reports that prints can be saved and closed. The existing 54-image local gallery is covered by the Phase 7.1D authorization record, so the camera uses only its local `featuredPaintings` subset. It does not fetch the reference-hosted camera image.

## Implementation

`DraggableScene.tsx` cycles the six already featured local paintings in a predictable order. A click creates one Polaroid with a local thumbnail and a matching Matter.js body. Prints fall, collide, drag, throw, and join the existing tidy arrangement. The scene caps the print count at eight and removes the oldest print's DOM node and Matter body when the cap is reached. Route unmount clears all prints with the scene.

Activating a print opens its corresponding local full-resolution gallery image in a modal, with close, backdrop, Escape, and download controls. Closing leaves its physical body in place. The camera receives a short shutter movement; a strong full-screen flash and reference shutter recording were not observed and are not added.

## Verification and differences

`phase7-1g-local-qa.mjs` checks one print per click, viewer open/close, and the downloaded local filename. `phase7-1g-qa/local/camera-developed.png` captures the print in the scene. The reference's entire photo-pool selection logic, exact print sizing/physics, camera flash and shutter audio were not established; the current deterministic rotation and tuned rectangle are local choices.
