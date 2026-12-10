# Magnifying glass implementation

## Reference evidence

The public reference probe activated a page-magnifier layer on a magnifier double-click. The user screenshots show a round optical lens, 2.6× badge, illustrated handle, and the lens sampling toys, page text, and dotted boundaries. Variable zoom was not observed.

## Local implementation

`SceneOverlays.tsx` clones the current local `.site-shell` only while the lens is active. The clone is `inert`, `aria-hidden`, has its IDs removed, and has no pointer handling. A circular overflow clip samples the cloned shell at the pointer location and applies a 2.6 scale transform. A small animation-frame loop copies current physics transforms for scene toys, so the view stays aligned while the pile moves; it does not take screenshots or rasterize the page.

Double-clicking the physical magnifier opens the lens at the pointer. Enter/Space opens a keyboard-positioned view; Escape or the close control exits. The Matter body is not duplicated or moved during magnification. The original object remains in the scene and can be dragged normally after closing.

## Limits and verification

The optical glass, handle, shine, and label are a CSS rendering fitted to the screenshot; the original large handle geometry and exact transition timing were not exposed by the browser probe. The local QA screenshot is `phase7-1g-qa/local/magnifier-active.png`. Browser QA checks visible activation and the `2.6×` label. Visual sharpness at extreme page zoom and real-device double-tap behavior remain manual checks.
