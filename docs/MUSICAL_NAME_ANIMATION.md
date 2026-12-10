# Musical name animation

The home heading now has a compact flute-note button next to “Santhosha Mohananda.” The heading retains a single full accessible name, while decorative per-letter spans are hidden from screen readers. A GSAP timeline gives the visible letters two short, staggered rises and returns them to their original transforms; the heading's layout box does not change.

The button plays a fixed short synthesized melody through the shared `SoundProvider` AudioContext, pauses the separate cassette song first, and can stop the current sequence on a second click. Reduced-motion handling in the shared GSAP configuration and existing global CSS continues to apply. Sound is gated by the global sound preference. The footer character receives the existing happy reaction channel.

Reference evidence confirms the small `play my name on a flute` control enters a playing state and starts audio-source nodes. The exact note data, amplitude/beat synchronization, character response, and letter timing were not established; the local tune and animation are deliberate approximations. Local QA checks the pressed state, changing letter transforms, and oscillator scheduling; see `phase7-1g-qa/local/musical-name-active.png`.
