# Typography comparison

Local font-face declarations are in `src/styles/tokens.css` and `src/styles/typography.css`: Instrument Serif (regular/italic), Geist, Geist Mono, and Architects Daughter. The type system maps display, body, metadata, and handwritten speech to those local files. This is based on the project implementation and reference screenshots; the original font files/names were not confirmed through a readable source repository in this pass.

The reference/local route captures are available at `visual-qa/reference/` and `visual-qa/local-after/`. A glyph-level baseline, exact font-size/line-height/letter-spacing extraction for every text role, and cross-platform rendering comparison were not done. Text wrapping intentionally follows Santhosha’s personal copy, so content line breaks are not treated as a reference defect.
