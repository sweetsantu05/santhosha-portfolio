# Phase 2.3 — Asset manifest

## Assets used by the local portfolio

| Asset | Location | Source / rights | Notes |
|---|---|---|---|
| Geist variable font | `public/fonts/Geist[wght].woff2` | Google Fonts, SIL Open Font License; `public/fonts/OFL-Geist.txt` | Body and interface text. |
| Geist Mono variable font | `public/fonts/GeistMono[wght].woff2` | Google Fonts, SIL Open Font License; `public/fonts/OFL-Geist.txt` | Metadata and compact technical details. |
| Instrument Serif regular and italic | `public/fonts/InstrumentSerif-Regular.woff2`, `public/fonts/InstrumentSerif-Italic.woff2` | Google Fonts, SIL Open Font License; `public/fonts/OFL-InstrumentSerif.txt` | Display name and wordmark. |
| Architects Daughter | `public/fonts/ArchitectsDaughter-Regular.woff2` | Google Fonts, SIL Open Font License; `public/fonts/OFL-ArchitectsDaughter.txt` | Handwritten annotations. |
| “Local Forecast” audio | `public/audio/local-forecast.mp3` | Kevin MacLeod / Incompetech, CC BY 4.0; attribution and license note in `public/audio/README.md` | Downloaded from the official track page, unmodified; click-to-play only, no autoplay. [Track and attribution](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1300010). |
| Postcard stamp artwork | `public/artwork/art-08.jpg` | Retrieved from `https://krishnagupta.web.app/art/t/08.jpg`; user explicitly authorized the artwork for this project (belongs to their brother) | Exact eye-painting thumbnail in the reference stamp, embedded locally in the stamp frame. |
| Interface/profile icons | Inline SVG in local React components | Original local code | No external icon asset bundle. |
| Profile illustration base | `public/avatar/me.webp` | Retrieved from `https://krishnagupta.web.app/me/me.webp`; user explicitly authorized the original profile illustration for this project | 640×640 WebP; local asset, no production hotlink. |
| Profile eyebrow layers | `public/avatar/brow-l.webp`, `public/avatar/brow-r.webp` | Retrieved from `https://krishnagupta.web.app/me/brow-l.webp` and `/me/brow-r.webp`; user explicitly authorized these original illustration layers | 640×640 WebP layers; used with the base portrait. |
| Profile gaze/expression layer | `src/components/home/face-overlay.svg` | Extracted from the reference page's original layered avatar markup at the user's explicit authorization | Original SVG pupils, clip paths, blush, and mouth; locally bundled inline so gaze/expression interactions remain active. |
| Original goldfish painting source | `public/artwork/goldfish-original.jpg` | Retrieved from `https://krishnagupta.web.app/art/t/06.jpg`, the source named by the reference canvas's `goldfish` entry; user explicitly authorized the original artwork (belongs to their brother) | 560×557 source painting stored locally. |
| Featured goldfish canvas rendering | `public/artwork/goldfish-reference-canvas.png` | Exported as a PNG from the reference website's rendered 2D canvas, which paints the original goldfish source above; user explicitly authorized this artwork | 720×240 reference canvas composition used for the hero's normal display, keeping the visible painterly treatment. Mobile uses `object-fit: cover` in the preserved 2:1 stage. |
| Eye painting thumbnail | `public/artwork/art-08.jpg` | Retrieved from the reference stamp source `https://krishnagupta.web.app/art/t/08.jpg`; existing project authorization record identifies this specific thumbnail as authorized | Used in the Human gallery and credited to the user's brother. No other reference gallery works are assumed authorized. |
| Human page goldfish painting | `public/artwork/goldfish-original.jpg` | Original goldfish artwork specifically authorized by the user for this project; original reference source `https://krishnagupta.web.app/art/t/06.jpg` | Reused locally in the Human gallery and credited to the user's brother. |
| Human page listening track | `public/audio/local-forecast.mp3` | Kevin MacLeod / Incompetech, Creative Commons Attribution 4.0; track attribution/source retained in `public/audio/README.md` | Reused through the global sound provider. No autoplay and no third-party hotlink. The reference page's `music.mp3` was inspected but not reused because its license was not established. |

## Reference-only materials inspected

The user explicitly authorized the original goldfish art and profile illustration for this portfolio, noting the artwork belongs to their brother and that no further permission is needed. The goldfish canvas and avatar assets listed above were therefore retrieved and stored locally. Other reference-page artwork thumbnails, app screenshots, and company logos were not imported. The comparison screenshots under `docs/homepage-qa/reference-*.png` are QA records only and are outside the public application asset directory.

The user's email `santoshseadam2323@gmail.com` is supplied in the profile and provides a mail link plus a copy-to-clipboard control. No resume document was supplied, so resume remains marked unavailable.

For Phase 5, the user-provided essay draft is stored in `src/data/human.ts`. It includes personal reflections and is presented as draft copy for the owner to review. Gallery authorization is limited to `art-08.jpg` (as specifically recorded above) and the explicitly authorized goldfish; Kid, Krishna, Peacock feather, Moon and vines, and the additional collection are not present locally or authorized by the available project record.

## Phase 6 postcard and interaction use

- The user explicitly authorized the original goldfish artwork and the profile picture/illustration for this portfolio and stated the artwork belongs to their brother. Phase 6 continues to use the existing local files; it does not download or hotlink replacement copies.
- The postcard stamp selector uses the specifically authorized `public/artwork/art-08.jpg` Eye artwork (approval was recorded in an earlier project phase) and `public/artwork/goldfish-original.jpg` (explicit goldfish authorization). The original canvas preview remains `public/artwork/goldfish-reference-canvas.png`.
- The shared pile reuses the already authorized local `/avatar/me.webp` and eyebrow layers. The fish renderer reads the existing local canvas PNG. These assets are served by the app.
- Reference stamps seen during inspection included art IDs 04, 07, 09, 21, 22, 24, and 27, among others. Those files were not added because the existing authorization applies only to the specific assets above. The local selector has two working stamps and no shuffle control.
- `docs/phase6-qa/reference/` contains private browser-comparison screenshots and JSON inspection data. These are not site content. No new third-party artwork, remote images, proprietary application bundles, audio, or paid delivery service was added.
- Postcard delivery uses the user-supplied email as a `mailto:` draft destination. It is not a direct-sending service; visitors review and send the draft themselves.
