import AsyncStorage from '@react-native-async-storage/async-storage'
import { doc, getDoc, runTransaction } from 'firebase/firestore'
import { getFirebaseDb, isFirebaseConfigured } from './firebase'

export interface Session {
  id: number
  duration: number
  timestamp: string // ISO String
}

export interface DailyStat {
  date: string // e.g., "2026-06-09"
  lastSession: Session | null
  bestSession: Session | null
}

export interface HighScoreEntry {
  id: string
  initials: string // 3 uppercase letters (A-Z)
  duration: number // seconds
  timestamp: string // ISO string
}

export const MAX_HIGHSCORES = 10
const HIGHSCORES_KEY = 'highscores'
const LEADERBOARD_COLLECTION = 'leaderboard'
const LEADERBOARD_DOC_ID = 'top10'

/**
 * Retrieves all raw personal sessions from local storage
 */
export async function getSessions(): Promise<Session[]> {
  try {
    const existing = await AsyncStorage.getItem('sessions')
    return existing ? JSON.parse(existing) : []
  } catch (error) {
    console.error('Error reading sessions:', error)
    return []
  }
}

/**
 * Saves a new personal session locally
 */
export async function saveSession(seconds: number): Promise<void> {
  try {
    const existing = await AsyncStorage.getItem('sessions')
    const sessions: Session[] = existing ? JSON.parse(existing) : []

    sessions.push({
      id: Date.now(),
      duration: seconds,
      timestamp: new Date().toISOString(),
    })

    await AsyncStorage.setItem('sessions', JSON.stringify(sessions))
  } catch (error) {
    console.error('Error saving session:', error)
  }
}

/**
 * Groups all personal sessions by date and calculates the
 * Last Session and Best Session for each day.
 */
export async function getDailyStats(): Promise<DailyStat[]> {
  const sessions = await getSessions()
  const statsMap: { [dateStr: string]: Session[] } = {}

  sessions.forEach(session => {
    const d = new Date(session.timestamp)
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    const localDateStr = `${year}-${month}-${day}`

    if (!statsMap[localDateStr]) {
      statsMap[localDateStr] = []
    }
    statsMap[localDateStr].push(session)
  })

  const dailyStats: DailyStat[] = Object.keys(statsMap).map(dateStr => {
    const daySessions = statsMap[dateStr]

    const lastSession = daySessions.reduce(
      (latest, current) => (current.id > latest.id ? current : latest),
      daySessions[0]
    )

    const bestSession = daySessions.reduce(
      (longest, current) => (current.duration > longest.duration ? current : longest),
      daySessions[0]
    )

    return {
      date: dateStr,
      lastSession,
      bestSession,
    }
  })

  return dailyStats.sort((a, b) => b.date.localeCompare(a.date))
}

/**
 * Normalizes user initials to exactly 3 uppercase A-Z characters.
 */
export function sanitizeInitials(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3)
  return cleaned.padEnd(3, 'A')
}

/**
 * Returns true if the Global Firebase Top 10 leaderboard is configured.
 */
export function isGlobalLeaderboardEnabled(): boolean {
  return isFirebaseConfigured()
}

function sortAndTrimTop10(entries: HighScoreEntry[]): HighScoreEntry[] {
  return [...entries]
    .filter(
      e =>
        e &&
        typeof e.duration === 'number' &&
        e.duration > 0 &&
        typeof e.initials === 'string'
    )
    .sort((a, b) => {
      if (b.duration !== a.duration) return b.duration - a.duration
      return a.timestamp.localeCompare(b.timestamp)
    })
    .slice(0, MAX_HIGHSCORES)
}

async function getLocalHighScores(): Promise<HighScoreEntry[]> {
  try {
    const existing = await AsyncStorage.getItem(HIGHSCORES_KEY)
    const parsed: HighScoreEntry[] = existing ? JSON.parse(existing) : []
    return sortAndTrimTop10(parsed)
  } catch (error) {
    console.error('Error reading local highscores:', error)
    return []
  }
}

async function setLocalHighScores(scores: HighScoreEntry[]): Promise<void> {
  try {
    await AsyncStorage.setItem(HIGHSCORES_KEY, JSON.stringify(scores))
  } catch (error) {
    console.error('Error caching local highscores:', error)
  }
}

/**
 * Retrieves the sorted Top 10 highscores.
 * Uses Firebase Firestore (`leaderboard/top10`) when configured so scores are global
 * across all devices, with automatic local AsyncStorage fallback.
 */
export async function getHighScores(): Promise<HighScoreEntry[]> {
  const db = getFirebaseDb()

  if (db) {
    try {
      const ref = doc(db, LEADERBOARD_COLLECTION, LEADERBOARD_DOC_ID)
      const snap = await getDoc(ref)
      const rawScores = snap.exists() ? (snap.data()?.scores as HighScoreEntry[] | undefined) : []
      const sorted = sortAndTrimTop10(Array.isArray(rawScores) ? rawScores : [])
      await setLocalHighScores(sorted)
      return sorted
    } catch (error) {
      console.error('Error fetching global highscores from Firebase, falling back to cache:', error)
    }
  }

  return getLocalHighScores()
}

/**
 * Returns the 1-based rank (1..MAX_HIGHSCORES) a duration would achieve,
 * or null if it does not qualify for the Top 10 board.
 */
export async function getHighScoreRank(duration: number): Promise<number | null> {
  if (duration <= 0) return null

  const scores = await getHighScores()

  const insertIndex = scores.findIndex(entry => duration > entry.duration)
  if (insertIndex !== -1) {
    return insertIndex + 1
  }

  if (scores.length < MAX_HIGHSCORES) {
    return scores.length + 1
  }

  return null
}

/**
 * Returns true if the given duration qualifies for the Top 10 highscore board.
 */
export async function isNewHighScore(duration: number): Promise<boolean> {
  const rank = await getHighScoreRank(duration)
  return rank !== null
}

/**
 * Atomically submits a new highscore with 3-letter initials.
 * In Firebase Firestore, uses a transaction on `leaderboard/top10` so there are
 * strictly at most 10 records — any new qualifying score pushes out the lowest time.
 */
export async function saveHighScore(
  initials: string,
  duration: number
): Promise<{
  entry: HighScoreEntry
  highScores: HighScoreEntry[]
  rank: number
  source: 'global' | 'local'
}> {
  const normalizedInitials = sanitizeInitials(initials)
  const entry: HighScoreEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    initials: normalizedInitials,
    duration,
    timestamp: new Date().toISOString(),
  }

  const db = getFirebaseDb()

  if (db) {
    try {
      const ref = doc(db, LEADERBOARD_COLLECTION, LEADERBOARD_DOC_ID)
      const updated = await runTransaction(db, async transaction => {
        const snap = await transaction.get(ref)
        const current = snap.exists()
          ? (snap.data()?.scores as HighScoreEntry[] | undefined) ?? []
          : []

        const nextScores = sortAndTrimTop10([...current, entry])
        transaction.set(ref, {
          scores: nextScores,
          updatedAt: new Date().toISOString(),
        })
        return nextScores
      })

      await setLocalHighScores(updated)
      const rank = updated.findIndex(item => item.id === entry.id) + 1
      return {
        entry,
        highScores: updated,
        rank: rank > 0 ? rank : MAX_HIGHSCORES,
        source: 'global',
      }
    } catch (error) {
      console.error('Error saving global highscore to Firebase, saving locally:', error)
    }
  }

  const existing = await getLocalHighScores()
  const updated = sortAndTrimTop10([...existing, entry])
  await setLocalHighScores(updated)
  const rank = updated.findIndex(item => item.id === entry.id) + 1

  return {
    entry,
    highScores: updated,
    rank: rank > 0 ? rank : MAX_HIGHSCORES,
    source: 'local',
  }
}