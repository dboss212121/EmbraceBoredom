import React, { useEffect, useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native'
import { useNavigation, useRoute } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { RouteProp } from '@react-navigation/native'
import type { RootStackParamList } from '../../App'
import InitialsPicker from '../../components/InitialsPicker'
import { getHighScoreRank, saveHighScore } from '../../utils/storage'
import { formatArcadeTime } from '../../utils/formattime'
import { getSessionVerdict } from '../../utils/philosophy'
import { COLORS } from '../../styles/colors'
import { MONO_FONT, TYPOGRAPHY } from '../../styles/typography'
import { LAYOUT } from '../../styles/layout'

export default function SessionEndScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
  const route = useRoute<RouteProp<RootStackParamList, 'SessionEnd'>>()
  const { duration } = route.params
  const numericDuration = Number(duration) || 0

  const [qualifyingRank, setQualifyingRank] = useState<number | null>(null)
  const [checkingScore, setCheckingScore] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [skipped, setSkipped] = useState(false)
  const [submitted, setSubmitted] = useState<{
    id: string
    initials: string
    rank: number
  } | null>(null)

  useEffect(() => {
    let active = true
    async function checkHighScore() {
      const rank = await getHighScoreRank(numericDuration)
      if (active) {
        setQualifyingRank(rank)
        setCheckingScore(false)
      }
    }
    checkHighScore()
    return () => {
      active = false
    }
  }, [numericDuration])

  const handleSubmitInitials = async (initials: string) => {
    setSubmitting(true)
    const result = await saveHighScore(initials, numericDuration)
    setSubmitted({
      id: result.entry.id,
      initials: result.entry.initials,
      rank: result.rank,
    })
    setSubmitting(false)
  }

  const goHome = () => navigation.replace('MainMenu')
  const goAgain = () => navigation.replace('Begin')
  const goShare = () => navigation.navigate('Share')
  const goHighscores = () =>
    navigation.navigate('Highscores', submitted ? { highlightId: submitted.id } : undefined)

  const showInitialsEntry = !checkingScore && qualifyingRank !== null && !submitted && !skipped
  const verdict = getSessionVerdict(numericDuration)

  if (showInitialsEntry) {
    return (
      <KeyboardAvoidingView
        style={LAYOUT.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={LAYOUT.screen}
          contentContainerStyle={LAYOUT.centeredContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[LAYOUT.column, styles.centerCol]}>
            <View style={styles.recordBadge}>
              <Text style={styles.recordBadgeText}>
                {qualifyingRank === 1
                  ? 'NEW #1 RECORD'
                  : `TOP 10 · RANK #${qualifyingRank}`}
              </Text>
            </View>

            <Text style={styles.duration}>{formatArcadeTime(numericDuration)}</Text>
            <Text style={styles.verdict}>{verdict}</Text>

            <InitialsPicker
              onSubmit={handleSubmitInitials}
              onSkip={() => setSkipped(true)}
              submitting={submitting}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    )
  }

  return (
    <ScrollView
      style={LAYOUT.screen}
      contentContainerStyle={LAYOUT.centeredContent}
    >
      <View style={[LAYOUT.column, styles.centerCol]}>
        <Text style={TYPOGRAPHY.eyebrow}>SESSION COMPLETE</Text>
        <Text style={styles.duration}>{formatArcadeTime(numericDuration)}</Text>
        <Text style={styles.verdict}>{verdict}</Text>

        {submitted && (
          <View style={styles.savedBanner}>
            <Text style={styles.savedBannerText}>
              ETCHED ON THE WALL · {submitted.initials} · #{submitted.rank}
            </Text>
          </View>
        )}

        <View style={styles.actions}>
          <TouchableOpacity
            style={LAYOUT.primaryButton}
            onPress={goAgain}
            activeOpacity={0.85}
          >
            <Text style={LAYOUT.primaryButtonText}>PUSH FURTHER  →</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={LAYOUT.secondaryButton}
            onPress={goHighscores}
            activeOpacity={0.75}
          >
            <Text style={LAYOUT.secondaryButtonText}>
              {submitted ? 'VIEW WALL OF STILLNESS' : 'WALL OF STILLNESS'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={LAYOUT.secondaryButton}
            onPress={goShare}
            activeOpacity={0.75}
          >
            <Text style={LAYOUT.secondaryButtonText}>INVITE A FRIEND TO UNPLUG</Text>
          </TouchableOpacity>

          <TouchableOpacity style={LAYOUT.ghostButton} onPress={goHome}>
            <Text style={LAYOUT.ghostButtonText}>← BACK TO MENU</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  centerCol: {
    alignItems: 'center',
  },
  recordBadge: {
    backgroundColor: COLORS.invertedBg,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
    marginBottom: 18,
  },
  recordBadgeText: {
    color: COLORS.invertedText,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2.5,
  },
  duration: {
    color: COLORS.textPrimary,
    fontFamily: MONO_FONT,
    fontSize: 56,
    fontWeight: '700',
    letterSpacing: 4,
    marginTop: 8,
    marginBottom: 10,
  },
  verdict: {
    color: COLORS.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 28,
    maxWidth: 320,
  },
  savedBanner: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderBright,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 18,
    marginBottom: 24,
  },
  savedBannerText: {
    color: COLORS.textPrimary,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2.5,
  },
  actions: {
    width: '100%',
    gap: 10,
  },
})
