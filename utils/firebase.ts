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
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? 'AIzaSyBpbgF9QohvU7lpOhdbkVKlHeoZOdypato',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? 'project-boredom-ec81a.firebaseapp.com',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? 'project-boredom-ec81a',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? 'project-boredom-ec81a.firebasestorage.app',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '388755053327',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '1:388755053327:web:c227bdc8a54d029750bc7a',
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID ?? 'G-THQ3HLP8ME',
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
