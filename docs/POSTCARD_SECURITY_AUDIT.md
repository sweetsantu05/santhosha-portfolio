# Postcard security audit

## Live Enterprise integration — 2026-12-15

Owner project `santhosha-portfolio-postcards` is now configured and verified with actual live writes, pending privacy, trusted approval/rejection, cross-browser retrieval and test-document cleanup. Enterprise App Check is configured with automatic refresh; localhost uses one registered private development-only debug token. Production debug mode/token exclusion and instance reuse were browser-tested. Rules/indexes were deployed to the owner project only; App Check enforcement remains UNENFORCED. See `POSTCARD_LIVE_INTEGRATION.md`. Older missing-configuration notes below describe earlier checkpoints.

## Targeted Fix 08 — 2026-12-15

The required client configuration is absent and Firebase CLI is signed out; no live project, deployed rules or App Check state can be verified yet. `POSTCARD_OWNER_CONNECT.md` gives exact owner steps. No production authentication or App Check requirement was disabled. Owner Console moderation is retained; public updates and deletes remain denied.

Multiline validation now accepts line breaks while rejecting whitespace-only notes. Creation still permits exactly the existing five fields, a server timestamp and pending status. The client creates a unique document reference and waits for server acknowledgement. A synchronous lock prevents accidental double submission. In-memory delivery receipts reuse an identical draft's pending/confirmed write during that page session; they are not postcard storage or a server-side abuse limit. A connection timeout keeps the draft and never announces success.

The approved-only mailbox listener waits for a server snapshot before declaring an empty mailbox, displays dates and safely renders visitor text. The app explicitly refuses the reference owner's project ID. Emulator tests cover actual writes, moderation/privacy, invalid data, retry and browser/server-restart persistence; this is not live verification.

## Data flow

- Browser submits only `message`, `signature`, an allowlisted `stampId`, server timestamp, and the fixed `pending` status to the project's own Firestore.
- Security Rules limit message length to 1–240 characters, signature length to 30, stamp IDs to local artwork choices, and the key set to exactly five fields.
- A caller cannot assign a timestamp, choose an approved status, read pending records, update records, or delete records.
- Public listing must filter on `moderationStatus == approved` and request no more than 30 items. The client requests the newest 24.
- Message and signature are rendered as React text, not HTML. User text is not used to construct a URL or select an asset.
- No mailto side effect or reference-site endpoint is involved.

## Abuse and operational limits

The browser is an untrusted client. Firestore Rules enforce data shape and privacy but do not implement a robust per-IP rate limit, spam scoring, or moderation queue. Firebase App Check can reduce unauthorized scripted clients when configured and enforced, but it does not replace rules or guarantee spam prevention. Monitor submissions and delete abuse in the console. If stronger rate limiting or automated moderation becomes necessary, add a trusted server endpoint with a suitable abuse-control design and review its hosting/billing requirements first.

## Verification status

Rules are covered by `scripts/postcard-rules.test.mjs` against the Firestore emulator. Those tests exercise anonymous valid creation, invalid payload rejection, pending privacy, approved filtered reads, and denied updates/deletes. `scripts/postcard-ui-emulator-qa.mjs` also exercises a real browser submission against that emulator, moderation approval through the trusted test context, public listing after approval, and text-only rendering. These tests do not prove the live Firebase project's deployed rules, project IAM, App Check enforcement, quota configuration, or live moderation workflow. No Firebase project credentials were supplied and no project was created or deployed in this task.
