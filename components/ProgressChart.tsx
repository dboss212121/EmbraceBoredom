import React, { useCallback, useState } from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { getDailyStats } from '../utils/storage'
import { COLORS } from '../styles/colors'
import { MONO_FONT } from '../styles/typography'

const DAY_LABELS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

export default function ProgressChart() {
  const [weeklyBest, setWeeklyBest] = useState<{ label: string; value: number }[]>([])

  useFocusEffect(
    useCallback(() => {
      let active = true

      async function loadData() {
        const dailyStats = await getDailyStats()
        const currentDayOfWeek = new Date().getDay()

        const staticWeek = Array.from({ length: 7 }).map((_, i) => {
          const d = new Date()
          d.setDate(d.getDate() - currentDayOfWeek + i)

          const tzOffset = d.getTimezoneOffset() * 60000
          const localISODate = new Date(d.getTime() - tzOffset).toISOString().split('T')[0]

          return {
            dateStr: localISODate,
            label: DAY_LABELS[d.getDay()],
          }
        })

        const chartData = staticWeek.map(day => {
          const match = dailyStats.find(stat => stat.date === day.dateStr)
          return {
            label: day.label,
            value: match?.bestSession?.duration || 0,
          }
        })

        if (active) {
          setWeeklyBest(chartData)
        }
      }

      loadData()
      return () => {
        active = false
      }
    }, [])
  )

  const maxValue = Math.max(...weeklyBest.map(d => d.value), 1)
  const todayIndex = new Date().getDay()

  return (
    <View style={styles.chartContainer}>
      {weeklyBest.map((day, index) => {
        const calculatedHeight = (day.value / maxValue) * 110
        const isToday = index === todayIndex

        return (
          <View key={day.label} style={styles.barGroup}>
            <View style={styles.track}>
              <View
                style={[
                  styles.bar,
                  day.value === 0 && styles.barEmpty,
                  {
                    height: day.value > 0 ? Math.max(calculatedHeight, 8) : 3,
                  },
                ]}
              />
            </View>
            <Text style={[styles.label, isToday && styles.labelToday]}>{day.label}</Text>
            <Text style={styles.value}>{day.value > 0 ? `${day.value}s` : '—'}</Text>
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 18,
    paddingHorizontal: 8,
    borderRadius: 10,
    height: 188,
  },
  barGroup: {
    alignItems: 'center',
    flex: 1,
  },
  track: {
    height: 110,
    justifyContent: 'flex-end',
    alignItems: 'center',
    width: '100%',
  },
  bar: {
    width: 14,
    backgroundColor: COLORS.textPrimary,
    borderRadius: 3,
  },
  barEmpty: {
    backgroundColor: COLORS.border,
  },
  label: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    marginTop: 10,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  labelToday: {
    color: COLORS.textPrimary,
  },
  value: {
    color: COLORS.textFaint,
    fontFamily: MONO_FONT,
    fontSize: 10,
    marginTop: 3,
  },
})