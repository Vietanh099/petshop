/**
 * Dashboard Filters Hook
 * Custom hook for managing dashboard filters state
 */

import { useState, useCallback } from 'react'

export interface DashboardFilters {
  dateRangePreset: string
  customStartDate?: Date
  customEndDate?: Date
  statusFilter: string[]
  paymentMethodFilter: string[]
  categoryFilter: string[]
}

const defaultFilters: DashboardFilters = {
  dateRangePreset: '30days',
  statusFilter: [],
  paymentMethodFilter: [],
  categoryFilter: [],
}

export const useDashboardFilters = (initialFilters: Partial<DashboardFilters> = {}) => {
  const [filters, setFilters] = useState<DashboardFilters>({
    ...defaultFilters,
    ...initialFilters,
  })

  const updateDateRange = useCallback((preset: string, startDate?: Date, endDate?: Date) => {
    setFilters(prev => ({
      ...prev,
      dateRangePreset: preset,
      customStartDate: startDate,
      customEndDate: endDate,
    }))
  }, [])

  const updateStatusFilter = useCallback((statuses: string[]) => {
    setFilters(prev => ({
      ...prev,
      statusFilter: statuses,
    }))
  }, [])

  const updatePaymentMethodFilter = useCallback((methods: string[]) => {
    setFilters(prev => ({
      ...prev,
      paymentMethodFilter: methods,
    }))
  }, [])

  const updateCategoryFilter = useCallback((categories: string[]) => {
    setFilters(prev => ({
      ...prev,
      categoryFilter: categories,
    }))
  }, [])

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters)
  }, [])

  const hasActiveFilters = useCallback(() => {
    return (
      filters.statusFilter.length > 0 ||
      filters.paymentMethodFilter.length > 0 ||
      filters.categoryFilter.length > 0 ||
      filters.dateRangePreset === 'custom'
    )
  }, [filters])

  return {
    filters,
    updateDateRange,
    updateStatusFilter,
    updatePaymentMethodFilter,
    updateCategoryFilter,
    resetFilters,
    hasActiveFilters,
  }
}
