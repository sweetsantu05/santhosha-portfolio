# Live postcard integration

Verified 2026-12-15 against **santhosha-portfolio-postcards**, not the emulator or reference owner's project.

- Required Web app values are present, match the owner's registered app/project, and worked for live requests. Emulator mode is false. `.env.local` is ignored by Git; no credentials are included here.
- `ReCaptchaEnterpriseProvider` replaces the Classic v3 provider, with automatic token refresh. The existing Enterprise/Fraud Defense registration's site key matches the configured key. Shared runtime caching reuses Firebase, Firestore and App Check instances across repeated imports/hot reloads.
- One **Portfolio localhost development** debug token was registered through the authenticated Firebase CLI. It is stored only in ignored `.env.development.local`; no manual token registration is required. Debug mode is restricted to development builds on loopback hosts. The production build neither contains this token nor sets `FIREBASE_APPCHECK_DEBUG_TOKEN`.
- Reviewed rules and the approved-status/creation-time index were deployed **only** to this project. The index is READY. Public creation remains bounded and pending; public update/delete/moderation remain denied. Trusted owner IAM access handles moderation.
- A real browser at `http://localhost:5173/postcard` obtained a valid App Check token and submitted an identifiable integration-test postcard. The UI confirmed only after the live write succeeded. An owner-authenticated read confirmed exactly one pending document and a server creation timestamp.
- Pending text stayed private. Trusted approval published it through the live mailbox listener. Reload and a second mobile browser retrieved it successfully. Rejection removed it from the public mailbox. The single integration-test document was then deleted, without changing any other documents.
- The database is Native Firestore in `asia-south1`. No project, paid service, billing upgrade or website deployment was created. Firestore App Check enforcement remains UNENFORCED; it was not changed.

Checks passed: `npm run check:postcard-config`, `npm run typecheck`, `npm run build`, `node scripts/postcard-live-qa.mjs`, and `node scripts/postcard-production-guard-qa.mjs`. Sanitized live results and screenshots are in `docs/fix08/live/`. Earlier `docs/fix08/postcard-results.json` remains explicitly emulator-only evidence.

## Owner actions

No further manual action is required for localhost submissions. For normal moderation, open [Firestore Data](https://console.firebase.google.com/project/santhosha-portfolio-postcards/firestore/data), select a pending document in `postcards`, and change only `moderationStatus` to `approved` or `rejected`.

Before enabling App Check enforcement, verify the deployed site's real domain with the Enterprise provider and review valid-request metrics in [App Check](https://console.firebase.google.com/project/santhosha-portfolio-postcards/appcheck). Local debug-token success verifies development access, not production-domain risk assessment. Do not add localhost to the production reCAPTCHA domain list. See Firebase's [Enterprise setup](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider) and [debug-provider guidance](https://firebase.google.com/docs/app-check/web/debug-provider).

If a different local browser cannot obtain a token, restart Vite so it loads `.env.development.local`. To inspect or revoke the registered development token, use App Check → Apps → portfolio-postcards → three-dot menu → Manage debug tokens. Its private value is in the ignored development-only file; do not copy it into production settings, reports or source control.
