# About and Work reference audit

## Inspection

Inspected the live reference routes `/about` and `/work` in desktop and mobile viewports, with light and dark theme states. Captures are retained in [`phase3-qa/reference/`](phase3-qa/reference/). The shared frame measures 720px, with a 56px navigation bar, 24px inner page inset, Geist body/UI, Geist Mono metadata, and Instrument Serif display headings.

The About reference uses a title block followed by compact prose, right-now rows, education, and a human-page link. It also includes personal testimonials, which are omitted here because no authentic quotes were provided. The local profile illustration is shown in the small mobile title slot.

The Work reference uses a role summary, quick-summary disclosure, long-form details, project entries, and a toolkit. Its company-specific logo, employee photos, testimonials, and performance figures are not reused. The local page marks the apprenticeship complete and presents project diagrams as conceptual sketches.

## Content decisions

- About prose reflects the confirmed MCA completion date, one-year Wise Work apprenticeship, engineering interests, and current learning direction.
- Education includes only the Master of Computer Applications, completed December 2024. No institution, GPA, or credential was invented.
- Work uses contribution language and details from the user's supplied project and apprenticeship information.
- AI Developer Collaboration Platform is labeled in progress; confirmed repository technologies are separated from technologies being explored.
- Incident Management System uses repository-confirmed stack and behavior. No unsupported impact numbers are shown.
- Project images are not available or approved, so minimal flow schematics are labeled as conceptual.
- Email address is supplied by the user and can be copied from the About page.

## Interactions and responsive behavior

- Shared navigation and theme control stay in the existing application shell.
- Work quick summary and long version are keyboard-operable buttons exposing `aria-expanded`.
- About email copy writes the user-provided address to the clipboard and announces completion.
- Mobile layout stacks project content and toolkit rows; narrow layouts wrap the email and metadata.
- `npm run test:phase3` covers both routes and themes at ten widths, checks disclosures/copy, and saves page screenshots.
