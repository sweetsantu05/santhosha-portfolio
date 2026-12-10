# Cassette tape simulation

## Evidence

The user reports that cassette music plays on interaction, movement changes the playback experience, and magnetic tape unwinds. Their screenshot shows brown tape extending from the cassette. The local attributed track remains `Local Forecast` by Kevin MacLeod; its attribution/license note is maintained in the existing audio documentation.

## Implementation

The physical cassette's short, fast drag activates a 38-node Verlet chain drawn on one scene-sized canvas. The first node follows the cassette exit area; the nodes retain previous positions for inertia, use five length-constraint passes per draw, and settle under gravity to the scene floor. The canvas shares the Matter scene coordinates and pointer-events are disabled. Tidy clears the chain and resets its reference nodes. Route teardown releases the scene and canvas.

When the track is playing, cassette drag velocity adjusts the track's shared Web Audio gain with `setTargetAtTime`; gain returns to the selected user volume after release. The existing cassette player reels continue to spin while the track plays. No new distortion, speed modulation, or remote audio has been added.

## Limits and QA

The source's exact unwind gesture, maximum tape length, curl, retraction, track mix, and reel timing have not been measured; the drag threshold, chain length, and physical constants are local approximations. `phase7-1g-local-qa.mjs` shakes the cassette and samples the resulting canvas; `phase7-1g-qa/local/cassette-tape.png` is the captured local result. The reference track is still a user-interaction gated audio element. Motion was checked in Chromium; speaker loudness and touch-hardware response require manual device listening.
