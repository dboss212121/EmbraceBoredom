import React, { useEffect, useRef } from 'react'
import { Animated, Easing, StyleSheet, Text, View } from 'react-native'
import { COLORS } from '../styles/colors'
import { MONO_FONT } from '../styles/typography'

interface MilestonePopupProps {
  label: string
  message: string
  onComplete: () => void
}

/**
 * Floating monochrome encouragement popup that smoothly grows onto the screen
 * and gently fades away without blocking touch interactions.
 */
export default function MilestonePopup({
  label,
  message,
  onComplete,
}: MilestonePopupProps) {
  const opacity = useRef(new Animated.Value(0)).current
  const scale = useRef(new Animated.Value(0.82)).current
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useEffect(() => {
    opacity.setValue(0)
    scale.setValue(0.82)

    const animation = Animated.sequence([
      // Grow in and appear
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      // Gentle slow expansion while readable
      Animated.timing(scale, {
        toValue: 1.04,
        duration: 2800,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      // Grow slightly further and fade away
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 750,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1.1,
          duration: 750,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ])

    animation.start(({ finished }) => {
      if (finished) {
        onCompleteRef.current()
      }
    })

    return () => {
      animation.stop()
    }
  }, [label, message, opacity, scale])

  return (
    <View style={styles.overlay} pointerEvents="none">
      <Animated.View
        style={[
          styles.card,
          {
            opacity,
            transform: [{ scale }],
          },
        ]}
      >
        <Text style={styles.eyebrow}>{label} · BREAKING FREE</Text>
        <Text style={styles.message}>{message}</Text>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: 24,
    right: 24,
    top: '22%',
    alignItems: 'center',
    zIndex: 20,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: 'rgba(12, 12, 12, 0.94)',
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: 12,
    paddingVertical: 18,
    paddingHorizontal: 22,
    alignItems: 'center',
  },
  eyebrow: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 3,
    marginBottom: 8,
  },
  message: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 24,
    textAlign: 'center',
  },
})
