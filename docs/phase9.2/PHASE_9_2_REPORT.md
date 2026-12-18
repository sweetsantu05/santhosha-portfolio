# Phase 9.2 completion

## Changes

- Reworked the testimonial carousel heading, quote typography, quote mark, compact anonymous layout, stable slide area, and pagination. Pagination displays the actual visible count. Touch swipe, arrow keys, and reduced-motion behavior are retained and tested. There is no automatic rotation.
- Kept the existing four fictional quotations as clearly labeled development-only layout examples. Removed sample reviewer names, bylines, job titles, and links. No verified anonymous quotations were supplied, so the testimonial section remains absent from production until genuine approved text is added to `src/data/testimonials.ts` and marked verified.
- Centralized profile education and experience display dates. Wise Work now reads **Nov 2025 – Dec 2026** with completed/past-tense wording. MCA now reads **2025** across the profile, About page, and Human essay.
- Copied the supplied resume without modification to `public/resume/Santhosha_Mohananda_Resume.pdf`. The served file returned HTTP 200 with `application/pdf`, matched the supplied file’s SHA-256, opened in a new tab, and downloaded successfully. Visual review of the PDF showed Wise Work dates Nov 2025–Dec 2026 and an MCA date of Jan 2025, so it is consistent with the requested year and experience range.
- Unified the dot pitch and radius tokens for shared dotted divider fields and shell edges. Removed the mismatched square boundary pattern from the profile divider. Light/dark colors continue to come from the theme tokens.

## Verification

- `npm run typecheck` passed.
- `npm run build` passed. Vite reports the existing warning for JavaScript chunks larger than 500 kB.
- `scripts/phase92-qa.mjs` passed in Chromium against the local production preview and development server. It covered the nine requested widths (320, 375, 390, 402, 430, 768, 1024, 1440, and 1920 px) in light and dark themes, all main routes, overflow checks, production testimonial suppression, anonymous development carousel, pagination, keyboard navigation, touch swipe, reduced motion, PDF response/view/download, and zero browser console errors.
- `npm run test:phase9-mobile` passed all 20 mobile/desktop viewport and theme layout checks, and passed the camera/tripod attachment and detachment checks. It then failed twice at the existing physics assertion that expects an ejected photo to move more than 3 px within 180 ms. No toy or physics implementation was changed in this phase, and that assertion remains unresolved.
- No deployment was performed. Physical iOS/Android devices and Safari/WebKit were unavailable.

## Before and after

The `before` images are copies of the screenshots supplied with the request. `after` images were captured from the local build or development server.

| Area | Before | After |
| --- | --- | --- |
| Home testimonial | ![Before home testimonial](before/testimonials-home.png) | ![After testimonial, light](after/testimonials-desktop-light.png) |
| Extended testimonial | ![Before extended testimonial](before/testimonials-extended.png) | ![After testimonial, dark](after/testimonials-desktop-dark.png) |
| Dotted divider | ![Before dotted squares](before/dotted-border-squares.png) | ![After profile divider, dark](after/profile-divider-dark.png) |

Additional captures are in `docs/phase9.2/after/`, with machine-readable results in `docs/phase9.2/TEST_RESULTS.json`.

## Files changed

- `src/components/home/TestimonialsCarousel.tsx`
- `src/components/home/TestimonialsCarousel.css`
- `src/components/home/HeroIntroduction.tsx`
- `src/components/experience/ExperienceDetails.tsx`
- `src/components/layout/SectionDivider.css`
- `src/data/testimonials.ts`
- `src/data/profile.ts`
- `src/data/experience.ts`
- `src/data/aboutWork.ts`
- `src/data/human.ts`
- `src/pages/AboutPage.tsx`
- `src/styles/tokens.css`
- `src/styles/global.css`
- `public/resume/Santhosha_Mohananda_Resume.pdf`
- `scripts/phase92-qa.mjs`
