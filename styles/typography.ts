import { Platform, StyleSheet } from 'react-native'
import { COLORS } from './colors'

export const MONO_FONT = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
})

export const TYPOGRAPHY = StyleSheet.create({
  eyebrow: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  screenTitle: {
    color: COLORS.textPrimary,
    fontFamily: MONO_FONT,
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
  sectionLabel: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2.5,
    textTransform: 'uppercase',
  },
  body: {
    color: COLORS.textSecondary,
    fontSize: 15,
    lineHeight: 23,
  },
  monoValue: {
    color: COLORS.textPrimary,
    fontFamily: MONO_FONT,
    fontWeight: '700',
  },
})
