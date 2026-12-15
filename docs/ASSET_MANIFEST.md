# Phase 2.3 — Asset manifest

## Targeted Fix 04 update (supersedes historical Human audio exclusions)

`public/audio/human-reading.mp3` is the exact reference Human reading file at `/music.mp3`, included under the user's explicit full reuse permission confirmed on 2026-12-10. Its file tags and page do not identify an artist/title; the cassette's Kevin MacLeod credit is not applied to it. Provenance and SHA-256 are in `public/audio/README.md`. It loads locally on the Human route and starts only on user activation. Authorized interaction synthesis parameters from public `sound.js` are isolated in `src/components/audio/referenceEffects.ts` and use the existing AudioContext.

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
| Eye painting thumbnail | `public/artwork/art-08.jpg` | Retrieved from the reference stamp source `https://krishnagupta.web.app/art/t/08.jpg`; existing project authorization record identifies this specific thumbnail as authorized | Used in the Human gallery and credited to the user's brother. This earlier inventory note was superseded by the owner?s express Phase 7.1D authorization of the original Human gallery collection; see the Phase 7.1D record below. |
| Human page goldfish painting | `public/artwork/goldfish-original.jpg` | Original goldfish artwork specifically authorized by the user for this project; original reference source `https://krishnagupta.web.app/art/t/06.jpg` | Reused locally in the Human gallery and credited to the user's brother. |
| Site-wide cassette track | `public/audio/local-forecast.mp3` | Kevin MacLeod / Incompetech, Creative Commons Attribution 4.0; track attribution/source retained in `public/audio/README.md` | Used only by the site-wide cassette control. It is not the Human page reading track; the reference `music.mp3` is not redistributed because its license is unverified. |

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

## Phase 7.1A authorization and local assets

The owner explicitly authorizes this portfolio to use the brother-owned original paintings, portrait illustration and facial layers, decorative artwork, stamp artwork, and footer toy SVGs from `krishnagupta.web.app`, including the reference interaction concepts and character dialogue. No further permission is required for those brother-owned items in this project. The files are saved locally and the application does not hotlink the reference.

- Four original carousel paintings: `public/artwork/painting-06.jpg`, `painting-24.jpg`, `painting-02.jpg`, and `painting-03.jpg`; reference order is retained, with Krishna (`painting-02.jpg`, 03/04) as the requested default.
- Original eye painting stamp from earlier authorization: `public/artwork/art-08.jpg`.
- Original character layers: `public/avatar/me.webp`, `brow-l.webp`, `brow-r.webp`, and their locally stored dark SVG variants; original face interaction overlay: `src/components/home/face-overlay.svg`.
- Thirteen original footer illustrations: `src/assets/toys/*.svg` (rendered locally from the authorized asset files); duplicate inspection/public copies are in `public/artwork/toys/`.
- The three reference portrait, painting, and footer asset families above are covered by the user's express Phase 7.1A authorization. A source and usage inventory is maintained in `docs/TOY_ASSET_INVENTORY.md`.

The authorization does not transfer unrelated third-party font, music, library, or other rights. The existing Kevin MacLeod track retains its CC BY 4.0 attribution. Reference sound effects were not copied because their licensing was not established. See `docs/FINAL_FIDELITY_AUDIT.md` for features and known fidelity limits.

## Phase 7.1B authorized interaction assets

The user expressly reaffirmed that the brother-owned original artwork, portrait illustration, facial layers, toy illustrations, and interaction/dialogue concepts may be used for this portfolio without further permission. The entrance and footer continue to use those existing local files; no replacement fish/avatar was generated and no production image is hotlinked. Postcard stamp choices are loaded only from the local authorized artwork already inventoried above. Firebase stores the visitor's submitted text and selected stamp ID; it does not store or copy reference-site images.

The artwork used by the postcard stamp IDs is `public/artwork/painting-06.jpg` (goldfish), `painting-24.jpg` (peacock feather), `painting-02.jpg` (Krishna), `painting-03.jpg` (moon and vines), and `art-08.jpg` (eye). The centered entrance portrait reuses `public/avatar/me.webp`, its dark SVG layer, `brow-l.webp`, `brow-r.webp` and dark variants, and `src/components/home/face-overlay.svg`. Footer toy illustration files remain in `src/assets/toys/*.svg`. These specific local file families are covered by the user's express authorization for this portfolio.

Phase 7.1C also uses the same authorized local `public/avatar/me.webp` inside `public/favicon.svg` for the browser tab icon. It references only a local project asset; no remote image is hotlinked.

Postcard data is subject to Firestore security rules and owner moderation. Text entered by a visitor is shown as text, not imported HTML. Backend configuration and live project verification are documented in `docs/POSTCARD_BACKEND_SETUP.md` and `docs/POSTCARD_SECURITY_AUDIT.md`.


## Phase 7.1D gallery, character, and favicon authorization

The user explicitly authorized using the original goldfish artwork and profile illustration and, for this phase, the brother-owned original gallery artwork, portrait/expression assets, footer toys, and interaction design in this portfolio without further permission. The original painting gallery is stored locally and is not hotlinked. This authorization note applies to the 54 artworks served by the reference gallery. The page does not add per-image attribution captions; the authorized source/rights record stays here.

- Full-resolution art: `public/artwork/human-gallery/full/{01..54}.jpg` (54 files), fetched from the reference's verified `/art/f/{id}.jpg` source paths.
- Gallery thumbnails: `public/artwork/human-gallery/thumbs/{01..54}.jpg` (54 files), fetched from `/art/t/{id}.jpg`.
- Exact catalog order, titles, dimensions, local paths, and animation positions: `src/data/humanGallery.ts`. All 108 art files were retrieved and returned successfully.
- Portrait favicon: `public/favicon-32.png` and `public/favicon-192.png`, retrieved from the original portrait icon assets at `/me/icon-32.png` and `/me/icon-192.png`, under the user's profile illustration authorization.
- Footer toy and face assets remain the existing original local files in `src/assets/toys/`, `public/avatar/`, and `src/components/home/face-overlay.svg`; they remain covered by the user's express Phase 7.1D authorization.
- The reference Human audio `/music.mp3` was inspected but is not in the project: redistribution rights were not established. The Human audio player now reports that asset unavailable instead of substituting the global licensed music.

Earlier Phase 5/6 notes that limited the Human wall to two authorized images are superseded by the owner's later explicit 7.1D authorization above.

## Phase 7.1E reaffirmation and sounds

The owner again authorized the brother-owned original paintings, profile/expression layers, decorative art, and footer toy illustrations for this portfolio. The listed local files remain the originals; no replacement paintings, portrait, or toy art were generated, and no production asset hotlinks the reference. Local interaction sounds added in 7.1E are Web Audio synthesized tones, not original/reference recordings. The reference Human track remains excluded because its reuse license is unverified.

## Phase 7.1F authorization confirmation

The user explicitly reaffirmed permission to use the original goldfish artwork and original profile illustration for this project, and confirmed that the artwork belongs to the user's brother; no additional permission is required. The implementation continues to load these from the project-local authorized asset paths listed above. The company W monogram in compact experience rows is a local typographic decoration and is not presented as an official logo. No original/reference music or sound recording was added in this phase; the reference Human `/music.mp3` remains unavailable because its redistribution terms were not established. This authorization does not grant rights to third-party audio, fonts, or software.

## Phase 7.1G interaction assets and audio

The user explicitly authorized reuse of the brother-owned original paintings, original profile illustration and layers, footer toy SVGs, gallery art, and interaction concepts for this project. Camera photographs and develops images from `src/data/humanGallery.ts` and `public/artwork/human-gallery/{thumbs,full}/`; all are served from local project files. The magnifier, toy art, face reactions, and 54-image gallery likewise use existing authorized local assets. No reference artwork is hotlinked.

The flute, character speech/expression cues, and musical name flourish use original Web Audio synthesis in `src/components/audio/SoundProvider.tsx`; they do not contain reference sound recordings. The cassette plays the existing `public/audio/local-forecast.mp3`, attributed to Kevin MacLeod under CC BY 4.0 in `public/audio/README.md`. The reference `music.mp3` and reference sound effects remain excluded because redistribution terms could not be verified. See `CHARACTER_AUDIO_PARITY.md`, `CASSETTE_TAPE_SIMULATION.md`, `CAMERA_PHOTOGRAPH_PHYSICS.md`, and `MAGNIFYING_GLASS_IMPLEMENTATION.md` for implementation details.

## Targeted Fix 05 painterly rendering

Under the user's authorization to inspect and reuse the brother-owned original renderer and artwork, `src/components/home/painterlyRenderer.ts` adapts the publicly served `https://krishnagupta.web.app/painting.js` algorithm to an instance with React lifecycle cleanup and the existing shared sound provider. The four local `public/artwork/painting-{06,24,02,03}.jpg` originals and eye stamp remain locally served; no generated replacement art or production hotlink was added. The margin annotation deliberately uses neutral wording rather than attributing these paintings to Santhosha. Source snapshots and output comparisons are in `docs/fix05/`.

## Targeted Fix 07 project screenshots

Twelve genuine screenshots of the user's `sweetsantu05/ai-dev-collab-platform` implementation branch at commit `470adca795a6730ef1e8d14ddf7e87fc4da77520` are served locally from `public/projects/devcollab/{desktop,mobile}/`. Six desktop 1440×900 and six responsive-web 390×844 views show synthetic Studio Labs data entered through the real app. No reference Ambitio screenshots or generated product screens are used. The adjacent `manifest.json` records exact routes, dimensions, sizes and native SQLite/demo-provider capture limits. Total JPEG size: 710,116 bytes. Existing authorized portrait layers are reused for the scripted experience conversation; the purple W remains a typographic monogram, not an official company logo.
