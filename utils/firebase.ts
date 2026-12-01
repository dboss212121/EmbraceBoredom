import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app'
import { getFirestore, Firestore } from 'firebase/firestore'

/**
 * Firebase configuration for the Global Top 10 "Wall of Stillness" leaderboard.
 *
 * Set these via EXPO_PUBLIC_FIREBASE_* environment variables (recommended)
 * or paste your Firebase Web App config values directly below.
 */
declare const process: {
  env: Record<string, string | undefined>
}

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '',
}

let cachedDb: Firestore | null = null

/**
 * Returns true when Firebase credentials have been provided.
 */
export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId)
}

/**
 * Lazily initializes and returns the Firestore instance, or null if not configured.
 */
export function getFirebaseDb(): Firestore | null {
  if (!isFirebaseConfigured()) {
    return null
  }

  if (cachedDb) {
    return cachedDb
  }

  try {
    const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)
    cachedDb = getFirestore(app)
    return cachedDb
  } catch (error) {
    console.error('Error initializing Firebase:', error)
    return null
  }
}
