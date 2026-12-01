import React, { useCallback, useState } from 'react'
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
import { formatArcadeTime } from '../../utils/formattime'
import { COLORS } from '../../styles/colors'
import { MONO_FONT, TYPOGRAPHY } from '../../styles/typography'
import { LAYOUT } from '../../styles/layout'

function getRankColor(rank: number): string {
  if (rank === 1) return COLORS.rank1
  if (rank === 2) return COLORS.rank2
  if (rank === 3) return COLORS.rank3
  return COLORS.rankOther
}

export default function HighscoresScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
  const route = useRoute<RouteProp<RootStackParamList, 'Highscores'>>()
  const highlightId = route.params?.highlightId

  const [scores, setScores] = useState<HighScoreEntry[]>([])
  const [loading, setLoading] = useState(true)
  const isGlobal = isGlobalLeaderboardEnabled()

  useFocusEffect(
    useCallback(() => {
      let active = true
      async function loadScores() {
        const data = await getHighScores()
        if (active) {
          setScores(data)
          setLoading(false)
        }
      }
      loadScores()
      return () => {
        active = false
      }
    }, [])
  )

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
              {isGlobal ? 'GLOBAL TOP 10' : 'LOCAL TOP 10'}
            </Text>
            <View style={styles.syncPill}>
              <Text style={styles.syncPillText}>
                {isGlobal ? 'LIVE SYNC' : 'FIREBASE NOT SET'}
              </Text>
            </View>
          </View>
          <Text style={styles.title}>WALL OF STILLNESS</Text>
          <Text style={styles.subtitle}>
            The 10 longest sessions spent free from the click cycle. Beat #10 to claim a spot.
          </Text>
        </View>

        {!loading && scores.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>THE WALL AWAITS ITS FIRST FREE MIND</Text>
            <Text style={styles.emptySubtext}>
              Unplug from the feed, push yourself, and etch your 3-letter initials at #1.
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
    marginBottom: 24,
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
    width: 44,
  },
  colInitials: {
    flex: 1,
  },
  colTime: {
    width: 82,
    textAlign: 'right',
  },
  colDate: {
    width: 64,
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
    gap: 8,
  },
  initialsText: {
    fontFamily: MONO_FONT,
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: 4,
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
    fontSize: 14,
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
