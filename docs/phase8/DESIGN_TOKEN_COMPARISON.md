# Design token comparison

Local tokens in `src/styles/tokens.css` define the 720px frame, light/dark paper, ink/body/muted/accent colors, line/grid colors, Instrument Serif, Geist, Geist Mono, Architects Daughter, spacing, radius, and motion timing. The reference screenshots show a centered narrow editorial frame with fine dotted edges and serif headings.

| Property | Local observed/configured | Reference status | Phase 8 result |
|---|---|---|---|
| Frame max width | `--content-width: 720px` | Old desktop screenshot/probe used a 1080px frame at 1920 viewport; responsive behavior depends on viewport | Retained; not newly sampled across normalized width. |
| Type families | Instrument Serif / Geist / Geist Mono / Architects Daughter | Public visual evidence suggests display serif, sans, mono, hand lettering | Families already loaded locally; exact font-file identity/metrics not established. |
| Theme | Tokenized light/dark variables and `color-scheme` | Both observed; Phase 7 theme reveal reports cover radial mask | No new measured color extraction this pass. |
| Fine rules/dots | CSS radial gradients on shell; dotted section rules | Reference has dot fields and rules; earlier DOM counts exist | Visual density/opacity comparison remains open. |

Do not treat visual resemblance as measured color equivalence. Exact per-token sampling and a calibrated reference/local screenshot diff remain follow-up items.
