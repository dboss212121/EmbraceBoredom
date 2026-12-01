import React, { useCallback, useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native'
import { useFocusEffect, useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { RootStackParamList } from '../../App'
import ProgressChart from '../../components/ProgressChart'
import { getDailyStats, getSessions, DailyStat } from '../../utils/storage'
import { formatArcadeTime } from '../../utils/formattime'
import { COLORS } from '../../styles/colors'
import { MONO_FONT, TYPOGRAPHY } from '../../styles/typography'
import { LAYOUT } from '../../styles/layout'

export default function ProgressScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
  const [dailyHistory, setDailyHistory] = useState<DailyStat[]>([])
  const [totalSessions, setTotalSessions] = useState(0)
  const [allTimeBest, setAllTimeBest] = useState(0)

  useFocusEffect(
    useCallback(() => {
      let active = true
      async function loadStats() {
        const [stats, sessions] = await Promise.all([getDailyStats(), getSessions()])
        if (!active) return
        setDailyHistory(stats)
        setTotalSessions(sessions.length)
        setAllTimeBest(sessions.reduce((max, s) => Math.max(max, s.duration), 0))
      }
      loadStats()
      return () => {
        active = false
      }
    }, [])
  )

  const formatDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-')
    const date = new Date(Number(year), Number(month) - 1, Number(day))
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <ScrollView
      style={LAYOUT.screen}
      contentContainerStyle={LAYOUT.scrollContent}
    >
      <View style={LAYOUT.column}>
        <View style={styles.header}>
          <Text style={TYPOGRAPHY.eyebrow}>JOURNEY TO FREEDOM</Text>
          <Text style={styles.title}>YOUR PROGRESS</Text>
          <Text style={styles.subtitle}>
            Every quiet minute breaks another link in the click cycle.
          </Text>
        </View>

        <View style={styles.summaryStrip}>
          <View style={styles.summaryCell}>
            <Text style={styles.summaryLabel}>ALL-TIME BEST</Text>
            <Text style={styles.summaryValue}>
              {allTimeBest > 0 ? formatArcadeTime(allTimeBest) : '--:--'}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryCell}>
            <Text style={styles.summaryLabel}>TOTAL SESSIONS</Text>
            <Text style={styles.summaryValue}>{totalSessions}</Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>THIS WEEK · BEST PER DAY</Text>
        <ProgressChart />

        <View style={styles.historyContainer}>
          <Text style={styles.sectionLabel}>DAILY RECORDS</Text>

          {dailyHistory.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No sessions logged yet.</Text>
            </View>
          ) : (
            dailyHistory.map(item => (
              <View key={item.date} style={styles.dayCard}>
                <Text style={styles.dateText}>{formatDate(item.date)}</Text>

                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>LAST SESSION</Text>
                  <Text style={styles.statValue}>
                    {formatArcadeTime(item.lastSession?.duration ?? 0)}
                  </Text>
                </View>

                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>BEST SESSION</Text>
                  <View style={styles.bestRight}>
                    <Text style={styles.bestBadge}>BEST</Text>
                    <Text style={[styles.statValue, styles.bestValue]}>
                      {formatArcadeTime(item.bestSession?.duration ?? 0)}
                    </Text>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={styles.footer}>
          <TouchableOpacity
            style={LAYOUT.primaryButton}
            onPress={() => navigation.navigate('Begin')}
            activeOpacity={0.85}
          >
            <Text style={LAYOUT.primaryButtonText}>NEW SESSION  →</Text>
          </TouchableOpacity>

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
  title: {
    ...TYPOGRAPHY.screenTitle,
    fontSize: 30,
    marginTop: 8,
    marginBottom: 8,
  },
  subtitle: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
  summaryStrip: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginBottom: 24,
    alignItems: 'center',
  },
  summaryCell: {
    flex: 1,
  },
  summaryDivider: {
    width: 1,
    height: 28,
    backgroundColor: COLORS.border,
    marginHorizontal: 16,
  },
  summaryLabel: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: 4,
  },
  summaryValue: {
    color: COLORS.textPrimary,
    fontFamily: MONO_FONT,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1,
  },
  sectionLabel: {
    ...TYPOGRAPHY.sectionLabel,
    marginBottom: 12,
  },
  historyContainer: {
    marginTop: 28,
  },
  emptyCard: {
    ...LAYOUT.card,
    alignItems: 'center',
    paddingVertical: 24,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 12,
    letterSpacing: 1,
  },
  dayCard: {
    ...LAYOUT.card,
    marginBottom: 10,
  },
  dateText: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  statLabel: {
    color: COLORS.textFaint,
    fontFamily: MONO_FONT,
    fontSize: 11,
    letterSpacing: 1.5,
  },
  statValue: {
    color: COLORS.textSecondary,
    fontFamily: MONO_FONT,
    fontSize: 14,
    fontWeight: '600',
  },
  bestRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bestBadge: {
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
  bestValue: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  footer: {
    marginTop: 24,
    gap: 8,
  },
})