import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app'
import { initializeAppCheck, ReCaptchaEnterpriseProvider, type AppCheck } from 'firebase/app-check'
import { getFirestore, connectFirestoreEmulator, type Firestore } from 'firebase/firestore'
import { firebaseConfig, firebaseConfigured, firebaseEmulator, firebaseOwnProject } from './firebaseConfig'
let app: FirebaseApp | null = null
let database: Firestore | null = null
type FirebaseRuntime = { app: FirebaseApp; database: Firestore; appCheck: AppCheck | null }
// Reuse the same instances across development hot reloads as well as imports.
const runtime = globalThis as typeof globalThis & { __portfolioFirebaseRuntime?: FirebaseRuntime; FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean | string }
let appCheck: AppCheck | null = null

if (firebaseConfigured) {
  if (!firebaseOwnProject) throw new Error('Use your own Firebase project for postcards.')
  if (!firebaseEmulator && firebaseConfig.projectId?.startsWith('demo-')) throw new Error('A demo Firebase project can only be used with the local emulator.')
  const cached = runtime.__portfolioFirebaseRuntime
  app = cached?.app ?? (getApps().length ? getApp() : initializeApp(firebaseConfig))
  if (app.options.projectId !== firebaseConfig.projectId) throw new Error('The initialized Firebase app does not match the postcard project.')
  const emulator = firebaseEmulator
  const siteKey = import.meta.env.VITE_FIREBASE_APPCHECK_SITE_KEY?.trim()
  if (import.meta.env.DEV && !emulator && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
    runtime.FIREBASE_APPCHECK_DEBUG_TOKEN = import.meta.env.VITE_FIREBASE_APPCHECK_DEBUG_TOKEN?.trim() || true
  }
  appCheck = cached?.appCheck ?? null
  if (!emulator && siteKey && !appCheck) appCheck = initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(siteKey), isTokenAutoRefreshEnabled: true })
  database = cached?.database ?? getFirestore(app)
  if (emulator && !cached) connectFirestoreEmulator(database, import.meta.env.VITE_FIRESTORE_EMULATOR_HOST || '127.0.0.1', Number(import.meta.env.VITE_FIRESTORE_EMULATOR_PORT || 8080))
  runtime.__portfolioFirebaseRuntime = { app, database, appCheck }
}

export const firestore = database
export const firebaseAppCheck = appCheck
export const firebaseReady = Boolean(app && database)
export const firebaseAppCheckReady = Boolean(firebaseEmulator || appCheck)
