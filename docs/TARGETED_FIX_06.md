# Targeted Fix 06 — speech bubble presentation

The homepage bubble was a sibling of the portrait, so its absolute coordinates used the whole profile row. Old CSS in ProfileAvatar, DraggablePile and AboutWork also disagreed on width, font size, corners, rotation and animation. The footer could consequently use a 17px desktop/14px mobile font instead of the reference's shared 15px font, and the homepage had a premature 210px desktop width cap.

One presentation component now supplies Home, About, footer and entrance variants. Portrait speech sits outside the clipped artwork but inside a character-sized relative wrapper. Footer speech remains outside the moving artwork, so impact animation does not displace its anchor. The speech clock, dialogue selection, voice generation, facial-expression logic and entrance timeline were not rewritten.

Reference measurements are recorded in [reference.json](fix06/reference.json), taken in Chrome at 1440×1000 and 390×1000 CSS px, DPR 1, from the [public reference](https://krishnagupta.web.app/).

- Common: 15px Architects Daughter, 19.5px line height, padding 5px 12px 6px, 1.2px CSS border, card background, no shadow or triangular tail.
- Home: left 96px / bottom 92px on a 112px portrait; left 80px / bottom 70px on a 92px mobile portrait. Clockwise 2°, bottom-left pivot, 4px bottom-left corner.
- About: anchor 14px inside the portrait's left edge and 20px below its top, extending left. Clockwise 2°, bottom-right pivot, 4px bottom-right corner.
- Footer: right 70% / top 6% of its character wrapper, extending left. Counterclockwise 3°, bottom-right pivot, 5px bottom-right corner.
- Entrance: shared typography/shape with the measured 20px greeting variant. Its initial portrait anchor and greeting presentation changed; the GSAP flight and handoff did not.
- Width grows with the typed text. Desktop messages have no fixed 210px cap. At 560px and below the reference's 210px cap applies, with a viewport guard where needed. Character-relative anchors stay fixed when text wraps, scrolls or resizes.

## Changed application files

- `src/components/home/CharacterSpeechBubble.tsx`, `CharacterSpeechBubble.css` — new shared presentation and placement variants.
- `src/components/home/useCharacterSpeech.tsx` — exported state type and component re-export; existing timing/audio logic retained.
- `src/components/home/ProfileAvatar.tsx`, `ProfileAvatar.css` — portrait-sized wrapper and placement selection; conflicting bubble CSS removed.
- `src/components/layout/DraggableScene.tsx`, `DraggablePile.css` — shared footer placement; conflicting bubble CSS removed.
- `src/components/layout/EntranceOverlay.tsx`, `EntranceOverlay.css` — shared greeting presentation; existing timeline retained.
- `src/pages/AboutWork.css` — superseded bubble positioning rule removed.

## Verification and screenshots

- TypeScript, production build and diff whitespace checks passed.
- [48 dialogue states](fix06/results.json): four message lengths, three placements, two themes and desktop/mobile viewports. Verified reference widths, corner orientation, padding, font, rotation, typing growth, viewport containment and stable scrolling anchors. No browser errors.
- [Edge/regression checks](fix06/edge-results.json): widths 320, 360, 560, 561 and 768; all seven existing footer routes; fixed anchor during impact. Entrance handoff reached zero measured landing error in all four desktop/mobile theme cases.
- [Preserved behavior](fix06/preserved-behavior.json): entrance greeting, progressive text, speech synthesis, expressions, musical-name control, sleeping and registry-selected wake dialogue.
- Home desktop: [before](fix06/before-home-1440.png) / [after](fix06/after-home-1440-dark.png).
- Home mobile: [before](fix06/before-home-390.png) / [after](fix06/after-home-390-dark.png).
- About mobile: [before](fix06/before-about-390.png) / [after](fix06/after-about-390-dark.png).
- Footer desktop: [before](fix06/before-footer-1440.png) / [after](fix06/after-footer-1440-dark.png).
- Short through long captures in both themes: `docs/fix06/after-{home,about,footer}-{1440,390}-{dark,light}-{1,2,3,4}.png`.

The existing About portrait geometry remains unchanged, so its absolute page coordinates differ from the reference. The existing 180ms exit lifecycle is retained; the reference opacity transition is 200ms. Tests used Chrome and mobile emulation. Not deployed.
