# Phase 7.1G toy interaction matrix

## Evidence labels

- **Reference observed** means a behavior was seen in the public browser probe or visible in a user-supplied reference screenshot.
- **User reported** means the Phase 7.1G request or its screenshots described the behavior.
- **Local implemented** means the current portfolio has the behavior, without claiming that its timing or sound is identical to the reference.
- **Unverified** means the interaction was not confirmed and has not been guessed into the site.

All thirteen illustrations are authorized local SVGs under `src/assets/toys/`. The local simulation uses the corresponding dimensions and Matter.js body recipes in `src/data/footerToys.ts` and `src/components/layout/DraggableScene.tsx`.

| Object / asset | Local body | Reference evidence | Local behavior and reset | Sound / dialogue | Mobile / status |
|---|---|---|---|---|---|
| Book · `book.svg` | Chamfered rectangle, paper | Basic draggable object; special actions not established | Gravity, throw, collision, keyboard move, tidy | Existing configured line; local pickup/impact synthesis | Pointer/touch drag; special behavior unverified |
| Cassette · `cassette.svg` | Chamfered rectangle, plastic | User reports click playback, movement-sensitive music, and unwinding tape; screenshot shows tape outside cassette | Click toggles attributed local track. Shaking starts a finite Verlet ribbon; tidy retracts it. Movement smoothly attenuates the track while it is playing. | Kevin MacLeod track remains separately attributed; locally synthesized cues and the speech line remain approximate | Touch drag supported; local behavior implemented, exact source gain/tape reset timing unverified |
| Camera · `camera.svg` | Chamfered rectangle, wood | Reference probe: one click created one in-scene print using a reference-hosted image. User confirms prints can be opened, saved, and closed. | One click creates one local-gallery Polaroid; at most eight remain. Each has gravity/collision/drag, a full-image viewer, Escape/backdrop close, and a direct download. Tidy lays prints with the other objects. | Local shutter motion and pickup tone; reference shutter sound/flash not confirmed | Tap to shoot, tap print to open; implemented against the authorized local gallery |
| Nokia phone · `nokia.svg` | Chamfered rectangle, plastic | Supplied screenshot confirms “that phone is heavier than it looks.” No keypad/ringing action verified | Existing physics and character collision | Existing configured dialogue and synthetic cues | Pointer/touch; keypad behavior unverified |
| Pocket watch · `watch.svg` | Circle, metal | No special action established | Existing physics, collisions and tidy | Existing configured dialogue and local tones | Pointer/touch; hands/ticking unverified |
| Rubber duck · `duck.svg` | Compound torso/head/bill, rubber | User-supplied magnifier screenshot shows the lens over the duck; special duck function not established | Existing compound-body physics; the lens shows a live local page clone | Existing configured dialogue; squeak is not claimed as reference parity | Touch drag and magnification; squeak unverified |
| Glass tumbler · `chai.svg` | Chamfered rectangle, glass | Supplied screenshot confirms “careful, that’s glass!” | Existing collision and character response | Existing configured line; exact glass contact sound unverified | Pointer/touch; local reaction |
| Hourglass · `hourglass.svg` | Compound top, neck, and bottom bodies, wood | No sand/flip action confirmed | Existing compound physics | Existing configured line and local cues | Pointer/touch; sand animation unverified |
| Peacock feather · `feather.svg` | Convex feather polygon, soft | No special feather interaction established | Existing feather physics and character response | Existing configured line only; source trigger and special tickle unverified | Pointer/touch |
| Flute · `flute.svg` | Narrow chamfered rectangle, wood | User reports flute sound; screenshot confirms the line “that’s a flute, not a stick.” The reference probe observed Web Audio nodes after flute interaction, but did not establish the note sequence. | Tap plays a short synthesized three-note phrase; keyboard activation works. Different horizontal positions choose different pitches. | Shared AudioContext synthesis; flute phrase stops when the name melody starts | Tap/keyboard; mobile touch supported, exact melody unavailable |
| Shell · `nautilus.svg` | Circle, glass | No special shell sound established | Existing physics and character response | Existing configured line and local tone | Pointer/touch; shell acoustics unverified |
| Magnifier · `magnifier.svg` | Compound glass lens and handle body | Reference probe: double-click activates a `page-magnifier` layer; user screenshots show a 2.6× circular lens on duck, flute, page copy and dotted boundaries | Double-click or keyboard activation opens a clipped 2.6× view of the live local `.site-shell`; cloned content is inert and mirrors moving toy transforms. Escape closes; the physical body remains in place. | Local pickup cue; no reference magnifier sound established | Double-click/keyboard; touch double-tap where the browser emits `dblclick` |
| Tripod · `tripod.svg` | Trapezoid, metal | No special collapse or interaction verified | Existing physics | No dialogue configured | Pointer/touch; special action unverified |

## Camera catalog and image rights

Prints cycle through the existing `featuredPaintings` local gallery data. Both thumbnail and full-size paths are local `/artwork/human-gallery/...` files authorized in the Phase 7.1D record. The source camera's complete randomization rule and full photo pool were not established, so the local sequence is deterministic and bounded. Nothing hotlinks the reference.

## QA

The reference probe records are in `phase7-1g-qa/reference/`; local screenshots, video, and `phase7-1g-results.json` are in `phase7-1g-qa/local/`. The scripted local pass checks toy count, camera creation, viewer/download/close, 2.6× lens activation, flute oscillator creation, musical-name motion, tape rendering, ten entrance reloads, and horizontal overflow at the eleven requested widths. It does not certify sound timbre, touchscreen hardware, or unverified per-toy reference reactions.
