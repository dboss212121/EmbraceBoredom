import AsyncStorage from '@react-native-async-storage/async-storage'

export type LeaderboardScope = 'global' | 'country' | 'us_timezone' | 'state'

export interface GeoRegion {
  countryCode: string | null // e.g. "US"
  countryName: string | null // e.g. "United States"
  stateCode: string | null // e.g. "CA"
  stateName: string | null // e.g. "California"
  usTimezoneId: string | null // e.g. "us-pacific"
  usTimezoneLabel: string | null // e.g. "Pacific (PT)"
}

export interface UsTimezoneOption {
  id: string
  shortLabel: string
  label: string
}

export const US_TIMEZONES: UsTimezoneOption[] = [
  { id: 'us-eastern', shortLabel: 'ET', label: 'US Eastern (ET)' },
  { id: 'us-central', shortLabel: 'CT', label: 'US Central (CT)' },
  { id: 'us-mountain', shortLabel: 'MT', label: 'US Mountain (MT)' },
  { id: 'us-pacific', shortLabel: 'PT', label: 'US Pacific (PT)' },
  { id: 'us-alaska', shortLabel: 'AKT', label: 'US Alaska (AKT)' },
  { id: 'us-hawaii', shortLabel: 'HT', label: 'US Hawaii (HT)' },
]

const GEO_CACHE_KEY = 'embrace_geo_cache_v1'
const GEO_CACHE_TTL_MS = 15 * 60 * 1000 // 15 minutes

let memoryRegion: GeoRegion | null = null

/**
 * Maps an IANA timezone string to one of the 6 US timezone buckets, or null.
 */
export function mapIanaToUsTimezone(iana?: string | null): UsTimezoneOption | null {
  if (!iana) return null
  const tz = iana.trim()

  if (
    tz === 'America/New_York' ||
    tz === 'America/Detroit' ||
    tz.startsWith('America/Indiana/') ||
    tz.startsWith('America/Kentucky/')
  ) {
    return US_TIMEZONES[0] // Eastern
  }

  if (
    tz === 'America/Chicago' ||
    tz === 'America/Menominee' ||
    tz.startsWith('America/North_Dakota/')
  ) {
    return US_TIMEZONES[1] // Central
  }

  if (tz === 'America/Denver' || tz === 'America/Boise' || tz === 'America/Phoenix') {
    return US_TIMEZONES[2] // Mountain
  }

  if (tz === 'America/Los_Angeles') {
    return US_TIMEZONES[3] // Pacific
  }

  if (
    tz === 'America/Anchorage' ||
    tz === 'America/Juneau' ||
    tz === 'America/Sitka' ||
    tz === 'America/Metlakatla' ||
    tz === 'America/Yakutat' ||
    tz === 'America/Nome' ||
    tz === 'America/Adak'
  ) {
    return US_TIMEZONES[4] // Alaska
  }

  if (tz === 'Pacific/Honolulu') {
    return US_TIMEZONES[5] // Hawaii
  }

  return null
}

function getDeviceIanaTimezone(): string | null {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone ?? null
  } catch {
    return null
  }
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 4500): Promise<any | null> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timer = setTimeout(() => controller?.abort(), timeoutMs)

  try {
    const res = await fetch(url, {
      signal: controller?.signal,
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Detects the user's region (country, state, and US timezone) from their IP address.
 * Uses ipwho.is with ipapi.co fallback and caches the result for 15 minutes.
 */
export async function detectUserRegion(forceRefresh = false): Promise<GeoRegion> {
  if (!forceRefresh && memoryRegion) {
    return memoryRegion
  }

  if (!forceRefresh) {
    try {
      const cachedRaw = await AsyncStorage.getItem(GEO_CACHE_KEY)
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw) as { timestamp: number; region: GeoRegion }
        if (Date.now() - cached.timestamp < GEO_CACHE_TTL_MS && cached.region) {
          memoryRegion = cached.region
          return cached.region
        }
      }
    } catch {
      // Ignore cache read failures
    }
  }

  let region: GeoRegion | null = null

  // Primary: ipwho.is (HTTPS, CORS-friendly, no key required)
  const ipWho = await fetchJsonWithTimeout('https://ipwho.is/')
  if (ipWho && ipWho.success !== false && ipWho.country_code) {
    const tzOption =
      mapIanaToUsTimezone(ipWho.timezone?.id) ?? mapIanaToUsTimezone(getDeviceIanaTimezone())

    region = {
      countryCode: String(ipWho.country_code).toUpperCase(),
      countryName: ipWho.country ? String(ipWho.country) : String(ipWho.country_code),
      stateCode: ipWho.region_code ? String(ipWho.region_code).toUpperCase() : null,
      stateName: ipWho.region ? String(ipWho.region) : null,
      usTimezoneId: tzOption?.id ?? null,
      usTimezoneLabel: tzOption?.label ?? null,
    }
  }

  // Fallback: ipapi.co
  if (!region) {
    const ipApi = await fetchJsonWithTimeout('https://ipapi.co/json/')
    if (ipApi && ipApi.country_code) {
      const tzOption =
        mapIanaToUsTimezone(ipApi.timezone) ?? mapIanaToUsTimezone(getDeviceIanaTimezone())

      region = {
        countryCode: String(ipApi.country_code).toUpperCase(),
        countryName: ipApi.country_name ? String(ipApi.country_name) : String(ipApi.country_code),
        stateCode: ipApi.region_code ? String(ipApi.region_code).toUpperCase() : null,
        stateName: ipApi.region ? String(ipApi.region) : null,
        usTimezoneId: tzOption?.id ?? null,
        usTimezoneLabel: tzOption?.label ?? null,
      }
    }
  }

  // Offline / blocked fallback: infer US timezone from device clock if possible
  if (!region) {
    const tzOption = mapIanaToUsTimezone(getDeviceIanaTimezone())
    region = {
      countryCode: tzOption ? 'US' : null,
      countryName: tzOption ? 'United States' : null,
      stateCode: null,
      stateName: null,
      usTimezoneId: tzOption?.id ?? null,
      usTimezoneLabel: tzOption?.label ?? null,
    }
  }

  memoryRegion = region
  try {
    await AsyncStorage.setItem(
      GEO_CACHE_KEY,
      JSON.stringify({ timestamp: Date.now(), region })
    )
  } catch {
    // Ignore cache write failures
  }

  return region
}

/**
 * Builds the canonical Firestore document ID for a given leaderboard scope & region.
 */
export function getBoardDescriptor(
  scope: LeaderboardScope,
  region: GeoRegion | null,
  overrideUsTimezoneId?: string | null
): { docId: string; label: string; available: boolean } {
  if (scope === 'global') {
    return { docId: 'top10', label: 'Worldwide', available: true }
  }

  if (scope === 'us_timezone') {
    const tzId = overrideUsTimezoneId ?? region?.usTimezoneId ?? null
    const tzObj = US_TIMEZONES.find(t => t.id === tzId) ?? null
    if (!tzObj) {
      return { docId: 'tz_us-eastern', label: 'US Timezone', available: false }
    }
    return { docId: `tz_${tzObj.id}`, label: tzObj.label, available: true }
  }

  if (scope === 'country') {
    if (!region?.countryCode) {
      return { docId: 'country_UNKNOWN', label: 'Your Country', available: false }
    }
    return {
      docId: `country_${region.countryCode}`,
      label: region.countryName ?? region.countryCode,
      available: true,
    }
  }

  // scope === 'state'
  if (!region?.countryCode || !region?.stateCode) {
    return { docId: 'state_UNKNOWN', label: 'Your State / Region', available: false }
  }

  const safeState = region.stateCode.replace(/[^A-Z0-9_-]/g, '')
  return {
    docId: `state_${region.countryCode}_${safeState}`,
    label: region.stateName ? `${region.stateName}, ${region.countryCode}` : `${safeState}, ${region.countryCode}`,
    available: true,
  }
}
