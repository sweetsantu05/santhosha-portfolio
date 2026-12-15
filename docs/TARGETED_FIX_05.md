# Targeted Fix 05

Implemented locally in `C:/Dev/santhosha-portfolio`. Not deployed.

The authorized reference uses **Canvas 2D**, a 170px image analysis grid, Sobel gradients and a structure tensor to orient four passes of tapered `Path2D` brush strokes. It uses saturation 1.18, deterministic stroke placement, a 64 CSS px interaction radius, translational/rotational springs, and a progressive repaint lasting approximately 2.8 seconds. It does not use a CSS photo filter or WebGL. Source: [public renderer](https://krishnagupta.web.app/painting.js); inspected snapshot: [painting.js.txt](fix05/painting.js.txt).

The adapted instance retains that algorithm, all four original crops, previous-frame blending, sound routing, touch/keyboard controls and idle brush sweeps. React owns its observers, listeners, animation frame and timers; late asynchronous builds are invalidated on cleanup. Rendering uses a DPR cap of 2. Krishna remains the default **03 / 04**.

The hero now has a cream perforated stamp with a hover-only postcard label, a truthful handwritten margin note, the requested lowercase name/tagline, exactly four metadata rows, and a dynamic Asia/Kolkata weekday clock. Social controls share one wrapping container. The 32px separator uses the reference's 8px dot grid, .6px dot radius, theme colors and dotted horizontal boundaries. About retains Santhosha's biography.

The mobile counter is hidden at 560px and below. About navigation is hidden at 520px and below; “case” is shortened at 360px and below, matching the observed reference CSS. The portrait is 92px on mobile with a 40px artwork overlap; desktop uses 112px with a 34px overlap. Name words wrap naturally. Social controls occupy two rows at 360–414px and safely use three at 320px.

## Changed application files

- `src/components/home/painterlyRenderer.ts` (new), `InteractivePainting.tsx`
- `src/components/home/HeroArtwork.tsx`, `HeroArtwork.css`
- `src/components/home/PostcardLink.tsx`, `PostcardLink.css`
- `src/components/home/HeroIntroduction.tsx`, `HeroIntroduction.css`, `BengaluruClock.tsx`
- `src/components/layout/Navigation.tsx`, `Navigation.css`, `SectionDivider.tsx`, `SectionDivider.css`
- `src/pages/HomePage.tsx`, `HomePage.css`
- `src/components/audio/SoundProvider.tsx` (optional stroke intensity forwarded to the existing sound engine)

Authorization/provenance is recorded in `docs/ASSET_MANIFEST.md`. Existing changes from earlier tasks were preserved.

## Verification

- TypeScript and production build checks passed.
- [18 responsive/theme cases](fix05/local-layout.json): 320, 360, 375, 390, 414, 768, 1280, 1440, 1920 CSS px, both themes. No horizontal overflow or browser exceptions; checked metadata count, clock, social wrapping, counter/navigation breakpoints, canvas resolution and separator geometry.
- [Four-artwork comparison and functional results](fix05/interaction-results.json): source images byte-identical to the public assets. At 720×240, DPR 1, with identical Canvas readback settings and idle sweeps reset, mean absolute RGBA channel differences were **0, 0, 0, 0.00001736** on a 0–255 scale. This describes those controlled captures, not every device or animation frame.
- Horizontal/vertical/fast pointer strokes visibly displaced paint; after recovery no strokes remained active. Measured pixel difference fell from 1.13744 to 0.00015191. Transition opacity coverage remained 100%; offscreen redraw count was zero.
- Touch taps passed at DPR 2 and 3, with the backing canvas correctly capped at DPR 2. Musical-name playback produced a measured audio signal. Progressive speech, questions, postcard navigation, route remount and a 900px restored scroll position passed.
- [Entrance results](fix05/entrance-results.json): desktop/mobile in both themes reached the target portrait geometry with zero measured landing error; destination opacity returned to 1 and the entrance overlay was removed.

The recovery test explicitly resets the *canvas width*, because changing a large desktop viewport by 1px leaves the fixed 720px frame unchanged and does not cancel the reference's automatic idle sweep.

## Screenshots

Identical 1440×1000 and 390×1000 CSS viewports, DPR 1, dark theme:

- Desktop: [before](fix05/before-1440.png) / [after](fix05/after-1440-dark.png)
- Mobile: [before](fix05/before-390.png) / [after](fix05/after-390-dark.png)
- Light theme: [desktop](fix05/after-1440-light.png) / [mobile](fix05/after-390-light.png)
- All four local/reference painting captures: `docs/fix05/{local,reference}-painting-{1,2,3,4}.png`.

## Limits

Browser checks used desktop Chrome and mobile emulation, not physical phones. The existing resume control remains unavailable because no resume file was supplied. No deployment was performed.
