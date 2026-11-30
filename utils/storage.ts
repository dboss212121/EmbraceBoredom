import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Session {
  id: number;
  duration: number;
  timestamp: string; // ISO String
}

export interface DailyStat {
  date: string;       // e.g., "2026-06-09"
  lastSession: Session | null;
  bestSession: Session | null;
}

/**
 * Retrieves all raw sessions from storage
 */
export async function getSessions(): Promise<Session[]> {
  try {
    const existing = await AsyncStorage.getItem('sessions');
    return existing ? JSON.parse(existing) : [];
  } catch (error) {
    console.error('Error reading sessions:', error);
    return [];
  }
}

/**
 * Saves a new session
 */
export async function saveSession(seconds: number): Promise<void> {
  try {
    const existing = await AsyncStorage.getItem('sessions');
    const sessions: Session[] = existing ? JSON.parse(existing) : [];

    sessions.push({
      id: Date.now(),
      duration: seconds,
      timestamp: new Date().toISOString(),
    });

    await AsyncStorage.setItem('sessions', JSON.stringify(sessions));
  } catch (error) {
    console.error('Error saving session:', error);
  }
}

/**
 * Groups all sessions by date and calculates the 
 * Last Session and Best Session for each day.
 */
export async function getDailyStats(): Promise<DailyStat[]> {
  const sessions = await getSessions();
  const statsMap: { [dateStr: string]: Session[] } = {};

  sessions.forEach(session => {
    // FIX: Convert the UTC timestamp string back into a local Date object
    const d = new Date(session.timestamp);
    
    // Extract local year, month, and day instead of parsing the raw UTC string
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const localDateStr = `${year}-${month}-${day}`;
    
    if (!statsMap[localDateStr]) {
      statsMap[localDateStr] = [];
    }
    statsMap[localDateStr].push(session);
  });

  const dailyStats: DailyStat[] = Object.keys(statsMap).map(dateStr => {
    const daySessions = statsMap[dateStr];

    const lastSession = daySessions.reduce((latest, current) => 
      current.id > latest.id ? current : latest
    , daySessions[0]);

    const bestSession = daySessions.reduce((longest, current) => 
      current.duration > longest.duration ? current : longest
    , daySessions[0]);

    return {
      date: dateStr,
      lastSession,
      bestSession
    };
  });

  return dailyStats.sort((a, b) => b.date.localeCompare(a.date));
}

export interface HighScoreEntry {
  id: string;
  initials: string; // 3 uppercase letters (A-Z)
  duration: number; // seconds
  timestamp: string; // ISO string
}

export const MAX_HIGHSCORES = 10;
const HIGHSCORES_KEY = 'highscores';

/**
 * Normalizes user initials to exactly 3 uppercase A-Z characters.
 */
export function sanitizeInitials(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
  return cleaned.padEnd(3, 'A');
}

/**
 * Retrieves the sorted Top 10 highscores from storage.
 */
export async function getHighScores(): Promise<HighScoreEntry[]> {
  try {
    const existing = await AsyncStorage.getItem(HIGHSCORES_KEY);
    const parsed: HighScoreEntry[] = existing ? JSON.parse(existing) : [];
    return parsed
      .sort((a, b) => {
        if (b.duration !== a.duration) return b.duration - a.duration;
        return a.timestamp.localeCompare(b.timestamp);
      })
      .slice(0, MAX_HIGHSCORES);
  } catch (error) {
    console.error('Error reading highscores:', error);
    return [];
  }
}

/**
 * Returns the 1-based rank (1..MAX_HIGHSCORES) a duration would achieve,
 * or null if it does not qualify for the highscore board.
 */
export async function getHighScoreRank(duration: number): Promise<number | null> {
  if (duration <= 0) return null;

  const scores = await getHighScores();

  // Find the first existing score strictly lower than this duration
  const insertIndex = scores.findIndex(entry => duration > entry.duration);

  if (insertIndex !== -1) {
    return insertIndex + 1;
  }

  // Otherwise, if the board isn't full yet, append at the end
  if (scores.length < MAX_HIGHSCORES) {
    return scores.length + 1;
  }

  return null;
}

/**
 * Returns true if the given duration qualifies for the Top 10 highscore board.
 */
export async function isNewHighScore(duration: number): Promise<boolean> {
  const rank = await getHighScoreRank(duration);
  return rank !== null;
}

/**
 * Saves a new highscore entry with 3-letter initials and returns
 * the saved entry, its rank, and the updated sorted Top 10 list.
 */
export async function saveHighScore(
  initials: string,
  duration: number
): Promise<{ entry: HighScoreEntry; highScores: HighScoreEntry[]; rank: number }> {
  const normalizedInitials = sanitizeInitials(initials);
  const entry: HighScoreEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    initials: normalizedInitials,
    duration,
    timestamp: new Date().toISOString(),
  };

  try {
    const existing = await getHighScores();
    const updated = [...existing, entry]
      .sort((a, b) => {
        if (b.duration !== a.duration) return b.duration - a.duration;
        return a.timestamp.localeCompare(b.timestamp);
      })
      .slice(0, MAX_HIGHSCORES);

    await AsyncStorage.setItem(HIGHSCORES_KEY, JSON.stringify(updated));

    const rank = updated.findIndex(item => item.id === entry.id) + 1;
    return { entry, highScores: updated, rank: rank > 0 ? rank : MAX_HIGHSCORES };
  } catch (error) {
    console.error('Error saving highscore:', error);
    return { entry, highScores: [entry], rank: 1 };
  }
}