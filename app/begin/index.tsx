import React, { useCallback, useEffect, useRef, useState } from 'react'
import { TouchableOpacity, View, Text, StyleSheet, AppState, Modal } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { RootStackParamList } from '../../App'
import { getHighScores, saveSession } from '../../utils/storage'
import { formatArcadeTime } from '../../utils/formattime'
import { getBoredomWhisper, pickEndConfirmMessage } from '../../utils/philosophy'
import { getNextTriggeredMilestone } from '../../utils/milestones'
import MilestonePopup from '../../components/MilestonePopup'
import { COLORS } from '../../styles/colors'
import { MONO_FONT, TYPOGRAPHY } from '../../styles/typography'
import { LAYOUT, MAX_CONTENT_WIDTH } from '../../styles/layout'

interface ActivePopup {
  id: number
  label: string
  message: string
}

export default function BeginBoredomScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
  const [seconds, setSeconds] = useState(0)
  const [started, setStarted] = useState(false)
  const [recordToBeat, setRecordToBeat] = useState<number>(0)
  const [activePopup, setActivePopup] = useState<ActivePopup | null>(null)
  const [confirmVisible, setConfirmVisible] = useState(false)
  const [confirmMessage, setConfirmMessage] = useState('')

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startTime = useRef<number>(0)
  const lastTick = useRef<number>(0)
  const appState = useRef(AppState.currentState)
  const endedRef = useRef(false)
  const triggeredMilestonesRef = useRef<Set<number>>(new Set())

  useEffect(() => {
    let active = true
    async function loadRecord() {
      const scores = await getHighScores('global')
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

  // Trigger growing/fading milestone encouragement popups at all checkpoints
  useEffect(() => {
    if (!started || seconds <= 0) return

    const milestone = getNextTriggeredMilestone(seconds, triggeredMilestonesRef.current)
    if (milestone) {
      triggeredMilestonesRef.current.add(milestone.seconds)
      setActivePopup({
        id: milestone.seconds,
        label: milestone.label,
        message: milestone.message,
      })
    }
  }, [seconds, started])

  const handlePopupComplete = useCallback(() => {
    setActivePopup(null)
  }, [])

  const startTimer = () => {
    if (started) return
    endedRef.current = false
    triggeredMilestonesRef.current = new Set()
    setActivePopup(null)
    setConfirmVisible(false)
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

  const handleScreenTap = () => {
    if (confirmVisible) return
    setConfirmMessage(pickEndConfirmMessage())
    setConfirmVisible(true)
  }

  const handleKeepGoing = () => {
    setConfirmVisible(false)
  }

  const endSession = async () => {
    if (endedRef.current) return
    endedRef.current = true
    setConfirmVisible(false)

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
          <Text style={TYPOGRAPHY.eyebrow}>UNPLUG FROM THE LOOP</Text>
          <Text style={styles.preTitle}>FREE YOUR MIND</Text>
          <Text style={styles.preBody}>
            Step away from notifications, flash deals, and click cycles. Let the
            clock run and push yourself — every quiet second breaks another link
            in the chain.
          </Text>

          <View style={styles.recordBox}>
            <Text style={styles.recordLabel}>
              {recordToBeat > 0 ? 'GLOBAL #1 TO BEAT' : 'NO RECORD YET'}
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
            <Text style={LAYOUT.primaryButtonText}>BEGIN STILLNESS</Text>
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
    <View style={styles.flex}>
      <TouchableOpacity
        style={styles.fullscreen}
        onPress={handleScreenTap}
        activeOpacity={1}
      >
        <View style={styles.topStatus}>
          <Text style={styles.statusTag}>
            {passedRecord ? 'NEW RECORD PACE · BREAKING FREE' : 'MIND UNPLUGGED'}
          </Text>
        </View>

        {activePopup && !confirmVisible && (
          <MilestonePopup
            key={activePopup.id}
            label={activePopup.label}
            message={activePopup.message}
            onComplete={handlePopupComplete}
          />
        )}

        <View style={styles.centerBlock}>
          <Text style={styles.timer}>{formatArcadeTime(seconds)}</Text>
          <Text style={styles.whisper}>{getBoredomWhisper(seconds)}</Text>
        </View>

        <Text style={styles.hint}>TAP ANYWHERE TO COMPLETE SESSION</Text>
      </TouchableOpacity>

      <Modal
        visible={confirmVisible}
        transparent
        animationType="fade"
        onRequestClose={handleKeepGoing}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalEyebrow}>STILL RUNNING · {formatArcadeTime(seconds)}</Text>
            <Text style={styles.modalTitle}>END YOUR SESSION?</Text>
            <Text style={styles.modalMessage}>{confirmMessage}</Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={LAYOUT.primaryButton}
                onPress={handleKeepGoing}
                activeOpacity={0.85}
              >
                <Text style={LAYOUT.primaryButtonText}>KEEP GOING</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={LAYOUT.secondaryButton}
                onPress={endSession}
                activeOpacity={0.75}
              >
                <Text style={LAYOUT.secondaryButtonText}>YES, END SESSION</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.86)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
  },
  modalEyebrow: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2.5,
    marginBottom: 10,
  },
  modalTitle: {
    color: COLORS.textPrimary,
    fontFamily: MONO_FONT,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 12,
    textAlign: 'center',
  },
  modalMessage: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 24,
  },
  modalActions: {
    width: '100%',
    gap: 10,
  },
})
