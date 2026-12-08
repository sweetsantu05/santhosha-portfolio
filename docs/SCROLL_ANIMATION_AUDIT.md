# Scroll animation audit

## Browser sample from the reference

Measured on a desktop Chromium browser while scrolling the reference to the About/Experience content. An observed reveal begins at approximately the viewport bottom (`top 100%`). Its start style was opacity `0`, blur `6px`, and vertical offset `8px`; opacity/filter settled in `0.7s`, transform in `0.8s`, with `cubic-bezier(0.16, 1, 0.3, 1)`. Sampled elements remained revealed when scrolling back up and down. Detailed measurements and screenshot: `docs/final-fidelity-qa/reference/scroll-animation-measurements.json` and `scroll-reveal-experience.png`.

This is a measured sample, not proof that every section or mobile breakpoint uses identical settings. The reference bundles were not copied into this project.

## Local targets

- Homepage: hero identity/facts/actions, intro, About and Experience preview groups, project cards, testimonials, contact, and postage stamps.
- About and Work pages: story, experience, projects and toolkit groups.
- Case study pages: section headings and content groups.
- Human page: essay header/body and gallery, with individual gallery prints staggered.
- Footer scene: targeted content is progressively revealed; the physically positioned stage itself is not animated as one element to avoid interfering with object transforms.

Local GSAP/ScrollTrigger uses one-time triggers at `top 100%`, initial blur/opacity and 8px y offset, 0.8s settle and small content-specific delays. `power3.out` is the local ease approximation. Targets are scoped to `SiteFrame` and recreated/reverted with pathname changes; reduced-motion clears the reveal styles. The route remains readable if animation is disabled. These are controlled content groups, not a blanket animation on every node.

## Outstanding reference differences

The full trigger/stagger map for testimonials, contact, responsive scenes and individual toys could not be measured from supplied screenshots. They use conservative local grouping and are labeled as approximations rather than exact source behavior. No scroll-jacking is used.
