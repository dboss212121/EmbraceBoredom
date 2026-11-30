import React, { useCallback, useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native'
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { RouteProp } from '@react-navigation/native'
import type { RootStackParamList } from '../../App'
import { getHighScores, HighScoreEntry } from '../../utils/storage'
import { formatArcadeTime } from '../../utils/formattime'

const MONO_FONT = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
})

const RANK_COLORS: Record<number, string> = {
  1: '#FFD700',
  2: '#C0C0C0',
  3: '#CD7F32',
}

export default function HighscoresScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
  const route = useRoute<RouteProp<RootStackParamList, 'Highscores'>>()
  const highlightId = route.params?.highlightId

  const [scores, setScores] = useState<HighScoreEntry[]>([])
  const [loading, setLoading] = useState(true)

  useFocusEffect(
    useCallback(() => {
      let active = true
      async function loadScores() {
        const data = await getHighScores()
        if (active) {
          setScores(data)
          setLoading(false)
        }
      }
      loadScores()
      return () => {
        active = false
      }
    }, [])
  )

  const formatDate = (iso: string) => {
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return '--'
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>HIGH SCORES</Text>
        <Text style={styles.subtitle}>TOP 10 BOREDOM RECORDS</Text>
      </View>

      {!loading && scores.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>NO RECORDS YET</Text>
          <Text style={styles.emptySubtext}>
            Embrace boredom to etch your initials onto the board.
          </Text>
          <TouchableOpacity
            style={styles.beginButton}
            onPress={() => navigation.navigate('Begin')}
          >
            <Text style={styles.beginButtonText}>Begin Session</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.board}>
          <View style={styles.tableHeader}>
            <Text style={[styles.colHeader, styles.colRank]}>RANK</Text>
            <Text style={[styles.colHeader, styles.colInitials]}>NAME</Text>
            <Text style={[styles.colHeader, styles.colTime]}>TIME</Text>
            <Text style={[styles.colHeader, styles.colDate]}>DATE</Text>
          </View>

          {scores.map((entry, idx) => {
            const rank = idx + 1
            const isHighlighted = Boolean(highlightId && entry.id === highlightId)
            const rankColor = RANK_COLORS[rank] ?? '#666'

            return (
              <View
                key={entry.id}
                style={[styles.row, isHighlighted && styles.rowHighlighted]}
              >
                <Text style={[styles.rankText, styles.colRank, { color: rankColor }]}>
                  #{rank}
                </Text>

                <View style={[styles.initialsCell, styles.colInitials]}>
                  <Text style={[styles.initialsText, rank === 1 && styles.topInitials]}>
                    {entry.initials}
                  </Text>
                  {isHighlighted && <Text style={styles.newBadge}>NEW</Text>}
                </View>

                <Text style={[styles.timeText, styles.colTime]}>
                  {formatArcadeTime(entry.duration)}
                </Text>

                <Text style={[styles.dateText, styles.colDate]}>
                  {formatDate(entry.timestamp)}
                </Text>
              </View>
            )
          })}
        </View>
      )}

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() => navigation.navigate('MainMenu')}
      >
        <Text style={styles.secondaryText}>Back to Menu</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  contentContainer: {
    padding: 24,
    paddingTop: 56,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 28,
  },
  title: {
    color: '#fff',
    fontFamily: MONO_FONT,
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 4,
    marginBottom: 6,
  },
  subtitle: {
    color: '#666',
    fontFamily: MONO_FONT,
    fontSize: 12,
    letterSpacing: 2,
  },
  board: {
    backgroundColor: '#111',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#222',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 10,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  colHeader: {
    color: '#555',
    fontFamily: MONO_FONT,
    fontSize: 11,
    letterSpacing: 1.5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 8,
    marginVertical: 2,
  },
  rowHighlighted: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#fff',
  },
  colRank: {
    width: 48,
  },
  colInitials: {
    flex: 1,
  },
  colTime: {
    width: 82,
    textAlign: 'right',
  },
  colDate: {
    width: 66,
    textAlign: 'right',
  },
  rankText: {
    fontFamily: MONO_FONT,
    fontSize: 16,
    fontWeight: '700',
  },
  initialsCell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  initialsText: {
    color: '#fff',
    fontFamily: MONO_FONT,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 4,
  },
  topInitials: {
    color: '#FFD700',
  },
  newBadge: {
    color: '#000',
    backgroundColor: '#fff',
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  timeText: {
    color: '#eee',
    fontFamily: MONO_FONT,
    fontSize: 16,
    fontWeight: '600',
  },
  dateText: {
    color: '#666',
    fontFamily: MONO_FONT,
    fontSize: 12,
  },
  emptyCard: {
    backgroundColor: '#111',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#222',
    padding: 32,
    alignItems: 'center',
  },
  emptyTitle: {
    color: '#fff',
    fontFamily: MONO_FONT,
    fontSize: 18,
    letterSpacing: 3,
    marginBottom: 10,
  },
  emptySubtext: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  beginButton: {
    backgroundColor: '#222',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 10,
  },
  beginButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  secondaryButton: {
    marginTop: 28,
    alignItems: 'center',
    paddingVertical: 12,
  },
  secondaryText: {
    color: '#666',
    fontSize: 16,
  },
})
