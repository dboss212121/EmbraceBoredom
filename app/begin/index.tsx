import React, { useEffect, useRef, useState } from 'react'
import { TouchableOpacity, View, Text, StyleSheet, AppState } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { RootStackParamList } from '../../App'
import { getHighScores, saveSession } from '../../utils/storage'
import { formatArcadeTime } from '../../utils/formattime'
import { getBoredomWhisper } from '../../utils/philosophy'
import { COLORS } from '../../styles/colors'
import { MONO_FONT, TYPOGRAPHY } from '../../styles/typography'
import { LAYOUT, MAX_CONTENT_WIDTH } from '../../styles/layout'

export default function BeginBoredomScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
  const [seconds, setSeconds] = useState(0)
  const [started, setStarted] = useState(false)
  const [recordToBeat, setRecordToBeat] = useState<number>(0)

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startTime = useRef<number>(0)
  const lastTick = useRef<number>(0)
  const appState = useRef(AppState.currentState)
  const endedRef = useRef(false)

  useEffect(() => {
    let active = true
    async function loadRecord() {
      const scores = await getHighScores()
      if (active && scores.length > 0) {
        setRecordToBeat(scores[0].duration)
      }
    }
    loadRecord()
    return () => {
      active = false
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  const startTimer = () => {
    if (started) return
    endedRef.current = false
    setStarted(true)

    const now = Date.now()
    startTime.current = now
    lastTick.current = now

    intervalRef.current = setInterval(() => {
      const now = Date.now()
      const totalElapsed = Math.floor((now - startTime.current) / 1000)
      setSeconds(totalElapsed)
      lastTick.current = now
    }, 1000)
  }

  useEffect(() => {
    const sub = AppState.addEventListener('change', nextState => {
      if (!started) return

      const prev = appState.current
      appState.current = nextState

      // If app goes to background -> user left -> end session
      if (prev === 'active' && nextState === 'background') {
        endSession()
      }
    })

    return () => sub.remove()
  }, [started])

  const endSession = async () => {
    if (endedRef.current) return
    endedRef.current = true

    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    const finalSeconds = Math.floor((Date.now() - startTime.current) / 1000)
    await saveSession(finalSeconds)

    navigation.replace('SessionEnd', { duration: finalSeconds.toString() })
  }

  if (!started) {
    return (
      <View style={styles.preContainer}>
        <View style={styles.preColumn}>
          <Text style={TYPOGRAPHY.eyebrow}>DISCONNECT PROTOCOL</Text>
          <Text style={styles.preTitle}>STAY BORED</Text>
          <Text style={styles.preBody}>
            Put your thumb down. Do not switch apps. Do not touch the screen.
            The moment you break, the clock stops.
          </Text>

          <View style={styles.recordBox}>
            <Text style={styles.recordLabel}>
              {recordToBeat > 0 ? 'RECORD TO BEAT' : 'NO RECORD YET'}
            </Text>
            <Text style={styles.recordValue}>
              {recordToBeat > 0 ? formatArcadeTime(recordToBeat) : 'SET THE BAR'}
            </Text>
          </View>

          <TouchableOpacity
            style={LAYOUT.primaryButton}
            onPress={startTimer}
            activeOpacity={0.85}
          >
            <Text style={LAYOUT.primaryButtonText}>COMMENCE BOREDOM</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={LAYOUT.ghostButton}
            onPress={() => navigation.navigate('MainMenu')}
          >
            <Text style={LAYOUT.ghostButtonText}>← BACK TO MENU</Text>
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  const passedRecord = recordToBeat > 0 && seconds > recordToBeat

  return (
    <TouchableOpacity
      style={styles.fullscreen}
      onPress={endSession}
      activeOpacity={1}
    >
      <View style={styles.topStatus}>
        <Text style={styles.statusTag}>
          {passedRecord ? 'NEW RECORD PACE' : 'IN PROGRESS'}
        </Text>
      </View>

      <View style={styles.centerBlock}>
        <Text style={styles.timer}>{formatArcadeTime(seconds)}</Text>
        <Text style={styles.whisper}>{getBoredomWhisper(seconds)}</Text>
      </View>

      <Text style={styles.hint}>TAP ANYWHERE TO SURRENDER</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  preContainer: {
    flex: 1,
    backgroundColor: COLORS.bg,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  preColumn: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
  },
  preTitle: {
    ...TYPOGRAPHY.screenTitle,
    fontSize: 32,
    marginTop: 10,
    marginBottom: 14,
  },
  preBody: {
    color: COLORS.textSecondary,
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 24,
  },
  recordBox: {
    ...LAYOUT.card,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  recordLabel: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 11,
    letterSpacing: 2,
  },
  recordValue: {
    color: COLORS.textPrimary,
    fontFamily: MONO_FONT,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 2,
  },
  fullscreen: {
    flex: 1,
    backgroundColor: COLORS.bg,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 64,
    paddingBottom: 52,
  },
  topStatus: {
    alignItems: 'center',
  },
  statusTag: {
    color: COLORS.textFaint,
    fontFamily: MONO_FONT,
    fontSize: 11,
    letterSpacing: 3,
  },
  centerBlock: {
    alignItems: 'center',
  },
  timer: {
    color: COLORS.textPrimary,
    fontFamily: MONO_FONT,
    fontSize: 64,
    fontWeight: '700',
    letterSpacing: 4,
    marginBottom: 18,
  },
  whisper: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 12,
    letterSpacing: 2.5,
    textAlign: 'center',
  },
  hint: {
    color: COLORS.textFaint,
    fontFamily: MONO_FONT,
    fontSize: 11,
    letterSpacing: 2.5,
  },
})
