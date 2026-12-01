import React, { useCallback, useEffect, useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native'
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { RouteProp } from '@react-navigation/native'
import type { RootStackParamList } from '../../App'
import {
  getHighScores,
  HighScoreEntry,
  isGlobalLeaderboardEnabled,
} from '../../utils/storage'
import {
  detectUserRegion,
  GeoRegion,
  getBoardDescriptor,
  LeaderboardScope,
  US_TIMEZONES,
} from '../../utils/location'
import { formatArcadeTime } from '../../utils/formattime'
import { COLORS } from '../../styles/colors'
import { MONO_FONT, TYPOGRAPHY } from '../../styles/typography'
import { LAYOUT } from '../../styles/layout'

const SCOPE_TABS: { scope: LeaderboardScope; label: string }[] = [
  { scope: 'global', label: 'GLOBAL' },
  { scope: 'country', label: 'COUNTRY' },
  { scope: 'us_timezone', label: 'US TZ' },
  { scope: 'state', label: 'STATE' },
]

function getRankColor(rank: number): string {
  if (rank === 1) return COLORS.rank1
  if (rank === 2) return COLORS.rank2
  if (rank === 3) return COLORS.rank3
  return COLORS.rankOther
}

function formatEntryRegionTag(entry: HighScoreEntry, scope: LeaderboardScope): string | null {
  if (scope === 'global') {
    if (entry.stateCode && entry.countryCode) return `${entry.stateCode}·${entry.countryCode}`
    if (entry.countryCode) return entry.countryCode
    return null
  }
  if (scope === 'country' || scope === 'us_timezone') {
    return entry.stateCode ?? null
  }
  return null
}

export default function HighscoresScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
  const route = useRoute<RouteProp<RootStackParamList, 'Highscores'>>()
  const highlightId = route.params?.highlightId
  const initialScope = route.params?.initialScope ?? 'global'

  const [scope, setScope] = useState<LeaderboardScope>(initialScope)
  const [region, setRegion] = useState<GeoRegion | null>(null)
  const [selectedUsTz, setSelectedUsTz] = useState<string | null>(null)
  const [scores, setScores] = useState<HighScoreEntry[]>([])
  const [loading, setLoading] = useState(true)

  const isGlobal = isGlobalLeaderboardEnabled()

  useEffect(() => {
    if (route.params?.initialScope) {
      setScope(route.params.initialScope)
    }
  }, [route.params?.initialScope])

  useFocusEffect(
    useCallback(() => {
      let active = true
      async function initRegion() {
        const detected = await detectUserRegion()
        if (!active) return
        setRegion(detected)
        setSelectedUsTz(prev => prev ?? detected.usTimezoneId ?? 'us-eastern')
      }
      initRegion()
      return () => {
        active = false
      }
    }, [])
  )

  useEffect(() => {
    let active = true
    async function loadBoard() {
      setLoading(true)
      const activeTz = scope === 'us_timezone' ? selectedUsTz ?? region?.usTimezoneId ?? 'us-eastern' : null
      const data = await getHighScores(scope, region, activeTz)
      if (active) {
        setScores(data)
        setLoading(false)
      }
    }
    loadBoard()
    return () => {
      active = false
    }
  }, [scope, region, selectedUsTz])

  const activeTzId = scope === 'us_timezone' ? selectedUsTz ?? region?.usTimezoneId ?? 'us-eastern' : null
  const descriptor = getBoardDescriptor(scope, region, activeTzId)

  const formatDate = (iso: string) => {
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return '--'
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <ScrollView
      style={LAYOUT.screen}
      contentContainerStyle={LAYOUT.scrollContent}
    >
      <View style={LAYOUT.column}>
        <View style={styles.header}>
          <View style={styles.eyebrowRow}>
            <Text style={TYPOGRAPHY.eyebrow}>
              {isGlobal ? 'GLOBAL NETWORK' : 'LOCAL BOARD'}
            </Text>
            <View style={styles.syncPill}>
              <Text style={styles.syncPillText}>
                {isGlobal ? 'LIVE SYNC' : 'LOCAL ONLY'}
              </Text>
            </View>
          </View>
          <Text style={styles.title}>WALL OF STILLNESS</Text>
          <Text style={styles.subtitle}>
            Top 10 longest sessions — beat #10 to claim a spot on the board.
          </Text>
        </View>

        <View style={styles.tabBar}>
          {SCOPE_TABS.map(tab => {
            const active = scope === tab.scope
            return (
              <TouchableOpacity
                key={tab.scope}
                style={[styles.tab, active && styles.tabActive]}
                onPress={() => setScope(tab.scope)}
                activeOpacity={0.75}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            )
          })}
        </View>

        {scope === 'us_timezone' && (
          <View style={styles.tzRow}>
            {US_TIMEZONES.map(tz => {
              const active = activeTzId === tz.id
              return (
                <TouchableOpacity
                  key={tz.id}
                  style={[styles.tzPill, active && styles.tzPillActive]}
                  onPress={() => setSelectedUsTz(tz.id)}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.tzPillText, active && styles.tzPillTextActive]}>
                    {tz.shortLabel}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>
        )}

        <View style={styles.regionBanner}>
          <Text style={styles.regionBannerLabel}>BOARD</Text>
          <Text style={styles.regionBannerValue}>{descriptor.label.toUpperCase()}</Text>
        </View>

        {!descriptor.available ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>REGION UNAVAILABLE</Text>
            <Text style={styles.emptySubtext}>
              Could not detect your {scope === 'state' ? 'state' : 'country'} from your IP address right now. Switch tabs to browse Global or US Timezone boards.
            </Text>
          </View>
        ) : !loading && scores.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>NO RECORDS FOR {descriptor.label.toUpperCase()} YET</Text>
            <Text style={styles.emptySubtext}>
              Be the first free mind to claim #1 on this board.
            </Text>
            <TouchableOpacity
              style={LAYOUT.primaryButton}
              onPress={() => navigation.navigate('Begin')}
              activeOpacity={0.85}
            >
              <Text style={LAYOUT.primaryButtonText}>CLAIM #1  →</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.board}>
            <View style={styles.tableHeader}>
              <Text style={[styles.colHeader, styles.colRank]}>RNK</Text>
              <Text style={[styles.colHeader, styles.colInitials]}>INIT</Text>
              <Text style={[styles.colHeader, styles.colTime]}>TIME</Text>
              <Text style={[styles.colHeader, styles.colDate]}>DATE</Text>
            </View>

            {scores.map((entry, idx) => {
              const rank = idx + 1
              const isHighlighted = Boolean(highlightId && entry.id === highlightId)
              const rankColor = getRankColor(rank)
              const regionTag = formatEntryRegionTag(entry, scope)

              return (
                <View
                  key={entry.id}
                  style={[
                    styles.row,
                    rank === 1 && styles.rowTop,
                    isHighlighted && styles.rowHighlighted,
                  ]}
                >
                  <Text style={[styles.rankText, styles.colRank, { color: rankColor }]}>
                    {String(rank).padStart(2, '0')}
                  </Text>

                  <View style={[styles.initialsCell, styles.colInitials]}>
                    <Text
                      style={[
                        styles.initialsText,
                        { color: rank <= 3 ? COLORS.textPrimary : COLORS.textSecondary },
                      ]}
                    >
                      {entry.initials}
                    </Text>
                    {regionTag && <Text style={styles.regionTag}>{regionTag}</Text>}
                    {isHighlighted && <Text style={styles.newBadge}>NEW</Text>}
                  </View>

                  <Text
                    style={[
                      styles.timeText,
                      styles.colTime,
                      rank === 1 && styles.timeTop,
                    ]}
                  >
                    {formatArcadeTime(entry.duration)}
                  </Text>

                  <Text style={[styles.dateText, styles.colDate]}>
                    {formatDate(entry.timestamp)}
                  </Text>
                </View>
              )
            })}
          </View>
        )}

        <View style={styles.footer}>
          {scores.length > 0 && (
            <TouchableOpacity
              style={LAYOUT.primaryButton}
              onPress={() => navigation.navigate('Begin')}
              activeOpacity={0.85}
            >
              <Text style={LAYOUT.primaryButtonText}>PUSH FURTHER  →</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={LAYOUT.ghostButton}
            onPress={() => navigation.navigate('MainMenu')}
          >
            <Text style={LAYOUT.ghostButtonText}>← BACK TO MENU</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 20,
  },
  eyebrowRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  syncPill: {
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  syncPillText: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  title: {
    ...TYPOGRAPHY.screenTitle,
    fontSize: 28,
    marginTop: 8,
    marginBottom: 8,
  },
  subtitle: {
    color: COLORS.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 4,
    marginBottom: 12,
    gap: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 7,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: COLORS.invertedBg,
  },
  tabText: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  tabTextActive: {
    color: COLORS.invertedText,
  },
  tzRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  tzPill: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  tzPillActive: {
    borderColor: COLORS.borderBright,
    backgroundColor: COLORS.surfaceElevated,
  },
  tzPillText: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  tzPillTextActive: {
    color: COLORS.textPrimary,
  },
  regionBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
    marginBottom: 10,
  },
  regionBannerLabel: {
    color: COLORS.textFaint,
    fontFamily: MONO_FONT,
    fontSize: 10,
    letterSpacing: 2,
  },
  regionBannerValue: {
    color: COLORS.textSecondary,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  board: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 10,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  colHeader: {
    color: COLORS.textFaint,
    fontFamily: MONO_FONT,
    fontSize: 10,
    letterSpacing: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginVertical: 2,
  },
  rowTop: {
    backgroundColor: COLORS.surfaceElevated,
  },
  rowHighlighted: {
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderBright,
  },
  colRank: {
    width: 40,
  },
  colInitials: {
    flex: 1,
  },
  colTime: {
    width: 78,
    textAlign: 'right',
  },
  colDate: {
    width: 60,
    textAlign: 'right',
  },
  rankText: {
    fontFamily: MONO_FONT,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
  initialsCell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  initialsText: {
    fontFamily: MONO_FONT,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 3,
  },
  regionTag: {
    color: COLORS.textFaint,
    fontFamily: MONO_FONT,
    fontSize: 9,
    letterSpacing: 1,
  },
  newBadge: {
    color: COLORS.invertedText,
    backgroundColor: COLORS.invertedBg,
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  timeText: {
    color: COLORS.textSecondary,
    fontFamily: MONO_FONT,
    fontSize: 15,
    fontWeight: '600',
  },
  timeTop: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  dateText: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 11,
  },
  emptyCard: {
    ...LAYOUT.card,
    padding: 28,
    alignItems: 'center',
  },
  emptyTitle: {
    color: COLORS.textPrimary,
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 10,
  },
  emptySubtext: {
    color: COLORS.textMuted,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 24,
  },
  footer: {
    marginTop: 20,
    gap: 8,
  },
})
