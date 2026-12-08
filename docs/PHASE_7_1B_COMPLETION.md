# Phase 7.1B completion

This phase addresses the first-entry portrait sequence, footer toy interactions, and an independent moderated postcard mailbox. No redesign or Phase 7.2 work is included.

## Delivered

- Authorized local portrait layers animate from a centered first-entry state to the measured profile avatar. Warm and reduced-motion visits bypass the long transition.
- Toy drag cancellation, pointer ownership, resize scaling/position preservation, tidy redraw/reset, and post-reset physics wake were corrected.
- Postcards are written to a dedicated Firestore collection with pending moderation; only approved documents can be read publicly. Rules, indexes, emulator test harness, setup, and security limitations are documented.
- The user-authorized original assets remain local. No remote hotlinks, reference backend, credentials, or deployments were added.

## QA record

Run `npm run typecheck`, `npm run build`, `npm run test:phase7.1b`, `npm run test:phase7.1a`, `npm run test:phase6`, `npm run test:postcard-rules`, and `npm run test:postcard-ui`. The local entrance and toy scenario tests and generated captures are recorded under `docs/phase7-1b-qa/`. The postcard emulator tests validate the app and rules against a local emulator, not a live project. Firebase connection, project rules deployment, and enforced App Check require the owner's own project configuration; see `POSTCARD_BACKEND_SETUP.md`.

## Known limits

Entrance duration/easing and physics constants are visual reconstructions from browser observations. Toy collision geometry approximates irregular silhouettes. Firestore rules do not provide per-IP rate limiting. Live backend and real-device haptics are not certified in this phase. See the entrance, physics, and security audit documents.
