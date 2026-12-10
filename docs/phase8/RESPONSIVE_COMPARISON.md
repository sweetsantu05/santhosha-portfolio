# Responsive comparison

Local production preview was checked at 320×568, 390×844, 768×1024, 1440×900, and 1920×1080. Each reported `documentElement.scrollWidth === innerWidth`; no JavaScript page errors were recorded. Evidence is the `localResponsive` array in `phase8-browser-results.json`.

Prior Phase 7.1G local QA covered 11 widths from 320 to 1920 CSS px. The Phase 8 set does not include every requested dimension or touch-device behavior; it also does not compare each reference viewport. Horizontal overflow passing does not prove all controls, text, bubbles, or toys remain usable. The full 16-size × theme interaction check remains open.
