/**
 * Chart Utilities
 * Helper functions for chart data manipulation and formatting
 */

import { format, subDays, startOfMonth, endOfMonth, startOfDay, endOfDay } from 'date-fns'
import { vi } from 'date-fns/locale'

/**
 * Get date range based on preset
 */
export const getDateRange = (preset: string, customStart?: Date, customEnd?: Date) => {
  const now = new Date()

  switch (preset) {
    case 'today':
      return {
        startDate: startOfDay(now),
        endDate: endOfDay(now),
      }
    case '7days':
      return {
        startDate: startOfDay(subDays(now, 7)),
        endDate: endOfDay(now),
      }
    case '30days':
      return {
        startDate: startOfDay(subDays(now, 30)),
        endDate: endOfDay(now),
      }
    case 'thisMonth':
      return {
        startDate: startOfMonth(now),
        endDate: endOfMonth(now),
      }
    case 'lastMonth': {
      const lastMonth = subDays(startOfMonth(now), 1)
      return {
        startDate: startOfMonth(lastMonth),
        endDate: endOfMonth(lastMonth),
      }
    }
    case 'custom':
      return {
        startDate: customStart || startOfDay(subDays(now, 30)),
        endDate: customEnd || endOfDay(now),
      }
    default:
      return {
        startDate: startOfDay(subDays(now, 30)),
        endDate: endOfDay(now),
      }
  }
}

/**
 * Format date for display
 */
export const formatDate = (date: string | Date, formatStr: string = 'dd/MM/yyyy'): string => {
  return format(new Date(date), formatStr, { locale: vi })
}

/**
 * Format date for chart axis
 */
export const formatChartDate = (date: string | Date): string => {
  return format(new Date(date), 'dd/MM', { locale: vi })
}

/**
 * Calculate percentage change
 */
export const calculateChange = (current: number, previous: number): { value: number; trend: 'up' | 'down' | 'neutral' } => {
  if (previous === 0) {
    return { value: current > 0 ? 100 : 0, trend: current > 0 ? 'up' : 'neutral' }
  }

  const change = ((current - previous) / previous) * 100

  return {
    value: Math.abs(change),
    trend: change > 0 ? 'up' : change < 0 ? 'down' : 'neutral',
  }
}

/**
 * Fill missing dates in time series data
 */
export const fillMissingDates = (
  data: Array<{ date: string; [key: string]: any }>,
  startDate: Date,
  endDate: Date,
  defaultValue: any = 0
) => {
  const result = []
  const dataMap = new Map(data.map(item => [item.date, item]))

  let currentDate = new Date(startDate)

  while (currentDate <= endDate) {
    const dateStr = format(currentDate, 'yyyy-MM-dd')

    if (dataMap.has(dateStr)) {
      result.push(dataMap.get(dateStr))
    } else {
      result.push({
        date: dateStr,
        revenue: defaultValue,
        orderCount: defaultValue,
      })
    }

    currentDate = new Date(currentDate.setDate(currentDate.getDate() + 1))
  }

  return result
}

/**
 * Aggregate data by key
 */
export const aggregateByKey = <T extends Record<string, any>>(
  data: T[],
  key: keyof T,
  valueKey: keyof T
): Array<{ name: string; value: number }> => {
  const result = new Map<string, number>()

  data.forEach(item => {
    const name = item[key]
    const value = Number(item[valueKey]) || 0
    result.set(name, (result.get(name) || 0) + value)
  })

  return Array.from(result.entries()).map(([name, value]) => ({
    name,
    value,
  }))
}

/**
 * Calculate moving average
 */
export const calculateMovingAverage = (
  data: Array<{ value: number }>,
  window: number = 7
): number[] => {
  const result: number[] = []

  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - window + 1)
    const end = i + 1
    const slice = data.slice(start, end)
    const average = slice.reduce((sum, item) => sum + item.value, 0) / slice.length
    result.push(average)
  }

  return result
}

/**
 * Sort data by value
 */
export const sortByValue = <T extends { value: number }>(
  data: T[],
  order: 'asc' | 'desc' = 'desc'
): T[] => {
  return [...data].sort((a, b) => {
    return order === 'desc' ? b.value - a.value : a.value - b.value
  })
}

/**
 * Get top N items
 */
export const getTopN = <T>(data: T[], n: number = 10): T[] => {
  return data.slice(0, n)
}

/**
 * Format tooltip value
 */
export const formatTooltipValue = (value: number, type: 'currency' | 'number' | 'percentage' = 'number'): string => {
  switch (type) {
    case 'currency':
      return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
      }).format(value)
    case 'percentage':
      return `${value.toFixed(1)}%`
    default:
      return new Intl.NumberFormat('vi-VN').format(value)
  }
}

/**
 * Generate color palette
 */
export const generateColorPalette = (count: number, baseColor: string = '#3b82f6'): string[] => {
  const colors = [
    '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444',
    '#06b6d4', '#ec4899', '#14b8a6', '#f97316', '#6366f1',
  ]

  return colors.slice(0, Math.min(count, colors.length))
}

/**
 * Calculate trend
 */
export const calculateTrend = (data: Array<{ value: number }>): 'up' | 'down' | 'stable' => {
  if (data.length < 2) return 'stable'

  const firstHalf = data.slice(0, Math.floor(data.length / 2))
  const secondHalf = data.slice(Math.floor(data.length / 2))

  const firstAvg = firstHalf.reduce((sum, item) => sum + item.value, 0) / firstHalf.length
  const secondAvg = secondHalf.reduce((sum, item) => sum + item.value, 0) / secondHalf.length

  const change = ((secondAvg - firstAvg) / firstAvg) * 100

  if (change > 5) return 'up'
  if (change < -5) return 'down'
  return 'stable'
}
