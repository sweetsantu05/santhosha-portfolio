# Playground toy interaction inventory

All registered footer toys are available on desktop and mobile. They share Matter.js drag, throw, rotation, floor/wall and toy collision behavior, pointer capture, keyboard arrow movement, Home-to-tidy, pickup/collision sound, and reduced-motion support. Mobile input was exercised through Chromium touchscreen emulation. Browser and device limitations are listed in `TEST_RESULTS.md`.

| Toy | Tap action | Special interactions and sound | Character reaction | Status |
|---|---|---|---|---|
| Book | Pickup/page-flip effect | Physics rotation, paper impact | On collision or pickup | Implemented |
| Cassette | Play/pause the existing cassette track | Spool animation, tape trail while dragged, movement gain changes with motion | Mixtape line and collision reactions | Implemented |
| Camera | Take a local-gallery photograph | Shutter, flash, recoil, lens-side print ejection, cooldown | Varied photo-taking lines | Implemented |
| Nokia phone | Generic toy pickup sound | Physical collisions and Nokia pickup tone | Phone-specific collision line | Implemented with pickup and physics actions |
| Pocket watch | Pickup/tick sound | Rotates and collides as a circular body | Metal impact reaction | Implemented with pickup and physics actions |
| Rubber duck | Duck sound on pickup | Compound duck-shaped body, collisions and rotation | Duck reaction | Implemented with pickup and physics actions |
| Glass tumbler | Glass material pickup sound | Thin glass-shaped collider and impacts | Glass warning on collision | Implemented with pickup and physics actions |
| Hourglass | Turns over on tap | Sand sound on pickup, hourglass compound collider | Heavy-object reaction | Implemented |
| Peacock feather | Feather flutter pickup sound | Feather-shaped collider, low-mass motion | Feather reaction | Implemented with pickup and physics actions |
| Flute | Plays a short sequence selected by touch position | Synthesized notes and flute-specific material sound | Musical response | Implemented |
| Nautilus shell | Shell resonance on pickup | Circular shell collider and soft collision response | Shell warning on collision | Implemented with pickup and physics actions |
| Magnifying glass | Opens or closes the page magnifier on one tap | Live mirrored page in a 2.6× lens, Escape to close | Glass warning on collision | Implemented |
| Tripod | Pickup sound; has no separate action while unmounted | Accepts camera only at the head mount with suitable orientation; camera can be intentionally detached | Camera-connection dialogue | Implemented |
| Generated photograph | Opens the enlarged photo viewer | Physical body, paper collisions, dragging/throwing, Escape/close control, full-image save link | Varied view/drop lines | Implemented |

The current registry contains thirteen built-in toys. There is no separate remote control or bin in `src/data/footerToys.ts`, so neither was added as an unrequested decorative object. Tidy-up is the existing cleanup action. It clears prints, attachment constraints, pending scene timers, tape state, and active drag state, then resets registered toy positions and rotations.

Sound effects use the existing SoundProvider and synthesized reference effect engine. Sound preference and volume continue to be controlled by the shared site setting. Physical-device audio-unlock behavior still needs a real iOS/Android check.
