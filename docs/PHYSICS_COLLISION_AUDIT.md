# Physics and collision audit — Phase 7.1C

## Root causes found

- Setup called the resize boundary routine immediately after creating bodies above the stage. That routine clamped their negative starting Y coordinates into the stage, placing every item at the top together and defeating the intended drop.
- Dragging previously changed body positions directly on pointer events. This let the grabbed toy skip solver collision checks and pass through other toys.
- Collision shapes were mostly uniform rectangles, including silhouettes whose artwork is narrow or irregular.
- Character collisions used a single broad block, and impact events did not reliably map the existing dialogue field to the speech message field.
- Existing SVG toys have transparent page backgrounds and no drawn white mat; the scene's current CSS had no persistent object border. The unwanted rectangle was not present in the local authorized SVG source. Scene styles now explicitly retain transparent art and only show focus rings on keyboard focus.

## Current implementation

Matter.js remains the only physics engine and owns position, rotation, gravity, collisions, and release velocity. A single `requestAnimationFrame` loop uses fixed 120 Hz steps (up to ten catch-up steps) with 12 position iterations, 10 velocity iterations, and five constraint iterations. It pauses when the scene is hidden/offscreen or the document is hidden. Bodies use material-specific density, friction, air resistance, restitution, and sleep thresholds.

The 13 authorized objects use circles for the pocket watch and shell; a trapezoid for the tripod; a convex feather; compound circle/trapezoid geometry for the duck; compound cap/neck geometry for the hourglass; a lens and handle for the magnifier; and chamfered rectangles for the book, cassette, camera, phone, tumbler, and narrow flute. The flute body is only 12 CSS-scaled pixels high, versus 16 pixels for its artwork. The feather's body is narrower than its 62-pixel art width. These are silhouette approximations, not traced paths.

Pointer dragging uses a Matter constraint anchored at the pointer's original grab offset. Pointer targets are clamped to the stage and advanced at a bounded rate to reduce tunneling and excessive release forces. Pointer capture is released on up, cancellation, visibility loss, and tidy. Throw velocity comes from measured target movement and is capped. Left and right walls and a floor are physical bodies. Out-of-bounds recovery corrects numerical escapes, including high upward motion. Resizing rebuilds boundaries, scales body geometry, and preserves positions and drag target.

The toy drop starts once when the scene first enters the viewport, staggered 92 ms between objects; it does not replay on route navigation while the shared layout remains mounted. Reduced motion settles the pile without the drop. Tidy cancels active drag/drop/reset work, zeros velocity, animates each body to a packed row, then returns it to dynamic simulation.

The character uses separate head, shoulders, and torso collision bodies. Collision-start events, an impact speed threshold, reaction priority/cooldown, and an eased shake avoid continuous shaking during contact. Existing object-specific dialogue and expressions are passed through explicitly. No new dialogue or impact sound was added.

## Evidence and verification

- Reference motion recording: [`phase7-1c-qa/reference/page@ef6ed6d45a544c58d1abe159da416e2a.webm`](phase7-1c-qa/reference/page@ef6ed6d45a544c58d1abe159da416e2a.webm).
- Reference observations: [`physics-observations.json`](phase7-1c-qa/reference/physics-observations.json). It records the original book/cassette slow push, phone throw, and tidy action.
- Local recording: [`page@a3d648372407e2a6acfb3c9fc7d8f962.webm`](phase7-1c-qa/local/page@a3d648372407e2a6acfb3c9fc7d8f962.webm).
- Local QA: [`phase7-1c-results.json`](phase7-1c-qa/local/phase7-1c-results.json), including a 13-object staggered fall, a paced physics drag/release, the phone-specific impact dialogue, an oriented-rectangle flute/book separation check with subpixel tolerance, attempted drags against both side boundaries, tidy, and no browser errors.
- Both-theme transparency captures: [`pile-settled-dark.png`](phase7-1c-qa/local/pile-settled-dark.png) and [`theme-light.png`](phase7-1c-qa/local/theme-light.png).
- Responsive route/theme suite: `npm run test:phase6` passed 8 routes × 10 viewport widths × 2 themes. Phase 7.1B browser QA also passed its drag/cancel, tidy, resize, and postcard form checks.

## Limits

The captured original is a behavioral comparison, not an instrumented source physics implementation. Local and original constants cannot be claimed identical. QA verifies the recorded tested paths, not every possible toy pair, every high-speed corner case, touch hardware, or all resize-during-drag combinations. The oriented-rectangle stress check allows .75 CSS px for solver/angle rounding; visible penetration beyond that threshold fails. The irregular silhouettes are approximated, and collision geometry can differ from visible ink by a few pixels. No live device haptics check was performed. Continue to review the saved videos if tuning these values further.
