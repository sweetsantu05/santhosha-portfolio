# Theme transition parity — Phase 7.1E

The supplied reference captures show a soft radial reveal originating near the theme control. Source implementation and exact timing were not observable. The existing shared theme control is retained: it captures the control center, commits one theme state through the View Transition API, and reveals that new root snapshot with a feathered radial mask. It persists the existing preference and dispatches one theme-change event so the footer character can react. There is no second theme provider or duplicate application tree.

The radius is registered as an animatable CSS length. The mask has a 46px soft edge and expands over 720ms. These values are local tuning choices, not measured reference values. Browser support without View Transitions falls back to the existing instant theme change; reduced motion also skips the reveal. Repeated toggles use a ref for the latest theme and commit exactly one target state per click.

The dark switch reaction uses the screenshot-observed line “who turned off the lights?” and surprised expression. The light-theme response is local copy and is not claimed as reference dialogue. Sound is synthesized through the existing sound provider and follows its mute preference.

Evidence and limitations: screenshots from route audit and local Phase 7.1E QA; exact edge softness, origin offset, duration, reverse behavior, source sound and reaction timing remain unverified against source instrumentation.
