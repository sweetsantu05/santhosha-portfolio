export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const firebaseConfigured = Object.values(firebaseConfig).every(value => typeof value === 'string' && value.length > 0)
export const FIRESTORE_SETUP_MESSAGE = 'Postcard storage is not connected yet. Add the Firebase settings from docs/POSTCARD_BACKEND_SETUP.md.'
