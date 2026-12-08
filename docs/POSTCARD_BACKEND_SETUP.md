# Postcard backend setup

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
