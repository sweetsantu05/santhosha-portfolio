# Connect the live postcard mailbox

**Completed:** live integration now works in `santhosha-portfolio-postcards`. See [POSTCARD_LIVE_INTEGRATION.md](POSTCARD_LIVE_INTEGRATION.md) for verified results, Enterprise provider/debug setup and current owner actions. The older unconfigured/Classic v3 instructions below are retained as history and must not be used for a new setup.

Checked 2026-12-15: `.env.local` and all four required client values are absent. `firebase login:list --json` has no signed-in account; `firebase projects:list --json` reports “Failed to authenticate, have you run firebase login?”. Whether an existing project is available cannot be determined until sign-in. The current page exits before a Firestore request, so this is not evidence of a database permission, index or network fault.

The source and restrictive rules are ready. Live submission/retrieval have **not** succeeded or been tested. Emulator acknowledgements are separate evidence.

## One-time owner steps

1. In a terminal at `C:\Dev\santhosha-portfolio`, run `npx firebase login`. Sign in with the Google account that should own the portfolio mailbox. Do not send an account password, OAuth token or service-account key in chat.
2. Open [Firebase Console](https://console.firebase.google.com/). Select an existing project owned by you, or create one with the display name **Santhosha Portfolio Postcards**. Use the assigned project ID; its availability has not been guessed. Keep Spark/no billing and skip optional Analytics. Do not select `krishnagupta`; the app now rejects that reference project explicitly.
3. Open **Build → Firestore Database → Create database**. Choose the default Native/Standard database, production security mode and a suitable permanent region (Mumbai `asia-south1` is a nearby option). Do not enable permissive test rules or add billing.
4. Open **Project settings → General → Your apps → Web (`</>`)**. Register **portfolio-postcards**, without enabling Hosting. In **SDK setup and configuration → Config**, copy these public values into a new, ignored file `C:\Dev\santhosha-portfolio\.env.local`:

   ```dotenv
   VITE_FIREBASE_API_KEY=<apiKey>
   VITE_FIREBASE_AUTH_DOMAIN=<authDomain>
   VITE_FIREBASE_PROJECT_ID=<projectId>
   VITE_FIREBASE_APP_ID=<appId>
   VITE_USE_FIREBASE_EMULATOR=false
   VITE_FIREBASE_APPCHECK_SITE_KEY=<registered reCAPTCHA v3 site key>
   ```

   Replace the bracketed labels with the actual Web app values. They are instructions, not working configuration. Storage bucket and messaging sender ID are not used by the postcard code. Firebase Authentication is not required by the existing anonymous-create/owner-Console moderation model; no authentication requirement was removed.
5. In **Security → App Check → Apps**, register that same web app with the existing reCAPTCHA v3 integration. Register the actual website domains with the provider; put only its public site key in `.env.local` and its secret in the provider/Console registration, never in frontend code. Verify requests in App Check metrics, then enable **Cloud Firestore enforcement** before opening public submissions. Local emulator testing bypasses neither a live project's rules nor its App Check enforcement. See [Firebase’s provider setup](https://firebase.google.com/docs/app-check/web/recaptcha-provider). Do not commit App Check debug tokens; local live testing must use a registered domain/provider or the documented, uncommitted debug-provider setup.
6. After sign-in, run the following, replacing `ACTUAL_PROJECT_ID` with the ID shown in your Console:

   ```powershell
   npx firebase projects:list
   npx firebase deploy --only firestore:rules,firestore:indexes --project ACTUAL_PROJECT_ID
   npm run check:postcard-config
   npm run build
   npm run dev
   ```

   The deployment command publishes only the postcard rules/indexes, not the portfolio. Review the target project first. Copy the same public variables to the eventual hosting build environment before its next authorized deployment. This task did not deploy any cloud resources or the site.
7. Open `/postcard` on the registered local/live domain. Submit one identifiable test note. Success must appear only after acknowledgement. Confirm its Firestore document has the server `createdAt` timestamp and `moderationStatus: pending`.
8. In **Firestore Database → Data → postcards**, review the document. Change only `moderationStatus` to `approved` to publish, or `rejected` to keep it private. Only trusted project owners with Console IAM access can do this; the public app cannot modify any postcard. The approved note should appear in the live mailbox, then persist after reload, a second browser and a dev-server restart. Delete the identifiable test document through the owner Console after verification.

App Check reduces unauthorized clients; it is not a server-side per-IP rate limiter. Existing validation, private pending/rejected records and owner moderation remain enforced. The browser adds in-flight/identical-delivery retry protection, not a guarantee against arbitrary direct API abuse. No billing or new server infrastructure was enabled.

Once step 1 is complete, the project listing and actual client configuration can be checked here without asking for secrets. Until then, live connection is the remaining account-owner blocker.
