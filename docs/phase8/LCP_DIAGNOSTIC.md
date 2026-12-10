# Phase 8 LCP diagnostic

**Measured:** 2026-12-10 · Headless Chrome · production preview · 1440×900 · DPR 1 · unthrottled · 10 normal-motion navigations and 10 reduced-motion navigations.

## Normal-motion results

Five fresh browser contexts (cold) recorded LCP: **2,364, 2,528, 1,888, 2,232, 2,288 ms**. Five repeat navigations (warm) recorded **2,428, 2,288, 2,420, 2,552, 2,340 ms**. Combined median: **2,352 ms**; nearest-rank p75: **2,428 ms**; 2 of 10 were above 2.5 s. All observed normal-motion LCP candidates were the hero `painting-02.jpg` image.

## Resource waterfall

The 438.33 kB decoded main JS bundle transferred 148.50 kB and completed within 61–94 ms in the sampled runs. The hero image transferred **84.35 kB** and completed around **195–298 ms** after navigation start. Large hero/resource candidates (`art-08.jpg`, avatar, image, and five local fonts) completed within approximately **0.2–0.9 s**. Warm font-cache revalidation was only 300 bytes per font. The image transfer therefore does not explain the 1.9–2.6 s LCP by itself.

The page intentionally runs the animated portrait entrance before revealing its content. In reduced-motion runs the overlay was absent; five valid LCP samples were **1,232, 1,040, 732, 880, 1,216 ms** (median **1,040 ms**, p75 **1,216 ms**). Their candidates were mixed between the hero image and first body text. The timing difference is consistent with the entrance affecting when the page reaches its visible settled state. Do not shorten or remove that interaction as a speculative performance fix.

## Conclusion and limits

This lab sample has a median below 2.5 s and p75 below 2.5 s, with two runs slightly over. It is not field data and used no CPU/network throttling. No large or late image transfer was found to justify image replacement or quality reduction. Keep performance under observation; make no entrance or artwork change on this evidence alone. The current LCP issue is better classified as a measurement variance/design-timing observation than a confirmed asset bottleneck.
