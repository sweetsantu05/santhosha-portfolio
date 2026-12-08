# Maintenance guide

- Preserve the local, user-authorized source art and update `ASSET_MANIFEST.md` if new files are approved or added.
- Run `npm run typecheck`, `npm run build`, `npm run test:phase7.1b`, `npm run test:phase7.1a`, `npm run test:phase6`, `npm run test:postcard-rules`, and `npm run test:postcard-ui` before a release.
- Review new Firestore submissions in the Firebase console. Approve only appropriate content; delete abuse. Never mark an item approved from untrusted client code.
- Keep Firestore rules and their emulator tests in sync whenever the postcard schema changes. Review App Check metrics before enabling or changing enforcement.
- Re-check entrance behavior under first visit, warm visit, reduced motion, light/dark themes, desktop, and mobile when avatar geometry or route layout changes.
- Keep toy art dimensions and configured body dimensions aligned; after modifying footer toy sizing or drag logic, re-run pile resize/drag/tidy QA.
- Run dependency security review as part of release maintenance. Do not use force upgrades without checking compatibility and the lockfile diff.
