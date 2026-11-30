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

const MONO_FONT = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
})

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
  const goShare = () => navigation.navigate('Share')
  const goHighscores = () =>
    navigation.navigate('Highscores', submitted ? { highlightId: submitted.id } : undefined)

  const showInitialsEntry = !checkingScore && qualifyingRank !== null && !submitted && !skipped

  if (showInitialsEntry) {
    return (
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.inner}>
            <Text style={styles.newRecordBadge}>
              {qualifyingRank === 1
                ? '★ NEW #1 HIGH SCORE ★'
                : `★ NEW HIGH SCORE · RANK #${qualifyingRank} ★`}
            </Text>
            <Text style={styles.title}>Session Complete</Text>
            <Text style={styles.duration}>
              {formatArcadeTime(numericDuration)} ({numericDuration}s)
            </Text>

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
    <TouchableOpacity style={styles.container} onPress={goHome} activeOpacity={1}>
      <View style={styles.inner}>
        <Text style={styles.title}>Session Complete</Text>
        <Text style={styles.duration}>
          {formatArcadeTime(numericDuration)} ({numericDuration}s)
        </Text>

        {submitted && (
          <View style={styles.savedBanner}>
            <Text style={styles.savedBannerText}>
              RECORDED AS {submitted.initials} · #{submitted.rank}
            </Text>
          </View>
        )}

        <TouchableOpacity style={styles.button} onPress={goHighscores}>
          <Text style={styles.buttonText}>
            {submitted ? 'View Highscores' : 'Highscores'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={goShare}>
          <Text style={styles.buttonText}>Share</Text>
        </TouchableOpacity>

        <Text style={styles.tapHint}>Tap anywhere to return</Text>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#000',
  },
  container: {
    flexGrow: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  inner: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
  },
  newRecordBadge: {
    color: '#FFD700',
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 12,
    textAlign: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 32,
    marginBottom: 10,
    textAlign: 'center',
  },
  duration: {
    color: '#aaa',
    fontFamily: MONO_FONT,
    fontSize: 22,
    marginBottom: 28,
  },
  savedBanner: {
    backgroundColor: '#111',
    borderWidth: 1,
    borderColor: '#fff',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 18,
    marginBottom: 24,
  },
  savedBannerText: {
    color: '#fff',
    fontFamily: MONO_FONT,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
  },
  button: {
    backgroundColor: '#222',
    paddingVertical: 18,
    paddingHorizontal: 28,
    borderRadius: 10,
    marginBottom: 14,
    width: '80%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
  },
  tapHint: {
    color: '#666',
    fontSize: 14,
    marginTop: 10,
  },
})
