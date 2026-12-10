# Physics body comparison

Local scene uses Matter.js with named toy material values and custom circle/trapezoid/compound/vertex bodies in `DraggableScene.tsx`; source inventory is in `src/data/footerToys.ts`. The production build now isolates its 146.86 kB scene chunk, and browser verification confirmed all 13 configured objects mount after approaching the footer.

Existing public-probe object dimensions/shapes are summarized in `docs/PHYSICS_COLLISION_AUDIT.md` and `docs/TOY_PHYSICS_PARITY.md`. This pass did not extract current reference mass, friction, damping, solver step, throw velocity, penetration, or stack settling. Thus the presence of per-object bodies is verified from source, while numerical physical parity is unverified. Do not infer that the reference shares Matter.js constants.
