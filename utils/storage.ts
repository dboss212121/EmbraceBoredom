import AsyncStorage from '@react-native-async-storage/async-storage'
import { doc, getDoc, runTransaction } from 'firebase/firestore'
import { getFirebaseDb, isFirebaseConfigured } from './firebase'
import {
  detectUserRegion,
  GeoRegion,
  getBoardDescriptor,
  LeaderboardScope,
} from './location'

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
  countryCode?: string | null
  stateCode?: string | null
  usTimezoneLabel?: string | null
}

export interface BoardPlacement {
  scope: LeaderboardScope
  docId: string
  label: string
  rank: number
}

export const MAX_HIGHSCORES = 10
const HIGHSCORES_KEY_PREFIX = 'highscores_'
const LEGACY_HIGHSCORES_KEY = 'highscores'
const LEADERBOARD_COLLECTION = 'leaderboard'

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

function computeRankForDuration(scores: HighScoreEntry[], duration: number): number | null {
  if (duration <= 0) return null
  const insertIndex = scores.findIndex(entry => duration > entry.duration)
  if (insertIndex !== -1) return insertIndex + 1
  if (scores.length < MAX_HIGHSCORES) return scores.length + 1
  return null
}

async function getLocalBoardScores(docId: string): Promise<HighScoreEntry[]> {
  try {
    const key = docId === 'top10' ? LEGACY_HIGHSCORES_KEY : `${HIGHSCORES_KEY_PREFIX}${docId}`
    const existing = await AsyncStorage.getItem(key)
    const parsed: HighScoreEntry[] = existing ? JSON.parse(existing) : []
    return sortAndTrimTop10(parsed)
  } catch (error) {
    console.error(`Error reading local highscores for ${docId}:`, error)
    return []
  }
}

async function setLocalBoardScores(docId: string, scores: HighScoreEntry[]): Promise<void> {
  try {
    const key = docId === 'top10' ? LEGACY_HIGHSCORES_KEY : `${HIGHSCORES_KEY_PREFIX}${docId}`
    await AsyncStorage.setItem(key, JSON.stringify(scores))
  } catch (error) {
    console.error(`Error caching local highscores for ${docId}:`, error)
  }
}

/**
 * Fetches the sorted Top 10 highscores for a specific Firestore board document ID.
 */
export async function getHighScoresForBoard(docId: string): Promise<HighScoreEntry[]> {
  const db = getFirebaseDb()

  if (db) {
    try {
      const ref = doc(db, LEADERBOARD_COLLECTION, docId)
      const snap = await getDoc(ref)
      const rawScores = snap.exists() ? (snap.data()?.scores as HighScoreEntry[] | undefined) : []
      const sorted = sortAndTrimTop10(Array.isArray(rawScores) ? rawScores : [])
      await setLocalBoardScores(docId, sorted)
      return sorted
    } catch (error) {
      console.error(`Error fetching Firebase board ${docId}, falling back to cache:`, error)
    }
  }

  return getLocalBoardScores(docId)
}

/**
 * Retrieves the sorted Top 10 highscores for a given scope (defaults to 'global').
 */
export async function getHighScores(
  scope: LeaderboardScope = 'global',
  region: GeoRegion | null = null,
  overrideUsTimezoneId?: string | null
): Promise<HighScoreEntry[]> {
  const descriptor = getBoardDescriptor(scope, region, overrideUsTimezoneId)
  if (!descriptor.available) return []
  return getHighScoresForBoard(descriptor.docId)
}

/**
 * Returns the 1-based rank (1..MAX_HIGHSCORES) a duration would achieve on the global board,
 * or null if it does not qualify.
 */
export async function getHighScoreRank(duration: number): Promise<number | null> {
  if (duration <= 0) return null
  const scores = await getHighScores('global')
  return computeRankForDuration(scores, duration)
}

/**
 * Checks all applicable boards (Global, Country, US Timezone, State) and returns
 * every board where this duration qualifies for the Top 10.
 */
export async function getQualifyingBoards(
  duration: number,
  regionInput?: GeoRegion | null
): Promise<{ region: GeoRegion; qualifying: BoardPlacement[] }> {
  const region = regionInput ?? (await detectUserRegion())
  if (duration <= 0) {
    return { region, qualifying: [] }
  }

  const scopes: LeaderboardScope[] = ['global', 'country', 'us_timezone', 'state']
  const candidates = scopes
    .map(scope => ({ scope, ...getBoardDescriptor(scope, region) }))
    .filter(item => item.available)

  const results = await Promise.all(
    candidates.map(async candidate => {
      const scores = await getHighScoresForBoard(candidate.docId)
      const rank = computeRankForDuration(scores, duration)
      if (rank === null) return null
      return {
        scope: candidate.scope,
        docId: candidate.docId,
        label: candidate.label,
        rank,
      } satisfies BoardPlacement
    })
  )

  return {
    region,
    qualifying: results.filter((r): r is BoardPlacement => r !== null),
  }
}

/**
 * Returns true if the given duration qualifies for the Global Top 10 board.
 */
export async function isNewHighScore(duration: number): Promise<boolean> {
  const rank = await getHighScoreRank(duration)
  return rank !== null
}

async function saveEntryToBoard(
  docId: string,
  scope: LeaderboardScope,
  label: string,
  entry: HighScoreEntry
): Promise<{ highScores: HighScoreEntry[]; rank: number | null; source: 'global' | 'local' }> {
  const db = getFirebaseDb()

  if (db) {
    try {
      const ref = doc(db, LEADERBOARD_COLLECTION, docId)
      const updated = await runTransaction(db, async transaction => {
        const snap = await transaction.get(ref)
        const current = snap.exists()
          ? (snap.data()?.scores as HighScoreEntry[] | undefined) ?? []
          : []

        const nextScores = sortAndTrimTop10([...current, entry])
        transaction.set(ref, {
          scope,
          label,
          scores: nextScores,
          updatedAt: new Date().toISOString(),
        })
        return nextScores
      })

      await setLocalBoardScores(docId, updated)
      const idx = updated.findIndex(item => item.id === entry.id)
      return {
        highScores: updated,
        rank: idx !== -1 ? idx + 1 : null,
        source: 'global',
      }
    } catch (error) {
      console.error(`Error saving to Firebase board ${docId}, saving locally:`, error)
    }
  }

  const existing = await getLocalBoardScores(docId)
  const updated = sortAndTrimTop10([...existing, entry])
  await setLocalBoardScores(docId, updated)
  const idx = updated.findIndex(item => item.id === entry.id)
  return {
    highScores: updated,
    rank: idx !== -1 ? idx + 1 : null,
    source: 'local',
  }
}

/**
 * Atomically submits a new highscore with 3-letter initials across Global + all
 * applicable regional boards (Country, US Timezone, State).
 * Each Firestore board strictly keeps at most 10 records, pushing out the lowest time.
 */
export async function saveHighScore(
  initials: string,
  duration: number,
  regionInput?: GeoRegion | null
): Promise<{
  entry: HighScoreEntry
  highScores: HighScoreEntry[]
  rank: number
  source: 'global' | 'local'
  placements: BoardPlacement[]
}> {
  const region = regionInput ?? (await detectUserRegion())
  const normalizedInitials = sanitizeInitials(initials)

  const entry: HighScoreEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    initials: normalizedInitials,
    duration,
    timestamp: new Date().toISOString(),
    countryCode: region.countryCode,
    stateCode: region.stateCode,
    usTimezoneLabel: region.usTimezoneLabel,
  }

  const scopes: LeaderboardScope[] = ['global', 'country', 'us_timezone', 'state']
  const targets = scopes
    .map(scope => ({ scope, ...getBoardDescriptor(scope, region) }))
    .filter(item => item.available)

  const results = await Promise.all(
    targets.map(async target => {
      const res = await saveEntryToBoard(target.docId, target.scope, target.label, entry)
      return { target, ...res }
    })
  )

  const placements: BoardPlacement[] = results
    .filter(r => r.rank !== null)
    .map(r => ({
      scope: r.target.scope,
      docId: r.target.docId,
      label: r.target.label,
      rank: r.rank as number,
    }))

  const globalResult = results.find(r => r.target.scope === 'global')
  const primaryPlacement = placements[0]

  return {
    entry,
    highScores: globalResult?.highScores ?? [],
    rank: primaryPlacement?.rank ?? MAX_HIGHSCORES,
    source: globalResult?.source ?? 'local',
    placements,
  }
}