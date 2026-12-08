import { initializeApp, type FirebaseApp } from 'firebase/app'
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check'
import { getFirestore, connectFirestoreEmulator, type Firestore } from 'firebase/firestore'
import { firebaseConfig, firebaseConfigured } from './firebaseConfig'
let app: FirebaseApp | null = null
let database: Firestore | null = null

if (firebaseConfigured) {
  app = initializeApp(firebaseConfig)
  const emulator = import.meta.env.VITE_USE_FIREBASE_EMULATOR === 'true'
  const siteKey = import.meta.env.VITE_FIREBASE_APPCHECK_SITE_KEY
  if (!emulator && siteKey) initializeAppCheck(app, { provider: new ReCaptchaV3Provider(siteKey), isTokenAutoRefreshEnabled: true })
  database = getFirestore(app)
  if (emulator) connectFirestoreEmulator(database, import.meta.env.VITE_FIRESTORE_EMULATOR_HOST || '127.0.0.1', Number(import.meta.env.VITE_FIRESTORE_EMULATOR_PORT || 8080))
}

export const firestore = database
export const firebaseReady = Boolean(app && database)
export const firebaseAppCheckReady = Boolean(import.meta.env.VITE_USE_FIREBASE_EMULATOR === 'true' || import.meta.env.VITE_FIREBASE_APPCHECK_SITE_KEY)
