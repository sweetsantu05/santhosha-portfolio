# Reference route inventory

Evidence: `phase8-browser-results.json` captured 2026-12-09 from public URLs. Local screenshots live in `visual-qa/local-after/`; reference screenshots in `visual-qa/reference/`.

| Reference URL | Result | Local route | Role and notes |
|---|---:|---|---|
| `/` | 200 | `/` | Homepage and opening animation; local identity/content intentionally differs. |
| `/about` | 200 | `/about` | Biography and testimonial material. |
| `/work` | 200 | `/work` | Experience and project work. |
| `/case-studies` | 200 | `/case-studies` | Case-study index. |
| `/case-studies/real-time-messaging` | 404 | None | Old route; public link crawl found current `/case-ambitio-chat` instead. No local equivalent is claimed. |
| `/human` | 200 | `/human` | Essay and authorized artwork gallery. |
| `/postcards` | 200 | `/postcards` | Public postcard UI; live backend is unconfigured. |

Local-only personal case studies `/case-studies/ai-developer-platform` and `/case-studies/incident-management` both returned 200. They present Santhosha’s projects and are not content copies of the unavailable reference URL. Reference page screenshots are observations from this audit only; no reference backend action was taken.

Current linked case-study details: `/case-ambitio-chat` (200, real-time messaging) and `/case-ambitio-calls` (200, voice calls). Captured in `reference-link-discovery.json` and `rediscovered-case-study-routes.json`. Local pages remain user-specific.
