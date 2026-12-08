# Deployment guide

## Build and host

Use Node.js supported by the project dependencies, run `npm ci`, then `npm run build`. Serve the generated `dist/` directory with SPA route fallback to `index.html` and HTTPS enabled. Configure environment variables in the hosting provider before building; the Vite client values are compiled into the public app and must not contain private keys.

## Firestore postcards

Before public deployment, complete [`POSTCARD_BACKEND_SETUP.md`](POSTCARD_BACKEND_SETUP.md): create and configure the owner's Firebase project, set the four public web app variables, publish Firestore rules and indexes, configure App Check, monitor it, and enforce it for Cloud Firestore. Verify one pending write, confirm it cannot be publicly read, approve it in the console, and confirm the approved mailbox loads. Do not deploy to a Firebase project until the target project ID is checked. No project alias or credentials are committed here.

The portfolio still renders without Firebase configuration, but postcard persistence is unavailable and the page shows a setup message. Production build completion does not imply backend readiness. Firestore quota, pricing, and App Check state must be reviewed in the owner's project.
