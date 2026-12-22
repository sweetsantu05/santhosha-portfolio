# Phase 10 performance and audio report

## Findings

- The footer magnifier ran a continuous animation frame loop while open. On each frame it read the source page geometry and searched the cloned page for each draggable toy. Pile style mutations also rebuilt the toy-pair lookup, including during ordinary physics updates.
- Toy simulation used a variable 480 Hz step while dragging or moving quickly, and could process up to 40 steps after a delayed frame. Its collision callback also scanned the full toy list for each collision pair, and the pre-step velocity snapshot allocated new objects every step.
- Audio effects and the shared AudioContext were created synchronously in the first interaction. CDP samples on the clean baseline recorded about 14–15 ms in AudioContext construction and another 20 ms in the reference effect factory. The site already queued a short-lived pending effect and resumed from trusted input; this work moves the expensive setup to idle time where the visitor has not muted sound, while retaining that gesture-based recovery path.
- The audio context mixed commands, playback state and playback timeline in one React context. The timeline is now isolated so its frequent time updates do not notify action-only consumers.

## Changes

- Split audio actions, playback state and timeline into separate contexts. Updated components to subscribe only to the values they use; pointer and physics callbacks keep current action/state refs.
- Warm the one shared effects graph during an idle callback (with a timeout fallback), only when the saved preference is not muted. The context is not explicitly resumed by warmup. Trusted input still resumes it, saved mute is preserved, and the pending-effect expiry remains 900 ms.
- Replaced the magnifier’s continuous frame loop with demand-scheduled updates for pointer movement, scroll, resize and pile changes. Cached toy pairs are rebuilt only when pile children change.
- Kept physics at a stable 120 Hz step, cap catch-up at eight steps, reuse velocity snapshots, and map collision bodies to toys for constant-time lookup. The existing visibility/hidden-page pause and sleeping behavior remain in place.
- No visual styles, artwork, GSAP timelines, route architecture, Firestore behavior or content were changed. Existing route-level lazy loading remains in place.

## Measurements

Profiles used the same Playwright harness on a single Headless Chrome 159 session at 1440×1000, DPR 1. Baseline was rebuilt from clean commit `d9c23a1` in a temporary worktree and profiled serially; post-change was profiled serially against the local Vite dev server and production preview. Frame intervals are samples from idle, avatar-pointer and active toy-drag windows. These are lab measurements, not field Core Web Vitals.

| Build and workload | Before median / p95 | After median / p95 | Frames over 33 ms before → after | Longest observed task before → after |
| --- | ---: | ---: | ---: | ---: |
| Dev, idle | 16.7 / 16.8 ms | 16.7 / 16.9 ms | 0 → 0 | 57 → 0 ms |
| Dev, toy drag | 16.7 / 16.9 ms | 16.6 / 16.9 ms | 0 → 0 | 57 → 0 ms |
| Preview, idle | 16.7 / 16.9 ms | 16.7 / 16.9 ms | 2 → 3 | 52 → 0 ms |
| Preview, toy drag | 16.7 / 16.9 ms | 16.7 / 16.9 ms | 0 → 0 | 52 → 0 ms |

The measured frame distribution stayed near the 60 Hz budget in both builds; this run does not show a material frame-time improvement. The clearest measured reductions were main-thread tasks over 50 ms (one in each baseline run, none in each post-change run) and development React root commits across the harness workload (49 → 27). Production commits were 49 in both runs. CPU profile self-times varied between runs, so they are retained in the raw files rather than presented as a reliable percentage improvement.

Cold-audio instrumentation in the clean baseline observed zero contexts before first gesture and one running context plus one oscillator after the first click. In the post-change profile, one shared context was initialized during the idle wait and the first click still produced sound. The focused lifecycle run also verified sound from the first theme interaction, one context across SPA route changes, resumption after a simulated suspend/visibility return, and no oscillator output when the saved mute preference was enabled. Chromium headless can allow playback before a gesture; these results do not simulate every browser autoplay policy or an OS-level audio interruption.

The production output is substantially route-split already. Baseline → after minified JavaScript sizes were: main `510.10 → 511.62 kB`, postcard service `513.47 → 513.47 kB`, PDF module `451.89 → 451.89 kB`, PDF worker `1,271.92 → 1,271.92 kB`. The main chunk increased 1.52 kB (about 0.3%); the build continues to warn about chunks above 500 kB. PDF code remains in a Resume-only chunk and postcard service remains separate.

## Verification

- `npm run typecheck` — passed.
- `npm run build` — passed; Vite emitted the existing >500 kB chunk advisory above.
- `npm run test:phase9-mobile` — passed: 20 desktop-Chromium touch-emulated viewport/theme combinations (320, 360, 375, 390, 402, 414, 430, 768, 1024, 1440 px), 13 toys accessible, camera/tripod, photo ejection, camera flash/recoil, photo viewer, magnifier, repeated tidy, orientation resize and surrounding scroll; no browser errors.
- `scripts/phase10-audio-qa.mjs` on production preview — passed immediate and idle-wait first-interaction paths, SPA route preservation, simulated suspend/visibility recovery and saved mute. Browser errors: none.
- `scripts/phase10-profile.mjs` — all nine direct routes rendered in both builds; browser errors: none. The harness profiled pointer work and active physics drag with 13 toys.
- Baseline and after profile data: `development-baseline.json`, `production-preview-baseline.json`, `development-after.json`, `production-preview-after.json`; focused audio result: `audio-lifecycle.json`.

## Limitations

- Only Chromium desktop and touch emulation were available. No physical iOS/Android device, Firefox, WebKit/Safari, OS screen-lock audio interruption, or real-user Core Web Vitals were tested.
- Heap growth and repeated route/theme navigation were not measured with a memory profiler. The existing mobile QA repeated photography/tidy interactions but is not a heap-retention test.
- No before/after screenshot set was captured. The edits are limited to audio state/initialization and imperative interaction loops; visual equivalence was not judged from screenshot diffs.
- Frame pacing stayed broadly the same in the controlled run. The profile does not support a claim that all stutters are eliminated or that all target devices sustain 60 FPS.
- No production deployment was performed.
