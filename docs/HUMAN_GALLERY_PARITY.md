# Human gallery parity record

Reference inspected: `https://krishnagupta.web.app/human`, alongside the screenshots attached to Phase 7.1D. The exact image files were fetched from the observed `/art/t/{id}.jpg` and `/art/f/{id}.jpg` paths and stored under `public/artwork/human-gallery/`. The local project does not hotlink them. User authorization for the brother-owned artwork and related original illustrations applies to this project; see `ASSET_MANIFEST.md`.

## Inventory

- Total: 54 works. Featured order/titles: `08 eye`, `21 kid`, `09 krishna`, `06 goldfish`, `24 peacock feather`, `03 moon and vines`.
- Remaining reference order: `07, 12, 05, 42, 17, 53, 36, 46, 23, 38, 14, 52, 48, 41, 01, 11, 15, 28, 47, 13, 16, 22, 32, 31, 19, 43, 40, 49, 51, 35, 10, 18, 54, 44, 50, 02, 34, 27, 30, 20, 04, 45, 37, 25, 29, 26, 39, 33`.
- There are 54 full local images and 54 thumbnail images. The viewer loads full files; the expanded wall uses thumbnails. All 108 files were present and resolved during QA.
- Source dimensions are recorded in `src/data/humanGallery.ts` from the original viewer metadata.

## Measured layout and behavior

- Section heading: ?i paint too.?; subheading: ?long before i wrote any code.?
- Sticky stage begins below the 56px header; the track is 260vh high. ScrollTrigger runs from `top top+=56` to `bottom bottom`. Print entrance translates upward from 75vh, enters sequentially across the six prints plus 1.2 steps, uses cubic-out easing, and rotates from 3? its final individual rotation. The final rotations and offsets are data-driven in `humanGallery.ts`.
- Featured order and visible overlap match the source's six original full images. Frames are white with a small bottom caption. They are not draggable.
- ?see the other 48? reveals the actual remaining data; ?show less? collapses it. Desktop gallery uses six columns and 10px gaps; at 560px and below it uses three columns and 8px gaps. Captured thumbnails keep a square crop independent of their intrinsic file dimensions.
- The viewer uses the original full image with natural aspect ratio, an opaque-theme-tinted blurred backdrop, a rounded image, and a floating counter/arrow pill. Previous and next wrap across 54. Escape, outside click, arrow keys, pointer swipe, modal focus, inert background, scroll lock, and restoring focus to the source control are implemented and browser-tested.

## QA evidence

See the screenshots, results JSON, and WebM under `phase7-1d-qa/local/`. Desktop and mobile reference states were visually reviewed; automated overflow and column checks ran at 11 listed widths in both themes. Test output recorded zero browser errors.
