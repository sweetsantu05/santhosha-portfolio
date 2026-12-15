# Targeted Fix 07

Implemented the Wise Work experience conversation, real project screenshot gallery and floating case-study demonstrations on Home and Work. This was a targeted implementation, not a restarted Phase 8 audit. No deployment, commit or push was performed.

## Experience and conversation

- Purple typographic W mark, Software Development Apprentice, Bengaluru, November 2025–November 2026, completed status. The mark is not an official company logo.
- One shared `ExperienceDetails` component on both routes. Three responsibility bullets remain visible; three expand under “the long version” with a grid-height transition.
- Twelve supplied questions and fifteen complete answer bubbles live in `src/data/experienceConversation.ts`. Santhosha’s own authorized portrait is used. The green header explicitly says “scripted conversation”; it does not claim live personal availability.
- Opening automatically runs the sequence. Outgoing bubbles receive blue read checks; incoming bubbles follow bouncing typing indicators. Clicking the message area or “show the whole conversation” finishes the script. Closing cancels timers; reopening restarts. Reduced motion shows complete content immediately. No AI service, message submission or invented employer claim is involved.

## Actual application captures

- Repository: https://github.com/sweetsantu05/ai-dev-collab-platform
- Branch: `feature/devcollab-initial-platform`
- Commit: `470adca795a6730ef1e8d14ddf7e87fc4da77520`
- Twelve real screenshots: six at 1440×900, six at 390×844. Overview, projects, issue board, issue detail, collaboration and knowledge documents.
- Assets: `public/projects/devcollab/desktop/` and `public/projects/devcollab/mobile/`. JPEG quality 86, 710,116 bytes total. Images preserve the original viewport proportions, with lazy loading; separate thumbnails were unnecessary at this size.
- `public/projects/devcollab/manifest.json` records exact routes, viewport dimensions, file sizes, source branch/commit and runtime limits. `scripts/fix07-capture-app.mjs` reproduces the capture using real API writes and the unchanged running interface.
- Synthetic Studio Labs workspace / Developer Platform project, six saved issues, an issue comment, a discussion channel/message and a knowledge document. No real customer data or credentials appear in the images.
- Docker was unavailable, so the documented native FastAPI/Vite setup ran on 8010/5174 with a new isolated SQLite database. AI remained in deterministic demo mode. PostgreSQL locking/vectors, worker delivery, paid model quality and production acceptance were not established by this screenshot session. The application source checkout remained clean.
- The previous portfolio case study pointed at a different, older Java scaffold repository. Its metadata, linked case-study page and architecture diagram now describe the current app and its actual limits.

## Gallery and case cards

- Native horizontal touch/trackpad scrolling, 1:1 mouse dragging, five-pixel drag threshold, proximity snapping, rounded tiles, hidden scrollbar and soft edge masks. Dragging cannot accidentally open a screenshot. A small collection switch chooses mobile web or desktop views. No autoplay or added arrow carousel.
- Click/tap opens a native modal with an animation from the actual tile. Escape, close button or backdrop returns it to the tile. Background scroll and keyboard focus restore on close; aspect ratios remain intact.
- Two columns above 560px and one column below. Both existing case-study URLs are preserved.
- Fine-pointer previews follow the cursor with 22px clearance, .18 position interpolation, up to ±6° tilt and viewport clamping. The panel is 220×156; entry scales/fades with blur, exit waits 120ms then fades. It cannot intercept clicks. Touch users retain the full card description and normal navigation without a hover overlay.
- The collaboration demonstration shows an issue/comment/reply/status sequence using fictional data and a visible “demo” label. The incident demonstration follows ingest/group/P0/OPEN/INVESTIGATING/RESOLVED/CLOSED with an RCA note.
- Incident source checked at `5ea49bd45d21ab9d0a9a21f5b63c398f36ddbbe9`: `backend/main.py` implements an in-memory deque, same-component grouping when incident age is under ten seconds, DB→P0 severity, ordered transitions and RCA-required closure. No durable queue or production metrics are claimed.

## Reference and audio

Observed https://krishnagupta.web.app/ and `/work`, including public `work.js`, `previews.js` and `site.css`. Focused source snapshots, geometry and screenshots are in `docs/fix07/`.

The existing shared sound provider handles button tick/close, outgoing/incoming messages, typing, read checks, long-version open/close, viewer open/close, preview pop and navigation. Collaboration-preview sound events follow the observed 270/650/1820/2690ms sequence and 3800ms cycle. Incident state changes add no invented ringing sound. Gallery dragging has no invented sound. Owned-event markers prevent duplicate document-level click sounds. No additional audio context was created.

## Validation and evidence

- `npm.cmd run build`: passed. Vite retains its existing large-bundle advisory; no bundle optimization audit was part of this fix.
- `node scripts/fix07-qa.mjs`: twenty Home/Work × light/dark × 360/390/768/1280/1440 states; no page errors or document overflow. Checks 12 questions/15 answers, read receipts, replay, typing, accelerate, close cancellation, six-screen galleries, intrinsic ratios, viewer containment/Escape/focus, drag suppression, card columns, advancing cursor previews and route/back cleanup. Reduced motion and touch navigation included. Results: `docs/fix07/qa-results.json`.
- `node scripts/fix07-audio-regression.mjs`: one audio context, global mute across chat/viewer/preview, no late closed-chat or exited-preview sounds, clear avatar after route return and three different footer poke reactions. Results: `docs/fix07/audio-regression.json`.
- `node scripts/fix07-touch-qa.mjs`: native mobile swipe moved the gallery 367px; a vertical gesture over it moved the page 115px. Tap-to-open/close passed, and all twelve decoded images retained their intrinsic ratios. Results: `docs/fix07/touch-results.json`.
- Before: `docs/fix07/before-home.png`, `before-work.png`. After: responsive captures, chat desktop/mobile, viewer and both floating previews in the same directory. A native-dialog focus failure found during testing was fixed by keeping the source tile focusable and closing the top-layer dialog before removal.
- Existing opening, painterly renderer, avatar speech system, footer physics, Human music/gallery and postcard service implementations were preserved. Character/audio smoke checks passed; unrelated full-site behavior was not recertified.

## Files changed for this fix

- New: `src/data/experienceConversation.ts`; `src/components/experience/{ExperienceChat.tsx,ExperienceDetails.tsx,Experience.css,ProjectGallery.tsx,ProjectGallery.css}`; `src/components/case-studies/FunctionalPreview.tsx`; `src/components/home/ProjectCards.css`.
- Integration: `src/components/home/{ExperiencePreview.tsx,SelectedProjects.tsx}`; `src/pages/{HomePage.tsx,WorkPage.tsx}`; `src/components/audio/SoundProvider.tsx` (owned-event exclusion only; earlier audio changes predated this fix).
- Verified content: `src/data/{aboutWork.ts,caseStudies.ts}`; `src/pages/case-studies/AiDeveloperPlatform.tsx`; `src/components/case-studies/{ArchitectureFlow.tsx,CaseStudyPreview.tsx}`.
- Captures, manifest, evidence and reproducible scripts: `public/projects/devcollab/`, `docs/fix07/`, `scripts/fix07-*.mjs`, this report and `docs/ASSET_MANIFEST.md`.

No remaining blocker for these targeted features. Native runtime and demo-provider limits are recorded above; they do not prevent the finished gallery or interactions.
