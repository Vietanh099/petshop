/**
 * Dashboard Data Hook
 * Custom hook for fetching and managing dashboard data
 */

import { useState, useEffect, useCallback } from 'react'
import { getDateRange } from '@/lib/dashboard/chartUtils'

export interface DashboardStats {
  revenue: {
    current: number
    change: string
    trend: 'up' | 'down'
  }
  orders: {
    current: number
    change: string
    trend: 'up' | 'down'
  }
  products: {
    total: number
  }
  customers: {
    total: number
  }
}

export interface OrderStats {
  dateRange: {
    startDate: string
    endDate: string
  }
  summary: {
    totalOrders: number
    totalRevenue: number
    averageOrderValue: number
    totalItems: number
  }
  ordersByStatus: Array<{
    status: string
    count: number
    revenue: number
  }>
  ordersByPaymentMethod: Array<{
    method: string
    count: number
    revenue: number
  }>
  topCustomers: Array<{
    customerId: string
    customerName: string
    customerEmail: string
    orderCount: number
    totalSpent: number
  }>
  dailyRevenue: Array<{
    date: string
    revenue: number
    orderCount: number
  }>
}

export interface RecentOrder {
  id: string
  orderNumber: string
  customer: string
  total: number
  status: string
  date: string
}

export interface LowStockProduct {
  id: string
  name: string
  stock: number
  category: string
}

export interface DashboardData {
  stats: DashboardStats | null
  orderStats: OrderStats | null
  recentOrders: RecentOrder[]
  lowStockProducts: LowStockProduct[]
}

export interface UseDashboardDataOptions {
  autoRefresh?: boolean
  refreshInterval?: number // in milliseconds
}

export const useDashboardData = (
  dateRangePreset: string = '30days',
  customStartDate?: Date,
  customEndDate?: Date,
  options: UseDashboardDataOptions = {}
) => {
  const { autoRefresh = false, refreshInterval = 60000 } = options

  const [data, setData] = useState<DashboardData>({
    stats: null,
    orderStats: null,
    recentOrders: [],
    lowStockProducts: [],
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  const fetchDashboardData = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const { startDate, endDate } = getDateRange(dateRangePreset, customStartDate, customEndDate)

      // Fetch all data in parallel
      const [statsRes, orderStatsRes, ordersRes, lowStockRes] = await Promise.all([
        fetch('/api/dashboard/stats', { credentials: 'include' }),
        fetch(
          `/api/orders/stats?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`,
          { credentials: 'include' }
        ),
        fetch('/api/dashboard/recent-orders?limit=5', { credentials: 'include' }),
        // No threshold param - API will use value from settings
        fetch('/api/dashboard/low-stock?limit=5', { credentials: 'include' }),
      ])

      const newData: DashboardData = {
        stats: null,
        orderStats: null,
        recentOrders: [],
        lowStockProducts: [],
      }

      if (statsRes.ok) {
        const statsData = await statsRes.json()
        newData.stats = statsData.data
      }

      if (orderStatsRes.ok) {
        const orderStatsData = await orderStatsRes.json()
        newData.orderStats = orderStatsData.data
      }

      if (ordersRes.ok) {
        const ordersData = await ordersRes.json()
        newData.recentOrders = ordersData.data?.orders || []
      }

      if (lowStockRes.ok) {
        const lowStockData = await lowStockRes.json()
        newData.lowStockProducts = lowStockData.data?.products || []
      }

      setData(newData)
      setLastUpdated(new Date())
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err)
      setError('Không thể tải dữ liệu dashboard')
    } finally {
      setLoading(false)
    }
  }, [dateRangePreset, customStartDate, customEndDate])

  // Initial fetch
  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  // Auto refresh
  useEffect(() => {
    if (!autoRefresh) return

    const interval = setInterval(() => {
      fetchDashboardData()
    }, refreshInterval)

    return () => clearInterval(interval)
  }, [autoRefresh, refreshInterval, fetchDashboardData])

  const refresh = useCallback(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  return {
    data,
    loading,
    error,
    lastUpdated,
    refresh,
  }
}
