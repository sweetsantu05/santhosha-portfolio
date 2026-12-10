# Phase 7.1F entrance frame analysis

## Root cause

The root route was mounted behind the entrance already. When the entrance finished, `App.tsx` emitted `portfolio:entrance-end`; `SiteFrame.tsx` listened and started a second GSAP route-content reveal. That second animation created the apparent full-page flash after the portrait had reached its profile position. This was an unnecessary duplicate reveal, not an image decode or homepage remount problem.

## Correction

- Removed the entrance-end event and the listener-driven second reveal.
- Kept the homepage mounted through the complete portrait handoff.
- Applied the final happy expression before handing control to the regular profile avatar.
- Added the small handwritten `hi :)` greeting to the centered intro and made it leave with the portrait.
- Kept the normal full-root-load entrance; deep routes and reduced-motion behavior retain their existing bypass.

## Evidence

`node scripts/phase7-1f-local-qa.mjs` captured five consecutive root reloads at 1440 × 900, DPR 1. Each began centered at (720,450), displayed `hi :)`, handed off to the 112 × 112px profile portrait at (384,254), and retained the same `.route-content` DOM node. No page exceptions were recorded. See [`phase7-1f-qa/local/phase7-1f-results.json`](phase7-1f-qa/local/phase7-1f-results.json), [`entrance-handed-off.png`](phase7-1f-qa/local/entrance-handed-off.png), and the run video in the same folder.

This run did not newly capture five independent fresh browser contexts, hard-refresh recordings, slow-network throttling, or every mobile viewport. Existing Phase 7.1B entrance QA covers reduced motion, direct routes, reload replay and desktop/mobile captures. The handoff is therefore verified for repeated Chromium reloads but not claimed for every condition listed in the original brief.
