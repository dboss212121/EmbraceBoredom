import React, { useCallback, useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native'
import { useFocusEffect, useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { RootStackParamList } from '../../App'
import { getHighScores, getSessions } from '../../utils/storage'
import { formatArcadeTime } from '../../utils/formattime'
import { COLORS } from '../../styles/colors'
import { MONO_FONT, TYPOGRAPHY } from '../../styles/typography'
import { LAYOUT } from '../../styles/layout'

export default function MainMenuScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
  const [bestTime, setBestTime] = useState<number>(0)
  const [sessionCount, setSessionCount] = useState<number>(0)
  const [topInitials, setTopInitials] = useState<string | null>(null)

  useFocusEffect(
    useCallback(() => {
      let active = true
      async function loadOverview() {
        const [sessions, highScores] = await Promise.all([
          getSessions(),
          getHighScores(),
        ])
        if (!active) return

        setSessionCount(sessions.length)
        const maxSession = sessions.reduce((max, s) => Math.max(max, s.duration), 0)
        const topScore = highScores[0]

        if (topScore && topScore.duration >= maxSession) {
          setBestTime(topScore.duration)
          setTopInitials(topScore.initials)
        } else {
          setBestTime(maxSession)
          setTopInitials(null)
        }
      }
      loadOverview()
      return () => {
        active = false
      }
    }, [])
  )

  return (
    <ScrollView
      style={LAYOUT.screen}
      contentContainerStyle={LAYOUT.centeredContent}
    >
      <View style={LAYOUT.column}>
        <View style={styles.header}>
          <Text style={TYPOGRAPHY.eyebrow}>UNPLUG · FREE YOUR MIND</Text>
          <Text style={styles.title}>EMBRACE{'\n'}BOREDOM</Text>
          <Text style={styles.tagline}>
            Built to set you free from click cycles, notifications, and cheap dopamine.
          </Text>
        </View>

        <View style={styles.statsStrip}>
          <View style={styles.statCell}>
            <Text style={styles.statLabel}>WORLD RECORD</Text>
            <Text style={styles.statValue}>
              {bestTime > 0 ? formatArcadeTime(bestTime) : '--:--'}
              {topInitials ? `  ${topInitials}` : ''}
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCell}>
            <Text style={styles.statLabel}>YOUR SESSIONS</Text>
            <Text style={styles.statValue}>{sessionCount}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.primaryCta}
          onPress={() => navigation.navigate('Begin')}
          activeOpacity={0.85}
        >
          <Text style={LAYOUT.primaryButtonText}>BEGIN STILLNESS  →</Text>
        </TouchableOpacity>

        <View style={styles.menuList}>
          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => navigation.navigate('Why')}
            activeOpacity={0.75}
          >
            <View>
              <Text style={styles.menuLabel}>WHY BOREDOM?</Text>
              <Text style={styles.menuSub}>Unplugging from the machine</Text>
            </View>
            <Text style={styles.menuIndex}>01</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => navigation.navigate('Highscores')}
            activeOpacity={0.75}
          >
            <View>
              <Text style={styles.menuLabel}>WALL OF STILLNESS</Text>
              <Text style={styles.menuSub}>Global Top 10 free minds</Text>
            </View>
            <Text style={styles.menuIndex}>02</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => navigation.navigate('Progress')}
            activeOpacity={0.75}
          >
            <View>
              <Text style={styles.menuLabel}>YOUR PROGRESS</Text>
              <Text style={styles.menuSub}>Your journey to freedom</Text>
            </View>
            <Text style={styles.menuIndex}>03</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footerNote}>
          EVERY QUIET MINUTE BREAKS ANOTHER LINK IN THE CHAIN.
        </Text>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 28,
  },
  title: {
    color: COLORS.textPrimary,
    fontFamily: MONO_FONT,
    fontSize: 36,
    fontWeight: '700',
    letterSpacing: 4,
    lineHeight: 44,
    marginTop: 10,
    marginBottom: 12,
  },
  tagline: {
    color: COLORS.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  statsStrip: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginBottom: 20,
    alignItems: 'center',
  },
  statCell: {
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: COLORS.border,
    marginHorizontal: 16,
  },
  statLabel: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: 4,
  },
  statValue: {
    color: COLORS.textPrimary,
    fontFamily: MONO_FONT,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
  },
  primaryCta: {
    ...LAYOUT.primaryButton,
    paddingVertical: 18,
    marginBottom: 14,
  },
  menuList: {
    gap: 10,
  },
  menuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  menuLabel: {
    color: COLORS.textPrimary,
    fontFamily: MONO_FONT,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 3,
  },
  menuSub: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  menuIndex: {
    color: COLORS.textFaint,
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
  },
  footerNote: {
    color: COLORS.textFaint,
    fontFamily: MONO_FONT,
    fontSize: 10,
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 28,
  },
})
