# Postcard live status

The local public route `/postcards` returned HTTP 200 and loaded in the Phase 8 browser audit. The project has no `.env` with Firebase client configuration. `docs/LIVE_POSTCARD_CONFIGURATION_STATUS.md` records the exact missing setup values and approved boundary. `docs/POSTCARD_BACKEND_SETUP.md` contains owner-project setup steps; `firestore.rules` and emulator tests are local.

No live postcard was sent, no Firebase values were exposed, and no reference backend was accessed. Emulator success must not be described as live delivery. Live persistence remains blocked until the owner’s Firebase configuration/rules/App Check setup exists and is verified.
