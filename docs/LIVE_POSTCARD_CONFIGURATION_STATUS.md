# Live postcard configuration status — 2026-12-09

The app currently has no `.env.local`, Firebase project ID, production credentials, or confirmed live Firestore/App Check state. Postcard storage therefore remains disconnected. The public UI now says “Postcard storage is not connected yet. Please try again later.” Setup details remain in `docs/POSTCARD_BACKEND_SETUP.md`.

To connect the owner's Firebase project, create/register a Web app, fill the four public client values in a local `.env.local` (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`), keep emulator mode off for a live build, deploy reviewed restrictive rules/indexes to the exact project, and configure/verify App Check. Never use a service account key in frontend variables. Do not reuse the reference owner's backend.

No live test postcard was sent and no live project state is claimed. Local emulator checks validate rules and UI behavior only. Review the current Firebase pricing-plan, Firestore pricing, and App Check guidance linked in `docs/POSTCARD_BACKEND_SETUP.md` before enabling production traffic. Firebase plan/quota details are changeable; this status does not promise a free quota or no-cost operation.

## Dependency note

The 2026-12-09 npm audit reports 4 high advisories with production dependencies, rooted in the `@grpc/grpc-js` version pinned by the installed Firebase Firestore package. The full tree reports 18 findings. npm's `--force` suggestion downgrades Firebase to a breaking release, so it was not applied. Live Firebase activation should wait for a compatible upstream fix or a reviewed dependency strategy.
