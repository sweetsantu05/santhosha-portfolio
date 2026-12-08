# Authorized footer toy asset inventory

The source SVGs were retrieved from the reference's rendered interactive object catalog under the owner's explicit Phase 7.1A authorization. Every SVG is bundled locally from `src/assets/toys/`; public copies are also in `public/artwork/toys/`. Dimensions below are source catalog dimensions. “Default scale” is the local stage rule: `min(0.72, stageWidth / 720 * 0.72)`.

| ID / object | SVG | Dimensions | Material / body | Local dialogue | Theme and physics |
|---|---|---:|---|---|---|
| book — book | `book.svg` | 100×72 | paper / rectangle | “ow, that’s a whole book.” | Original SVG stroke is theme-colored; density .00065, friction .72, air .025, restitution .06 |
| cassette — cassette tape | `cassette.svg` | 112×70 | plastic / rectangle | “hey, that’s my mixtape.” | Same; .00085, .5, .024, .18 |
| camera — camera | `camera.svg` | 108×80 | wood / rectangle | “no photos, please.” | Same; .0013, .55, .025, .12 |
| nokia — phone | `nokia.svg` | 46×100 | plastic / rectangle | “that phone is heavier than it looks.” | Same; .0012, .4, .02, .14 |
| watch — pocket watch | `watch.svg` | 68×78 | metal / circle | “ow, that’s metal.” | Same; .0017, .35, .015, .22 |
| duck — rubber duck | `duck.svg` | 72×62 | rubber / rectangle | “did that just squeak?” | Same; .0008, .8, .035, .42 |
| chai — glass tumbler | `chai.svg` | 46×60 | glass / rectangle | “careful, that’s glass!” | Same; .0015, .26, .018, .09 |
| hourglass — hourglass | `hourglass.svg` | 56×88 | wood / rectangle | “ow, that’s heavy.” | Same; .0011, .56, .024, .1 |
| feather — peacock feather | `feather.svg` | 62×150 | soft / rectangle | “what the... feather?” | Same; .00024, .45, .05, .13 |
| flute — flute | `flute.svg` | 212×16 | wood / rectangle | “that’s a flute, not a stick.” | Same; .00075, .48, .021, .13 |
| nautilus — shell | `nautilus.svg` | 63×49 | glass / rectangle | “hey, careful with the shell.” | Same; .001, .6, .025, .1 |
| magnifier — magnifying glass | `magnifier.svg` | 116×54 | glass / rectangle | “careful, that’s glass!” | Same; .00115, .32, .02, .11 |
| tripod — tripod | `tripod.svg` | 70×150 | metal / trapezoid | None verified | Same; .0014, .46, .023, .16 |

The four numeric physics properties in the last column are Matter.js settings and are locally tuned differences by object type. They are not claimed to be recovered reference constants. Local initial x/floor placement is in `src/data/footerToys.ts`. Exact reference interaction timing, gravity and force curves were not measurable from static screenshots and remain documented limitations.

Associated character expression and cooldown/display values are in `src/data/toyReactions.ts`. Timings there are local usability settings, not reference measurements. No reference-owner professional or contact details are included in this inventory.
