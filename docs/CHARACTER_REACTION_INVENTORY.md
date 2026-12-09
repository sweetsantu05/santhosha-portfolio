# Character reaction inventory

## Footer object reactions

| Trigger in local build | Object | Verified dialogue | Expression | Sound | Timing / verification |
|---|---|---|---|---|---|
| Nearby pointer click/release, or collision with footer character | Book | ow, that’s a whole book. | surprised | None | Local cooldown 850ms, display 2.2s; source trigger timing not verified |
| Same | Cassette | hey, that’s my mixtape. | curious | None | Local cooldown 850ms, display 2.2s; source trigger timing not verified |
| Same | Camera | no photos, please. | sleepy | None | Local cooldown 850ms, display 2.2s; source trigger timing not verified |
| Same | Phone | that phone is heavier than it looks. | surprised | None | Local cooldown 850ms, display 2.4s; screenshot-supported text |
| Same | Watch | ow, that’s metal. | surprised | None | Local cooldown 850ms, display 2.2s; source trigger timing not verified |
| Same | Duck | did that just squeak? | curious | None | Local cooldown 850ms, display 2.2s; source trigger timing not verified |
| Same | Tumbler | careful, that’s glass! | surprised | None | Local cooldown 850ms, display 2.4s; screenshot-supported text |
| Same | Hourglass | ow, that’s heavy. | surprised | None | Local cooldown 850ms, display 2.2s; source trigger timing not verified |
| Same | Feather | what the... feather? | curious | None | Local cooldown 850ms, display 2.2s; source trigger timing not verified |
| Same | Flute | that’s a flute, not a stick. | curious | None | Local cooldown 850ms, display 2.4s; screenshot-supported text |
| Same | Shell | hey, careful with the shell. | surprised | None | Local cooldown 850ms, display 2.2s; source trigger timing not verified |
| Same | Magnifier | careful, that’s glass! | surprised | None | Local cooldown 850ms, display 2.4s; source trigger timing not verified |
| Same | Tripod | None configured | Neutral | None | No attributable text verified; avoids inventing copy |

All timing numbers above are local implementation choices. The original may trigger some lines on pointer down, movement, throw or impact; the local build uses nearby click/release and body collision. Collision reactions use the Matter.js collision event. Sound identifiers are absent because a licensed matching source effect was not established. The site’s existing licensed music remains separately controlled by the sound provider.

## Avatar and tab visibility

| Event | Response | Evidence / behavior |
|---|---|---|
| Click the profile avatar | Real session click counter increments; every 8th click says “you've poked me N times. we're friends now.” | Screenshot verifies the eight-poke line; number reflects actual clicks. Counter is session-local and resets on reload/navigation remount. |
| Idle | “sorry, long day.” with sleepy face | Screenshot verifies copy; exact trigger condition is not established, local timer is documented in `ProfileAvatar.tsx`. |
| Tab hidden | Sleepy expression after 2.4 seconds; title changes to “i noticed you left.” after 1.4 seconds | Screenshot supports title and sleep state. Delays are local approximations; animation loop stops while hidden. |
| Return after >0.9 seconds away | “you're back. i didn't go anywhere.” and curious face; route title restored | Screenshot supports the line. Exact reference timing is unverified. |
| Drag toy | Footer portrait pupils follow the pointer within a bounded range; character lean and facial expression follow reactions | Local interactive reconstruction; source gaze limits/timing were not measured. |

The dark and light portrait base, brows, pupils and mouth use the original locally stored layers. The two presentations share the expression vocabulary where the layers support it; this does not assert that reference avatar and footer character have identical behavior.

## Phase 7.1C correction

The original implementation did not consistently map the inventory's `dialogue` property to the speech event's `message`, so a collision could change expression without showing its line. Events now explicitly carry `message`, `expression`, priority, and `kind` (`pickup` or `impact`). A paced browser throw of the phone into the footer character verified the existing phone line and an impact event. The reaction uses separate head, shoulder, and torso collision bodies and a brief directional shake. Pickup is separately identified; the existing inventory copy is reused.

Tab sleep/wake is delivered through the same page-level presence listener. Hidden state closes the SVG overlay eyes; returning holds the closed pupils, opens them, raises the curious expression, and displays the known return sentence. QA verifies the API event sequence, not an OS-level recording of background-tab scheduling. Other reaction rows above are inventory/copy status, not individually re-tested impact behaviors in 7.1C.
