import React, { useState, useEffect, useRef } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { RootStackParamList } from '../../App'
import { INTRO_SLIDES } from '../../utils/philosophy'
import { COLORS } from '../../styles/colors'
import { MONO_FONT, TYPOGRAPHY } from '../../styles/typography'
import { MAX_CONTENT_WIDTH } from '../../styles/layout'

export default function IntroSequenceScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
  const [index, setIndex] = useState(0)
  const [transitioning, setTransitioning] = useState(false)
  const fadeAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    fadeAnim.setValue(0)
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 650,
      useNativeDriver: true,
    }).start()
  }, [index, fadeAnim])

  const handlePress = () => {
    if (transitioning) return
    setTransitioning(true)

    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 350,
      useNativeDriver: true,
    }).start(() => {
      if (index < INTRO_SLIDES.length - 1) {
        setIndex(prev => prev + 1)
        setTransitioning(false)
      } else {
        navigation.replace('MainMenu')
      }
    })
  }

  const handleSkip = () => {
    navigation.replace('MainMenu')
  }

  const slide = INTRO_SLIDES[index]
  const isLast = index === INTRO_SLIDES.length - 1

  return (
    <TouchableOpacity style={styles.container} onPress={handlePress} activeOpacity={1}>
      <View style={styles.topBar}>
        <Text style={TYPOGRAPHY.eyebrow}>{slide.code}</Text>
        <TouchableOpacity
          onPress={handleSkip}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Text style={styles.skipText}>SKIP</Text>
        </TouchableOpacity>
      </View>

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <Text style={styles.headline}>{slide.headline}</Text>
        <View style={styles.rule} />
        <Text style={styles.subtext}>{slide.subtext}</Text>
      </Animated.View>

      <View style={styles.footer}>
        <View style={styles.dotsRow}>
          {INTRO_SLIDES.map((item, i) => (
            <View
              key={item.code}
              style={[styles.dot, i === index && styles.dotActive]}
            />
          ))}
        </View>
        <Text style={styles.tapHint}>
          {isLast ? 'TAP TO ENTER' : 'TAP TO CONTINUE'}
        </Text>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingTop: 56,
    paddingBottom: 48,
  },
  topBar: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skipText: {
    color: COLORS.textFaint,
    fontFamily: MONO_FONT,
    fontSize: 11,
    letterSpacing: 2.5,
  },
  content: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignItems: 'center',
  },
  headline: {
    color: COLORS.textPrimary,
    fontSize: 26,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 36,
    letterSpacing: -0.3,
  },
  rule: {
    width: 36,
    height: 1,
    backgroundColor: COLORS.borderStrong,
    marginVertical: 22,
  },
  subtext: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 21,
  },
  footer: {
    alignItems: 'center',
    gap: 14,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 18,
    height: 2,
    backgroundColor: COLORS.border,
  },
  dotActive: {
    backgroundColor: COLORS.textPrimary,
  },
  tapHint: {
    color: COLORS.textFaint,
    fontFamily: MONO_FONT,
    fontSize: 11,
    letterSpacing: 3,
  },
})
