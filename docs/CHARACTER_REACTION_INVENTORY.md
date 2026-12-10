# Character reaction inventory

## Targeted Fix 03 — progressive speech (2026-12-10)

The public reference [me.js](https://krishnagupta.web.app/me.js) and [sound.js](https://krishnagupta.web.app/sound.js) were inspected in headed Chrome. Mutation traces are in `docs/speech-qa/reference-frames.json`; About/footer computed bubble styles are in `reference-bubbles.json`. The reference uses **48 ms per text character**, with no text punctuation pauses or cursor, progressively growing text, and a hold added after typing. The default hold is 1900 ms; individual reactions vary. Its sound uses sawtooth excitation, a 190 Hz base pitch with deterministic variation, two formant filters (five vowel pairs), a 6 ms attack and an 80 ms oscillator lifetime. Spaces and punctuation are silent. Reference sound schedules slightly longer punctuation gaps independently of text; local sound deliberately shares the reveal clock to avoid accumulated drift. Reference mouth changes are reaction poses, not a universal per-letter talking animation.

**Root causes fixed:** profile/footer state setters inserted the complete sentence directly, and expiry timers started immediately rather than after typing. The former sound routine scheduled a capped syllable burst independently. In addition, `Number(localStorage.getItem(...))` turned a missing volume preference into zero. The default is now 0.55. The shared `useCharacterSpeech` hook owns grapheme reveal, voice onset, completion, reading hold, exit, interruption and cleanup. Screen readers get the complete line once, separate from the visual reveal; reduced motion shows complete text without repeated sound. Visibility loss, scroll out of view during typing, replacement, mute and unmount stop speech nodes. Natural gaze and reaction-specific mouth/brow/blush poses remain; no unverified generic mouth flapping was introduced.

**Count methodology:** apostrophes are normalized, repeated strings count once, and `{n}`/local `{{count}}` is one template. The inspected shared reference registry has **100 mappings, 95 unique fixed strings, 3 unique templates, 6 hover greeting variations, and 21 collections**. This establishes that registry's inventory, not every line elsewhere on the reference website. Krishna's career answers are excluded. Before this fix the local shared catalog had **32 mappings, 30 unique fixed strings and 1 template**; now it has **208 mappings (107 profile, 101 footer), 100 unique fixed strings and 3 templates**. All 95 reference fixed lines and all 3 templates have local catalog counterparts: **0 missing verified shared-registry lines**. Six genuine local career answers and five existing entrance greeting choices are separate from these catalog counts. Local catalog expressions: **10**; the opening additionally retains its closed-eye smile. The reference exposes six mood modifiers (brows up, skeptical brow, crossed brows, open mouth, smile, blush), plus continuous pupil/eyelid/gaze controls. Local audio has **1 speech synthesis profile and 5 expression cue types**; the latter remain local approximations.

**Scope and limits:** normal clicks, rapid/continued pokes, eighth-click milestones, hover greetings, theme changes, wake, object reactions, strong impacts, overhead/head contact and tidy use contextual collections. All catalog records are also reachable through a development-only preview event, including rare visit/close/flirt variants. Visit-history scheduling, near-miss thresholds, multi-hit flirting and exact original trigger probabilities are not fully mirrored; a preview reachability pass is not proof of identical natural trigger behavior. Exact reverb/stereo/phone filtering, expression cue sounds and audible timbre equality are not claimed. Audio checks prove synthesis scheduling, pitch variation and mute cancellation, not a listening comparison. Entrance timing and its greeting handoff were preserved.

**Verification:** `scripts/speech-local-qa.mjs` checks partial-to-complete text, replacement, pitch variation, mute, About's bubble, zero missing shared reference copy, every profile/footer catalog entry, seven footer routes and sleep/wake. Results: `docs/speech-qa/local-results.json`. Existing targeted opening regression passed all theme/device/cache combinations with zero blank/fade failures. Production build includes TypeScript checks. Original toy physics and music architecture are retained; they were not subjected to a new full audit.

<details>
<summary>Verified shared-reference copy and local mapping IDs</summary>

All rows below use the shared 48 ms renderer and formant voice, with the bubble anchored to its character. “Both” expands to the two IDs shown in braces. Preconditions follow the named collection; preview-only rare trigger scheduling is subject to the limits above. Each entry is backed by the public shared registry; toy pickup/contact timing remains a local mapping. Exact facial configuration, priority and hold are in `src/data/characterReactions.ts`.

| Reaction ID | Authorized copy | Context / trigger | Instance | Expression |
|---|---|---|---|---|
| reference.{profile,footer}.hello.0 | hi :) | hello | both | contextual |
| reference.{profile,footer}.hello.1 | oh, hello. | hello | both | contextual |
| reference.{profile,footer}.hello.2 | hey you. | hello | both | contextual |
| reference.{profile,footer}.hello.3 | oh hi :) | hello | both | contextual |
| reference.{profile,footer}.hello.4 | hello there. | hello | both | contextual |
| reference.{profile,footer}.hello.5 | hi. make yourself at home. | hello | both | contextual |
| reference.{profile,footer}.awake.0 | oh! you're still here. | awake | both | contextual |
| reference.{profile,footer}.awake.1 | i wasn't sleeping. i was thinking. | awake | both | contextual |
| reference.{profile,footer}.awake.2 | huh? i'm up, i'm up. | awake | both | contextual |
| reference.{profile,footer}.awake.3 | sorry, long day. | awake | both | contextual |
| reference.{profile,footer}.awake.4 | you're back. i didn't go anywhere. | awake | both | contextual |
| reference.{profile,footer}.awake.5 | just resting my eyes. | awake | both | contextual |
| reference.{profile,footer}.back.0 | oh, you're back. | back | both | contextual |
| reference.{profile,footer}.third.0 | third time. we should talk. | third | both | contextual |
| reference.{profile,footer}.again.0 | you again :) | again | both | contextual |
| reference.{profile,footer}.again.1 | visit number {n}. i'm keeping count. | again | both | contextual |
| reference.{profile,footer}.again.2 | okay, you like it here. | again | both | contextual |
| reference.{profile,footer}.again.3 | at this point, just email me. | again | both | contextual |
| reference.{profile,footer}.away.0 | back after {n} days :) | away | both | contextual |
| reference.{profile,footer}.dark.0 | who turned off the lights? | dark | both | contextual |
| reference.{profile,footer}.dark.1 | hey, i can't see. | dark | both | contextual |
| reference.{profile,footer}.dark.2 | okay, night mode. | dark | both | contextual |
| reference.{profile,footer}.dark.3 | finally, some peace. | dark | both | contextual |
| reference.{profile,footer}.light.0 | too bright. | light | both | contextual |
| reference.{profile,footer}.light.1 | my eyes. | light | both | contextual |
| reference.{profile,footer}.light.2 | warn me next time. | light | both | contextual |
| reference.{profile,footer}.light.3 | ah, daylight. | light | both | contextual |
| reference.{profile,footer}.poke.0 | hm? | poke | both | contextual |
| reference.{profile,footer}.poke.1 | yes? | poke | both | contextual |
| reference.{profile,footer}.poke.2 | i'm right here. | poke | both | contextual |
| reference.{profile,footer}.poke.3 | that tickles. | poke | both | contextual |
| reference.{profile,footer}.poke.4 | okay, hi. | poke | both | contextual |
| reference.{profile,footer}.poke.5 | what's up? | poke | both | contextual |
| reference.{profile,footer}.poke.6 | you rang? | poke | both | contextual |
| reference.{profile,footer}.annoyed.0 | stop it. | annoyed | both | contextual |
| reference.{profile,footer}.annoyed.1 | okay, okay. | annoyed | both | contextual |
| reference.{profile,footer}.annoyed.2 | hey! | annoyed | both | contextual |
| reference.{profile,footer}.annoyed.3 | that's enough. | annoyed | both | contextual |
| reference.{profile,footer}.annoyed.4 | seriously? | annoyed | both | contextual |
| reference.{profile,footer}.annoyed.5 | i'm trying to work here. | annoyed | both | contextual |
| reference.{profile,footer}.ignoring.0 | i'm not here. | ignoring | both | contextual |
| reference.{profile,footer}.ignoring.1 | nobody's home. | ignoring | both | contextual |
| reference.{profile,footer}.ignoring.2 | you can't see me. | ignoring | both | contextual |
| reference.{profile,footer}.ignoring.3 | i'm invisible now. | ignoring | both | contextual |
| reference.{profile,footer}.lots.0 | you've poked me {n} times. we're friends now. | lots | both | contextual |
| reference.{profile,footer}.hit.0 | ow. | hit | both | contextual |
| reference.{profile,footer}.hit.1 | hey! | hit | both | contextual |
| reference.{profile,footer}.hit.2 | rude. | hit | both | contextual |
| reference.{profile,footer}.hit.3 | what did i do? | hit | both | contextual |
| reference.{profile,footer}.hit.4 | i felt that. | hit | both | contextual |
| reference.{profile,footer}.hit.5 | i was going to use that. | hit | both | contextual |
| reference.{profile,footer}.hit.6 | careful with that. | hit | both | contextual |
| reference.{profile,footer}.hard.0 | ow!! | hard | both | contextual |
| reference.{profile,footer}.hard.1 | okay, that was on purpose. | hard | both | contextual |
| reference.{profile,footer}.hard.2 | why would you do that? | hard | both | contextual |
| reference.{profile,footer}.flirt.0 | okay, is this how you flirt? | flirt | both | contextual |
| reference.{profile,footer}.flirt.1 | you could've just said hi, you know. | flirt | both | contextual |
| reference.{profile,footer}.flirt.2 | keep this up and i'll think you like me :) | flirt | both | contextual |
| reference.{profile,footer}.flirt.3 | is this your way of saying hi? | flirt | both | contextual |
| footer.toy.duck | did that just squeak? | duck: pickup/contact | footer | curious/surprised |
| footer.toy.camera | no photos, please. | camera: pickup/contact | footer | sleepy |
| footer.toy.book | ow, that's a whole book. | book: pickup/contact | footer | curious/surprised |
| footer.toy.chai | careful, that's glass! | chai: pickup/contact | footer | curious/surprised |
| footer.toy.magnifier | careful, that's glass! | magnifier: pickup/contact | footer | curious/surprised |
| footer.toy.nautilus | hey, careful with the shell. | nautilus: pickup/contact | footer | curious/surprised |
| footer.toy.nokia | that phone is heavier than it looks. | nokia: pickup/contact | footer | curious/surprised |
| footer.toy.cassette | hey, that's my mixtape. | cassette: pickup/contact | footer | curious/surprised |
| footer.toy.watch | ow, that's metal. | watch: pickup/contact | footer | curious/surprised |
| footer.toy.hourglass | ow, that's heavy. | hourglass: pickup/contact | footer | curious/surprised |
| footer.toy.flute | that's a flute, not a stick. | flute: pickup/contact | footer | curious/surprised |
| footer.toy.feather | what the... feather? | feather: pickup/contact | footer | curious/surprised |
| reference.{profile,footer}.close.0 | whoa. | close | both | contextual |
| reference.{profile,footer}.close.1 | that was close. | close | both | contextual |
| reference.{profile,footer}.close.2 | hey, watch it. | close | both | contextual |
| reference.{profile,footer}.close.3 | missed me. | close | both | contextual |
| reference.{profile,footer}.close.4 | nice try. | close | both | contextual |
| reference.{profile,footer}.onHead.0 | ...really? | onHead | both | contextual |
| reference.{profile,footer}.onHead.1 | is there something on my head? | onHead | both | contextual |
| reference.{profile,footer}.onHead.2 | can someone get that off me? | onHead | both | contextual |
| reference.{profile,footer}.onHead.3 | am i a shelf now? | onHead | both | contextual |
| reference.{profile,footer}.onHead.4 | i can feel that, you know. | onHead | both | contextual |
| reference.{profile,footer}.offHead.0 | thank you. | offHead | both | contextual |
| reference.{profile,footer}.offHead.1 | phew. | offHead | both | contextual |
| reference.{profile,footer}.offHead.2 | that's better. | offHead | both | contextual |
| reference.{profile,footer}.offHead.3 | okay, i can think again. | offHead | both | contextual |
| reference.{profile,footer}.offHead.4 | you're a good person. | offHead | both | contextual |
| reference.{profile,footer}.offHead.5 | i like you. | offHead | both | contextual |
| reference.{profile,footer}.offHead.6 | okay, you're my favourite now. | offHead | both | contextual |
| reference.{profile,footer}.offHead.7 | you can stay. | offHead | both | contextual |
| reference.{profile,footer}.above.0 | don't you dare. | above | both | contextual |
| reference.{profile,footer}.above.1 | put that down. | above | both | contextual |
| reference.{profile,footer}.above.2 | i can see that, you know. | above | both | contextual |
| reference.{profile,footer}.above.3 | don't even think about it. | above | both | contextual |
| reference.{profile,footer}.above.4 | think carefully. | above | both | contextual |
| reference.{profile,footer}.tidy.0 | much better. | tidy | both | contextual |
| reference.{profile,footer}.tidy.1 | finally. | tidy | both | contextual |
| reference.{profile,footer}.tidy.2 | look at that. neat. | tidy | both | contextual |
| reference.{profile,footer}.tidy.3 | my mom would be proud. | tidy | both | contextual |
| reference.{profile,footer}.tidy.4 | it won't last. | tidy | both | contextual |
| reference.{profile,footer}.tidy.5 | okay, now i can find things. | tidy | both | contextual |

</details>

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

## Targeted character dialogue and expression correction

The reaction catalog now contains **32 entries**: 19 profile reactions and 13 footer-character reactions (12 toy contacts plus the direct tickle interaction), across 14 trigger categories. The profile pool no longer contains duplicate `...` slots; ordinary clicks select among the existing lines without repeating a recent line, and every eighth activation still uses the real session count. Existing dialogue is retained and tagged as reference-observed, screenshot-supported, user-reported, or existing local copy. The catalog records expression, sound cue, timing, priority, and interaction context alongside each line. The legacy `toyReactions` export is derived from this catalog.

Previously, click dialogue was selected from a fixed modulo array (including duplicate silence entries), profile speech bypassed the shared speech audio, and global toy/speech events had no target—so a footer toy could make both character instances speak. The milestone entry also carried descriptive context that the old catalog lookup mistakenly treated as a required filter, making the eighth-click line unreachable. Page-wide theme and wake reactions now go to the one character instance nearest the viewport center; direct profile and footer interactions are scoped to their own character. About already shared the profile reaction handlers, but its portrait wrapper clipped the sibling speech bubble on narrow screens. The wrapper now lets the bubble extend outside while the avatar button continues to crop its illustration.

The verified implementation scope is the configured dialogue and local expression/audio behavior, not a claim that all source-site timing was measured. The tripod remains silent because no line was attributable to it. Theme copy shown in screenshots is retained; missing source-specific idle/poke/impact timings remain local behavior. No entrance-overlay or toy-physics code was changed for this correction.
