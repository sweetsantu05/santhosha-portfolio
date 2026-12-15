# Postcard backend setup

**Live setup is now complete:** the owner's `santhosha-portfolio-postcards` project was verified on 2026-12-15 with the Enterprise App Check provider, a registered localhost debug token, deployed rules/indexes and actual live submission/moderation/retrieval. See [POSTCARD_LIVE_INTEGRATION.md](POSTCARD_LIVE_INTEGRATION.md). Earlier Classic v3 and missing-configuration instructions below are historical and superseded.

**Current Fix 08 setup:** see [POSTCARD_OWNER_CONNECT.md](POSTCARD_OWNER_CONNECT.md) for the exact sign-in, Console pages, client values, App Check, rules-only deployment and live checks. On 2026-12-15 the CLI is signed out and all four required local values are absent; owner-project existence is unknown. `npm run check:postcard-config` reports missing public build settings without printing credentials. No live write or cloud deployment has been performed.

The postcard page writes to this project's own Cloud Firestore database. It does not call the reference website, send email, or expose unreviewed notes in the public mailbox. New notes have `moderationStatus: pending`; an owner must approve them in the Firebase console before they are readable.

## Local rules test

Install dependencies, then run `npm run test:postcard-rules` and `npm run test:postcard-ui`. Both commands start the Firestore emulator, evaluate `firestore.rules`, and stop it afterward. The rules suite checks allowed/denied operations; the UI suite posts a note through the React form, confirms it stays private while pending, approves it through a trusted test context, confirms it appears publicly, and checks submitted text is not interpreted as HTML. Java is required. Emulator data is temporary unless emulator import/export is configured.

## Connect your own Firebase project

1. In Firebase Console, create a project and add a Web app. Enable Cloud Firestore in production mode and select a region appropriate for your audience.
2. Copy `.env.example` to `.env.local` and fill `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, and `VITE_FIREBASE_APP_ID` from the Web app settings. These are client configuration values, not service-account credentials. Never put a service account key in a `VITE_` variable.
3. Publish rules and indexes with `npx firebase deploy --only firestore:rules,firestore:indexes --project YOUR_PROJECT_ID`. Review the diff and target project before running the command. The project alias is intentionally not set in this repository.
4. For local browser testing, set `VITE_USE_FIREBASE_EMULATOR=true` and run `npm run dev`. For production, set it to `false` and add the four Firebase values to the hosting provider's build environment.
5. Register the web app with Firebase App Check using reCAPTCHA v3. Set `VITE_FIREBASE_APPCHECK_SITE_KEY`, deploy and monitor valid requests, then enable App Check enforcement for Cloud Firestore in Firebase Console. A site key alone does not turn on server enforcement. Recheck the app after enforcement.
6. To review submissions, open Firestore's `postcards` collection. Verify a note, then change only `moderationStatus` from `pending` to `approved` in the trusted Firebase Console. For abuse or removal, delete the document in the console. The public client cannot approve, edit, or delete a postcard.

Firestore's published no-cost quota and billing behavior depend on the current Firebase plan and usage; review [Firebase pricing](https://firebase.google.com/docs/firestore/pricing) before enabling production traffic. This repository does not enable billing or create a Firebase project. No project credentials are present here, so live writes and App Check enforcement remain unverified until the owner completes setup.

## Phase 7.1C project-specific status and setup checklist

The local inspection found no `.env.local`, Firebase project ID, or configured production web app. The following values are empty/missing in `.env.example` and read directly by `src/lib/firebaseConfig.ts`:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_APP_ID`

The existing code does not require Firebase Authentication for postcard creation. It uses anonymous Firestore `addDoc`, sets `createdAt` with `serverTimestamp()`, and hard-codes `moderationStatus: 'pending'`. The mailbox queries only `approved` notes, ordered by `createdAt` descending with a 24-item limit. `firestore.rules` validates fields, the five allowed stamp IDs, message (1–240 non-whitespace characters), signature (0–30 characters), server timestamp and pending status; public updates/deletes are denied. An owner moderates through the Firebase console, not the public client.

When ready, do this in your own Firebase account:

1. Create a Firebase project. Do not add billing for this setup; review current plan quotas before enabling production traffic. Create Cloud Firestore in Native mode and select a nearby region that you can keep for the life of the database.
2. In Project settings → General → Your apps, register a Web app for this portfolio. Copy its `apiKey`, `authDomain`, `projectId`, and `appId` into a local copy of this project's `.env.example` named `.env.local`. Keep `VITE_USE_FIREBASE_EMULATOR=false` for live mode. Do not add a service-account JSON or private key to the frontend.
3. In App Check, register the same web app with reCAPTCHA v3 and use its site key as `VITE_FIREBASE_APPCHECK_SITE_KEY`. `src/lib/firebase.ts` initializes `ReCaptchaV3Provider` only when this key is present and emulator mode is off. Validate app requests before enabling Firestore enforcement. Never commit debug tokens. App Check enforcement is a Console setting and is not enabled by setting this variable alone.
4. Review `firestore.rules` and `firestore.indexes.json`, then deploy only those resources to the intended project: `npx firebase deploy --only firestore:rules,firestore:indexes --project YOUR_PROJECT_ID`. Replace the placeholder with the exact project ID. Do not use permissive test rules.
5. Start a production-mode local build with `npm run dev`. With the four values present and emulator mode false, the postcard page should query the mailbox. Select one of the five allowed stamps, enter a nonblank message of at most 240 characters and optional signature of at most 30, then press “post it.” The UI only confirms after `addDoc` succeeds; failure keeps the draft. Verify the new `postcards` document has a server timestamp and `pending` status in the Firebase Console.
6. For moderation, open that document in the Console and change only `moderationStatus` to `approved`. Refresh the public postcard page in a separate browser session and confirm it appears. For removal, delete it in the Console. Public rules prohibit client moderation.
7. A live test postcard is not submitted yet. After the project is configured, tell me the live test is approved; then the submission and separate-session mailbox check can be performed and reported. Do not send this test to the reference website.

For local emulator mode, set `VITE_USE_FIREBASE_EMULATOR=true` and retain the existing host/port defaults (`127.0.0.1:8080`); the emulator uses a demo project and cannot create live records. The passed rules and browser-emulator tests establish only local behavior. No Firebase value, App Check enforcement state, deployed index/rule state, or live mailbox has been verified. Creating a live project or running the live submission remains an owner action; this project has not enabled billing or deployed anything.

## Current no-billing note (checked 2026-12-08)

Firebase currently describes Spark as no-cost without payment information, and lists Cloud Firestore with daily free quota. Firestore's current published free quota is one qualifying database per project, 1 GiB stored data, 50,000 document reads/day, 20,000 writes/day, 20,000 deletes/day, and 10 GiB/month egress. On Spark, exceeding the relevant no-cost quota can shut off that product for the rest of the billing cycle; linking billing upgrades the project to Blaze. App Check is listed as no-cost, with provider-specific limits; the existing integration uses reCAPTCHA v3. Review the current [Firebase pricing plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans), [Firestore usage and billing](https://firebase.google.com/docs/firestore/pricing), and [App Check reCAPTCHA v3 setup](https://firebase.google.com/docs/app-check/web/recaptcha-provider) in the console before enabling anything. No service was enabled in this project and no billing account was linked.

## Phase 7.1E status � 2026-12-09

No .env.local, Firebase project ID, live credentials, production rules deployment, or App Check enforcement state was found in this workspace. Live mail delivery cannot be verified or enabled from this checkout. The visitor-facing setup message is generic; configuration steps remain in this document. No reference-site backend is used and no live postcard was submitted. Check the current Firebase pricing, Firestore quotas, and App Check requirements before production setup; these terms can change. See docs/LIVE_POSTCARD_CONFIGURATION_STATUS.md.

## Phase 7.1F status — 2026-12-09

No Firebase configuration or live service was added by the precision pass. Postcard delivery and the approved mailbox remain unverified against a live Firebase project; the local UI preserves an unsubmitted draft when configuration is missing. Local Firestore rules and UI emulator tests are rerun as regressions only; they do not send a real postcard. No credentials were added, no reference-site backend is called, and no deployment was performed. The paper-textured postcard presentation remains local CSS/artwork; backend setup steps above are unchanged.
