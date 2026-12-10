# Toy physics parity

The footer toy scene uses Matter.js with gravity, floor and side bounds, material-specific friction/restitution/air resistance, pointer drag and release velocity, keyboard movement, character collision reactions, and a tidy action. The simulation pauses when hidden or outside the viewport and respects reduced motion. Touch cancellation now drops without throwing; only one pointer can own the drag. Resizing updates boundaries and body scale while preserving positions proportionally. Tidy animates the body and redraws on each tween update before returning it to dynamic simulation.

The reference's exact physics constants and source collision paths are not exposed. The local art uses circles for round items, a trapezoid for the tripod, and rectangles for other objects; silhouettes are not all represented by traced collision polygons. Matter contact is an approximation, not a claim of identical source physics. See `docs/TOY_ASSET_INVENTORY.md` for the original illustration inventory.

Browser QA covers throw movement, keyboard controls, tidy completion, resize stability, pointer cancellation, mobile layout, and collision-triggered dialogue where reproducible. It cannot certify physical haptics on every device.

## Phase 7.1E sound effects

The shared sound provider now synthesizes distinct base pitches by toy and event envelopes for pickup, drag, release, floor/toy collision, character contact, tidy, and theme. Collision-start uses relative pre-step velocity and a per-pair cooldown; low-impact resting contact is ignored. Existing mute and volume preferences apply. These original synthesized tones are a local approximation; they are not the source recordings and exact reference timbre/volume have not been measured. Real-device speaker output and haptics require device QA.

## Phase 7.1C correction

The earlier description above is superseded where it describes primitive shapes for most irregular toys or a delayed/clamped initial state. The initial resize clamp was the reason the bodies appeared pre-positioned. It is removed. The scene now retains offstage Y coordinates until the intersection-triggered staggered Matter drop begins. Pointer drag uses a bounded physics constraint instead of direct body-position writes. Geometry includes compound duck/hourglass/magnifier shapes, a convex feather, a narrow flute, round watch/shell, tripod trapezoid, and chamfered rectangular toys. The character uses separate head, shoulder, and torso bodies. See [`PHYSICS_COLLISION_AUDIT.md`](PHYSICS_COLLISION_AUDIT.md).

Reference and local videos, impact-dialogue test, settled screenshot, responsive suite, and current QA results are stored in [`phase7-1c-qa/`](phase7-1c-qa/). Test results do not establish exhaustive collision coverage, touch-hardware quality, or identical source constants.

## Phase 7.1G physical special interactions

Camera prints are added as bounded Matter.js bodies using local authorized gallery thumbnails; they share the stage floor, drag, throw, collision, and tidy behavior. The print's active full-size viewer is a separate accessible modal, and the body stays in the stage when the viewer closes. New prints evict the oldest after the configured cap of eight. The magnifier uses one original Matter body; its optical representation is an inert DOM clone and creates no physics body. The cassette's flexible ribbon is a bounded Verlet-style particle chain drawn to a stage canvas and anchored to the moving cassette; tidy clears/retracts it. These interactions were exercised in Playwright on desktop; the route/overflow suite covers widths down to 320px but does not certify physical mobile drag feel. See `CAMERA_PHOTOGRAPH_PHYSICS.md`, `MAGNIFYING_GLASS_IMPLEMENTATION.md`, `CASSETTE_TAPE_SIMULATION.md`, and `phase7-1g-qa/local/`.
