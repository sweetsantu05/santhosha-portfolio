# Avatar implementation — Phase 2.2

## Illustration and privacy

The avatar is an original layered SVG drawn with independent head, hair, eyebrows, eye whites, pupils, eyelids, moustache, beard, mouth, neck, and shoulder groups. Its monochrome ink-on-white style follows the reference portfolio's editorial illustration direction and the appearance traits in the request: short swept-up dark hair, natural brows, no glasses, moustache, and a light chin beard.

The specified `design-references/IMG_9112.jpeg` file was not present in this project or the supplied attachment directory during implementation. I did not inspect or use any other personal photo. The exact photo path is listed in `.gitignore`, and the photograph is not used or published. The illustration is based on the written description only; facial resemblance has not been verified. Supply the named photo in the local ignored folder if you want a closer reviewed likeness.

## Interaction design

- The avatar follows the pointer across the page while it is visible. Pupil vectors are normalized and clamped, with GSAP `quickTo` interpolation and a small head tilt.
- A small speech bubble appears contextually: “curious?” on approach, “hey!” on a click, “oh, hi.” on a quick repeat click, “still here?” after inactivity, and “yes?” on keyboard focus.
- The expression state is stored on the SVG control (`neutral`, `curious`, `happy`, `surprised`, `sleepy`), with blinking tracked as a separate transient `data-blinking` state, without pointer-driven React renders. CSS swaps simple mouth shapes; GSAP handles pupil, brow, and head motion.
- Blinking uses randomized intervals. Pointer tracking and blink/idle timelines suspend while the avatar is outside the viewport or the document is hidden. Reduced-motion users receive the static illustration and can still focus or activate the button.
- A brief, one-time avatar entrance fades and settles the character without blocking the page. The reference screenshot places an avatar in the ordinary “say hi” content; no full-screen loading overlay was observed or added.
- Avatar audio is routed through the global SoundProvider. It remains silent until a local cue asset is installed and explicitly enabled; global mute is respected and no audio loads before a user click.

## Validation

The avatar checks are included in `scripts/homepage-qa.mjs`: responsive bounds, eye tracking, head movement, approach expression, speech-bubble position/text, click and rapid-click expressions, blinking, touch pointer delivery, and reduced-motion behavior. Run `npm run typecheck`, `npm run build`, and `npm run test:home` with the Vite server running.

## Remaining asset needs

- The reference photograph at `design-references/IMG_9112.jpeg` was unavailable, so the SVG cannot yet be compared against it.
- No avatar cue audio was supplied. The optional cue remains disabled; add a licensed local file and attribution before enabling it.
