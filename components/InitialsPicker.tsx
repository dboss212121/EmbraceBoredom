import React, { useRef, useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  NativeSyntheticEvent,
  TextInputKeyPressEventData,
} from 'react-native'
import { COLORS } from '../styles/colors'
import { MONO_FONT } from '../styles/typography'
import { LAYOUT } from '../styles/layout'

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

interface InitialsPickerProps {
  onSubmit: (initials: string) => void
  onSkip?: () => void
  submitting?: boolean
}

export default function InitialsPicker({
  onSubmit,
  onSkip,
  submitting = false,
}: InitialsPickerProps) {
  const [letters, setLetters] = useState<[string, string, string]>(['A', 'A', 'A'])
  const [activeIndex, setActiveIndex] = useState<number>(0)
  const inputRefs = useRef<(TextInput | null)[]>([null, null, null])

  const updateLetter = (index: number, char: string) => {
    setLetters(prev => {
      const next: [string, string, string] = [...prev] as [string, string, string]
      next[index] = char
      return next
    })
  }

  const cycleLetter = (index: number, delta: number) => {
    setActiveIndex(index)
    setLetters(prev => {
      const currentPos = ALPHABET.indexOf(prev[index])
      const safePos = currentPos === -1 ? 0 : currentPos
      const nextPos = (safePos + delta + ALPHABET.length) % ALPHABET.length
      const next: [string, string, string] = [...prev] as [string, string, string]
      next[index] = ALPHABET[nextPos]
      return next
    })
  }

  const handleChangeText = (index: number, text: string) => {
    const cleaned = text.toUpperCase().replace(/[^A-Z]/g, '')
    if (!cleaned) return

    const char = cleaned.slice(-1)
    updateLetter(index, char)

    if (index < 2) {
      const nextIndex = index + 1
      setActiveIndex(nextIndex)
      inputRefs.current[nextIndex]?.focus()
    }
  }

  const handleKeyPress = (
    index: number,
    e: NativeSyntheticEvent<TextInputKeyPressEventData>
  ) => {
    const key = e.nativeEvent.key
    if (key === 'Backspace' && index > 0) {
      const prevIndex = index - 1
      setActiveIndex(prevIndex)
      inputRefs.current[prevIndex]?.focus()
    } else if (key === 'ArrowUp') {
      cycleLetter(index, 1)
    } else if (key === 'ArrowDown') {
      cycleLetter(index, -1)
    } else if (key === 'ArrowLeft' && index > 0) {
      const prevIndex = index - 1
      setActiveIndex(prevIndex)
      inputRefs.current[prevIndex]?.focus()
    } else if (key === 'ArrowRight' && index < 2) {
      const nextIndex = index + 1
      setActiveIndex(nextIndex)
      inputRefs.current[nextIndex]?.focus()
    }
  }

  const handleSubmit = () => {
    if (submitting) return
    onSubmit(letters.join(''))
  }

  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>ENTER YOUR INITIALS</Text>

      <View style={styles.slotsRow}>
        {letters.map((letter, index) => {
          const isActive = activeIndex === index
          return (
            <View key={index} style={styles.slotColumn}>
              <TouchableOpacity
                style={styles.arrowButton}
                onPress={() => cycleLetter(index, 1)}
                accessibilityLabel={`Next letter for initial ${index + 1}`}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Text style={styles.arrowText}>▲</Text>
              </TouchableOpacity>

              <TextInput
                ref={el => {
                  inputRefs.current[index] = el
                }}
                value={letter}
                onFocus={() => setActiveIndex(index)}
                onChangeText={text => handleChangeText(index, text)}
                onKeyPress={e => handleKeyPress(index, e)}
                onSubmitEditing={handleSubmit}
                autoCapitalize="characters"
                autoCorrect={false}
                selectTextOnFocus
                maxLength={2}
                returnKeyType={index === 2 ? 'done' : 'next'}
                style={[styles.letterBox, isActive && styles.letterBoxActive]}
                accessibilityLabel={`Initial ${index + 1}`}
              />

              <TouchableOpacity
                style={styles.arrowButton}
                onPress={() => cycleLetter(index, -1)}
                accessibilityLabel={`Previous letter for initial ${index + 1}`}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Text style={styles.arrowText}>▼</Text>
              </TouchableOpacity>
            </View>
          )
        })}
      </View>

      <TouchableOpacity
        style={[LAYOUT.primaryButton, submitting && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={submitting}
        activeOpacity={0.85}
      >
        <Text style={LAYOUT.primaryButtonText}>
          {submitting ? 'SAVING...' : 'SUBMIT SCORE'}
        </Text>
      </TouchableOpacity>

      {onSkip && (
        <TouchableOpacity style={styles.skipButton} onPress={onSkip} disabled={submitting}>
          <Text style={styles.skipText}>SKIP</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    ...LAYOUT.card,
    alignItems: 'center',
    width: '100%',
    paddingVertical: 22,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  prompt: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 11,
    letterSpacing: 3,
    marginBottom: 16,
  },
  slotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 22,
  },
  slotColumn: {
    alignItems: 'center',
  },
  arrowButton: {
    width: 56,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowText: {
    color: COLORS.textMuted,
    fontSize: 15,
  },
  letterBox: {
    width: 60,
    height: 68,
    backgroundColor: COLORS.bg,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
    borderRadius: 10,
    color: COLORS.textPrimary,
    fontFamily: MONO_FONT,
    fontSize: 36,
    fontWeight: '700',
    textAlign: 'center',
    padding: 0,
  },
  letterBoxActive: {
    borderColor: COLORS.borderBright,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  skipButton: {
    marginTop: 14,
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  skipText: {
    color: COLORS.textFaint,
    fontFamily: MONO_FONT,
    fontSize: 11,
    letterSpacing: 2,
  },
})
