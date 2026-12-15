export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim(),
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim(),
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim(),
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim(),
}

export const firebaseConfigured = Object.values(firebaseConfig).every(value => typeof value === 'string' && value.length > 0)
export const firebaseEmulator = import.meta.env.VITE_USE_FIREBASE_EMULATOR === 'true'
// The reference owner's production database must never receive this site's notes.
export const firebaseOwnProject = firebaseConfig.projectId !== 'krishnagupta'
export const FIRESTORE_SETUP_MESSAGE = 'Postcard storage is not connected yet. Please try again later.'
