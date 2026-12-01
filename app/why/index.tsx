import React from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { RootStackParamList } from '../../App'
import { MANIFESTO_BLOCKS, MANIFESTO_LEAD } from '../../utils/philosophy'
import { COLORS } from '../../styles/colors'
import { MONO_FONT, TYPOGRAPHY } from '../../styles/typography'
import { LAYOUT } from '../../styles/layout'

export default function WhyBoredomScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()

  return (
    <ScrollView
      style={LAYOUT.screen}
      contentContainerStyle={LAYOUT.scrollContent}
    >
      <View style={LAYOUT.column}>
        <View style={styles.header}>
          <Text style={TYPOGRAPHY.eyebrow}>THE LIBERATION MANIFESTO</Text>
          <Text style={styles.title}>WHY BOREDOM?</Text>
          <Text style={styles.lead}>{MANIFESTO_LEAD}</Text>
        </View>

        <View style={styles.blocksContainer}>
          {MANIFESTO_BLOCKS.map(block => (
            <View key={block.number} style={styles.blockCard}>
              <View style={styles.blockHeader}>
                <Text style={styles.blockNumber}>{block.number}</Text>
                <Text style={styles.blockTitle}>{block.title}</Text>
              </View>
              <Text style={styles.blockBody}>{block.body}</Text>
            </View>
          ))}
        </View>

        <View style={styles.challengeBox}>
          <Text style={styles.challengeEyebrow}>STEP OUTSIDE THE LOOP</Text>
          <Text style={styles.challengeText}>
            You are stronger than the algorithm. Push yourself and see how far your freedom goes.
          </Text>
          <TouchableOpacity
            style={LAYOUT.primaryButton}
            onPress={() => navigation.navigate('Begin')}
            activeOpacity={0.85}
          >
            <Text style={LAYOUT.primaryButtonText}>FREE YOUR MIND — BEGIN  →</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={LAYOUT.ghostButton}
          onPress={() => navigation.navigate('MainMenu')}
        >
          <Text style={LAYOUT.ghostButtonText}>← BACK TO MENU</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 28,
  },
  title: {
    ...TYPOGRAPHY.screenTitle,
    fontSize: 30,
    marginTop: 8,
    marginBottom: 14,
  },
  lead: {
    color: COLORS.textSecondary,
    fontSize: 16,
    lineHeight: 25,
    borderLeftWidth: 2,
    borderLeftColor: COLORS.textPrimary,
    paddingLeft: 14,
  },
  blocksContainer: {
    gap: 12,
    marginBottom: 24,
  },
  blockCard: {
    ...LAYOUT.card,
  },
  blockHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  blockNumber: {
    color: COLORS.textFaint,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  blockTitle: {
    color: COLORS.textPrimary,
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.8,
    flex: 1,
  },
  blockBody: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 22,
  },
  challengeBox: {
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: 10,
    padding: 20,
    marginBottom: 16,
  },
  challengeEyebrow: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 10,
    letterSpacing: 3,
    marginBottom: 8,
  },
  challengeText: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 23,
    marginBottom: 18,
  },
})
