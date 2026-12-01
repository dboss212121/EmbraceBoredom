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
import { BoardPlacement, getQualifyingBoards, saveHighScore } from '../../utils/storage'
import type { GeoRegion } from '../../utils/location'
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

  const [region, setRegion] = useState<GeoRegion | null>(null)
  const [qualifyingBoards, setQualifyingBoards] = useState<BoardPlacement[]>([])
  const [checkingScore, setCheckingScore] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [skipped, setSkipped] = useState(false)
  const [submitted, setSubmitted] = useState<{
    id: string
    initials: string
    placements: BoardPlacement[]
  } | null>(null)

  useEffect(() => {
    let active = true
    async function checkHighScores() {
      const { region: detectedRegion, qualifying } = await getQualifyingBoards(numericDuration)
      if (active) {
        setRegion(detectedRegion)
        setQualifyingBoards(qualifying)
        setCheckingScore(false)
      }
    }
    checkHighScores()
    return () => {
      active = false
    }
  }, [numericDuration])

  const handleSubmitInitials = async (initials: string) => {
    setSubmitting(true)
    const result = await saveHighScore(initials, numericDuration, region)
    setSubmitted({
      id: result.entry.id,
      initials: result.entry.initials,
      placements: result.placements,
    })
    setSubmitting(false)
  }

  const goHome = () => navigation.replace('MainMenu')
  const goAgain = () => navigation.replace('Begin')
  const goShare = () => navigation.navigate('Share')
  const goHighscores = () => {
    const firstScope = submitted?.placements[0]?.scope ?? 'global'
    navigation.navigate(
      'Highscores',
      submitted ? { highlightId: submitted.id, initialScope: firstScope } : undefined
    )
  }

  const showInitialsEntry =
    !checkingScore && qualifyingBoards.length > 0 && !submitted && !skipped
  const verdict = getSessionVerdict(numericDuration)
  const topQualification = qualifyingBoards[0]

  if (showInitialsEntry && topQualification) {
    const scopeTitle =
      topQualification.scope === 'global'
        ? 'GLOBAL'
        : topQualification.label.toUpperCase()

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
                {topQualification.rank === 1
                  ? `NEW #1 · ${scopeTitle}`
                  : `TOP 10 · ${scopeTitle} #${topQualification.rank}`}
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

        {submitted && submitted.placements.length > 0 && (
          <View style={styles.savedBanner}>
            <Text style={styles.savedBannerTitle}>
              ETCHED ON THE WALL · {submitted.initials}
            </Text>
            <Text style={styles.savedBannerSub}>
              {submitted.placements
                .map(p => `${p.scope === 'global' ? 'GLOBAL' : p.label.toUpperCase()} #${p.rank}`)
                .join('  ·  ')}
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
    letterSpacing: 2,
    textAlign: 'center',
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
    width: '100%',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderBright,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 24,
    alignItems: 'center',
    gap: 4,
  },
  savedBannerTitle: {
    color: COLORS.textPrimary,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2.5,
  },
  savedBannerSub: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 10,
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    gap: 10,
  },
})
