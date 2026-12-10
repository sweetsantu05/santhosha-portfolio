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


## Phase 7.1D character interaction

| Trigger | Dialogue | Eyes / brows / mouth | Blush | Local animation / verification |
|---|---|---|---|---|
| Activate the footer illustration by click/tap, Enter, or Space | that tickles. | Original face overlay retains gaze/brows; rest mouth fades and the original smile path appears | Original blush paths fade to 0.72 opacity | Short tickle wiggle, 1.8s reaction lifetime; Playwright verified dialogue, expression, blush, and character-anchored bubble. |

The interaction inventory above documents 12 toy-specific configured pickup/collision lines. They use the original SVG toy set and dialogue already stored in `src/data/toyReactions.ts`; the reference-specific examples are flute, phone, tumbler, and the shared glass warning for magnifier. The tripod has no verified line and is deliberately silent. Phase 7.1C browser QA verified the phone collision line; Phase 7.1D verified the direct tickle interaction. The remaining per-toy impact triggers and expression timings were not individually re-recorded against the live site, so they are not claimed as timing-parity measurements.

## Phase 7.1E sleep and theme additions

The single existing `CharacterPresence` listener dispatches sleep/wake events and owns the hidden-tab title. The profile portrait now animates a small Z marker while sleepy, holds eyelids closed, and responds to pointer enter with `hey, i can't see.` and click with `i wasn't sleeping. i was thinking.` The return line remains `you're back. i didn't go anywhere.` Dark theme switch uses the screenshot-observed `who turned off the lights?`; light theme copy is a local approximation. Trigger text comes from supplied screenshots; exact durations and native tab-return trigger timing are not asserted. The footer scene synthesizes a theme tone through the shared sound provider.

## Phase 7.1F sleep and return correction (supersedes immediate-wake descriptions above)

When the document becomes hidden, the root route title changes immediately to `i noticed you left.` and the visible profile avatar becomes sleepy. On visibility return, the normal title is restored but the portrait remains asleep with closed eyes/indicators. Return alone and programmatic scroll do not wake it. The first trusted pointer move, click, touch, wheel, or relevant keyboard interaction triggers the shared wake event; browser QA exercised trusted pointer movement and confirmed `you're back. i didn't go anywhere.` with curious expression. The updated regression assertions are in `scripts/phase7-1c-qa.mjs` and `scripts/phase7-1f-local-qa.mjs`.

The About heading now uses the same `ProfileAvatar` expression engine instead of a static image; a browser click produced a happy expression. Theme response remains shared for visible portraits, while sleep suppresses theme speech until the character is active. Exact source timing and every About keyboard/theme/toy interaction have not all been separately filmed in this phase.

## Phase 7.1G shared synthesized reaction audio

Character speech lines now call `SoundProvider.speakCharacter`, which makes short formant-like oscillator syllables on the shared AudioContext. Expression changes use brief generated cues. The flute and musical-name controls also use the shared context; the name button stops the flute phrase before starting its two-wave letter motion. These are locally synthesized approximations, not copied reference recordings. They honor the site's mute/volume controls. Exact reference timbre and syllable timing are unavailable. Browser evidence is in `phase7-1g-qa/local/phase7-1g-results.json`.
