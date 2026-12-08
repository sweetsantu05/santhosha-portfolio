# Toy physics parity

The footer toy scene uses Matter.js with gravity, floor and side bounds, material-specific friction/restitution/air resistance, pointer drag and release velocity, keyboard movement, character collision reactions, and a tidy action. The simulation pauses when hidden or outside the viewport and respects reduced motion. Touch cancellation now drops without throwing; only one pointer can own the drag. Resizing updates boundaries and body scale while preserving positions proportionally. Tidy animates the body and redraws on each tween update before returning it to dynamic simulation.

The reference's exact physics constants and source collision paths are not exposed. The local art uses circles for round items, a trapezoid for the tripod, and rectangles for other objects; silhouettes are not all represented by traced collision polygons. Matter contact is an approximation, not a claim of identical source physics. See `docs/TOY_ASSET_INVENTORY.md` for the original illustration inventory.

Browser QA covers throw movement, keyboard controls, tidy completion, resize stability, pointer cancellation, mobile layout, and collision-triggered dialogue where reproducible. It cannot certify physical haptics on every device.
