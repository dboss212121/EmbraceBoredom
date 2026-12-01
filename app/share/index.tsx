import React, { useCallback, useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Share, Platform, ScrollView } from 'react-native'
import { useFocusEffect, useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { RootStackParamList } from '../../App'
import { getHighScores, getSessions } from '../../utils/storage'
import { formatArcadeTime } from '../../utils/formattime'
import { COLORS } from '../../styles/colors'
import { MONO_FONT, TYPOGRAPHY } from '../../styles/typography'
import { LAYOUT } from '../../styles/layout'

export default function ShareBoredomScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
  const [bestDuration, setBestDuration] = useState(0)
  const [initials, setInitials] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useFocusEffect(
    useCallback(() => {
      let active = true
      async function loadBest() {
        const [scores, sessions] = await Promise.all([getHighScores(), getSessions()])
        if (!active) return

        const maxSession = sessions.reduce((max, s) => Math.max(max, s.duration), 0)
        if (scores[0] && scores[0].duration >= maxSession) {
          setBestDuration(scores[0].duration)
          setInitials(scores[0].initials)
        } else {
          setBestDuration(maxSession)
          setInitials(null)
        }
      }
      loadBest()
      return () => {
        active = false
      }
    }, [])
  )

  const formattedBest = bestDuration > 0 ? formatArcadeTime(bestDuration) : '00:00'
  const shareMessage =
    bestDuration > 0
      ? `I unplugged for ${formattedBest} on Embrace Boredom${initials ? ` (${initials})` : ''}. Break the click cycle and see how long you can free your mind.`
      : `Break free from notifications and flash deals. See how long you can sit still on Embrace Boredom.`

  const handleShare = async () => {
    if (Platform.OS === 'web') {
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          await navigator.clipboard.writeText(shareMessage)
          setCopied(true)
          setTimeout(() => setCopied(false), 2500)
          return
        }
      } catch {
        // Fall through to React Native Share
      }
    }

    try {
      await Share.share({ message: shareMessage })
    } catch {
      // User cancelled share sheet
    }
  }

  return (
    <ScrollView
      style={LAYOUT.screen}
      contentContainerStyle={LAYOUT.centeredContent}
    >
      <View style={LAYOUT.column}>
        <View style={styles.header}>
          <Text style={TYPOGRAPHY.eyebrow}>SHARE THE FREEDOM</Text>
          <Text style={styles.title}>INVITE A FRIEND</Text>
        </View>

        <View style={styles.receiptCard}>
          <Text style={styles.receiptEyebrow}>EMBRACE BOREDOM // UNPLUGGED</Text>
          <View style={LAYOUT.divider} />
          <Text style={styles.receiptTime}>{formattedBest}</Text>
          {initials && <Text style={styles.receiptInitials}>{initials}</Text>}
          <Text style={styles.receiptQuote}>
            &ldquo;Step out of the click cycle. Free your mind from notifications and flash deals — see how long you can stay still.&rdquo;
          </Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={LAYOUT.primaryButton}
            onPress={handleShare}
            activeOpacity={0.85}
          >
            <Text style={LAYOUT.primaryButtonText}>
              {copied ? 'COPIED TO CLIPBOARD' : 'COPY / SHARE INVITE'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={LAYOUT.secondaryButton}
            onPress={() => navigation.navigate('Highscores')}
            activeOpacity={0.75}
          >
            <Text style={LAYOUT.secondaryButtonText}>WALL OF STILLNESS</Text>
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
    fontSize: 28,
    marginTop: 8,
  },
  receiptCard: {
    ...LAYOUT.card,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  receiptEyebrow: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 10,
    letterSpacing: 3,
    marginBottom: 14,
  },
  receiptTime: {
    color: COLORS.textPrimary,
    fontFamily: MONO_FONT,
    fontSize: 48,
    fontWeight: '700',
    letterSpacing: 4,
    marginTop: 20,
    marginBottom: 6,
  },
  receiptInitials: {
    color: COLORS.textSecondary,
    fontFamily: MONO_FONT,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 6,
    marginBottom: 16,
  },
  receiptQuote: {
    color: COLORS.textMuted,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 6,
  },
  actions: {
    gap: 10,
  },
})
