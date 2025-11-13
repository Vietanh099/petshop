/**
 * Dashboard Layout Hook
 * Custom hook for managing dashboard layout and widget positions
 */

import { useState, useCallback, useEffect } from 'react'

export interface Widget {
  id: string
  type: string
  title: string
  size: 'small' | 'medium' | 'large' | 'full'
  order: number
  visible: boolean
}

export interface LayoutPreset {
  id: string
  name: string
  widgets: Widget[]
}

const defaultWidgets: Widget[] = [
  { id: 'stats-cards', type: 'stats-cards', title: 'Thống kê tổng quan', size: 'full', order: 0, visible: true },
  { id: 'revenue-chart', type: 'revenue-chart', title: 'Doanh thu theo thời gian', size: 'large', order: 1, visible: true },
  { id: 'payment-chart', type: 'payment-chart', title: 'Phương thức thanh toán', size: 'medium', order: 2, visible: true },
  { id: 'orders-chart', type: 'orders-chart', title: 'Đơn hàng theo trạng thái', size: 'large', order: 3, visible: true },
  { id: 'customers-chart', type: 'customers-chart', title: 'Top khách hàng', size: 'medium', order: 4, visible: true },
  { id: 'recent-orders', type: 'recent-orders', title: 'Đơn hàng gần đây', size: 'large', order: 5, visible: true },
  { id: 'low-stock', type: 'low-stock', title: 'Sản phẩm sắp hết hàng', size: 'medium', order: 6, visible: true },
]

const layoutPresets: LayoutPreset[] = [
  {
    id: 'default',
    name: 'Mặc định',
    widgets: defaultWidgets,
  },
  {
    id: 'sales-focus',
    name: 'Tập trung doanh thu',
    widgets: [
      { id: 'stats-cards', type: 'stats-cards', title: 'Thống kê tổng quan', size: 'full', order: 0, visible: true },
      { id: 'revenue-chart', type: 'revenue-chart', title: 'Doanh thu theo thời gian', size: 'full', order: 1, visible: true },
      { id: 'payment-chart', type: 'payment-chart', title: 'Phương thức thanh toán', size: 'large', order: 2, visible: true },
      { id: 'customers-chart', type: 'customers-chart', title: 'Top khách hàng', size: 'large', order: 3, visible: true },
      { id: 'orders-chart', type: 'orders-chart', title: 'Đơn hàng theo trạng thái', size: 'medium', order: 4, visible: false },
      { id: 'recent-orders', type: 'recent-orders', title: 'Đơn hàng gần đây', size: 'medium', order: 5, visible: false },
      { id: 'low-stock', type: 'low-stock', title: 'Sản phẩm sắp hết hàng', size: 'medium', order: 6, visible: false },
    ],
  },
  {
    id: 'operations-focus',
    name: 'Tập trung vận hành',
    widgets: [
      { id: 'stats-cards', type: 'stats-cards', title: 'Thống kê tổng quan', size: 'full', order: 0, visible: true },
      { id: 'orders-chart', type: 'orders-chart', title: 'Đơn hàng theo trạng thái', size: 'full', order: 1, visible: true },
      { id: 'recent-orders', type: 'recent-orders', title: 'Đơn hàng gần đây', size: 'large', order: 2, visible: true },
      { id: 'low-stock', type: 'low-stock', title: 'Sản phẩm sắp hết hàng', size: 'large', order: 3, visible: true },
      { id: 'revenue-chart', type: 'revenue-chart', title: 'Doanh thu theo thời gian', size: 'medium', order: 4, visible: false },
      { id: 'payment-chart', type: 'payment-chart', title: 'Phương thức thanh toán', size: 'medium', order: 5, visible: false },
      { id: 'customers-chart', type: 'customers-chart', title: 'Top khách hàng', size: 'medium', order: 6, visible: false },
    ],
  },
]

const STORAGE_KEY = 'dashboard-layout'

export const useDashboardLayout = () => {
  const [widgets, setWidgets] = useState<Widget[]>(defaultWidgets)
  const [currentPreset, setCurrentPreset] = useState<string>('default')

  // Load saved layout from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        setWidgets(parsed.widgets || defaultWidgets)
        setCurrentPreset(parsed.preset || 'default')
      }
    } catch (error) {
      console.error('Failed to load dashboard layout:', error)
    }
  }, [])

  // Save layout to localStorage
  const saveLayout = useCallback((newWidgets: Widget[], preset: string) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          widgets: newWidgets,
          preset,
        })
      )
    } catch (error) {
      console.error('Failed to save dashboard layout:', error)
    }
  }, [])

  // Apply preset
  const applyPreset = useCallback((presetId: string) => {
    const preset = layoutPresets.find(p => p.id === presetId)
    if (preset) {
      setWidgets(preset.widgets)
      setCurrentPreset(presetId)
      saveLayout(preset.widgets, presetId)
    }
  }, [saveLayout])

  // Toggle widget visibility
  const toggleWidget = useCallback((widgetId: string) => {
    setWidgets(prev => {
      const newWidgets = prev.map(w =>
        w.id === widgetId ? { ...w, visible: !w.visible } : w
      )
      saveLayout(newWidgets, 'custom')
      setCurrentPreset('custom')
      return newWidgets
    })
  }, [saveLayout])

  // Reorder widgets
  const reorderWidgets = useCallback((widgetId: string, newOrder: number) => {
    setWidgets(prev => {
      const newWidgets = prev.map(w =>
        w.id === widgetId ? { ...w, order: newOrder } : w
      ).sort((a, b) => a.order - b.order)
      saveLayout(newWidgets, 'custom')
      setCurrentPreset('custom')
      return newWidgets
    })
  }, [saveLayout])

  // Reset to default layout
  const resetLayout = useCallback(() => {
    setWidgets(defaultWidgets)
    setCurrentPreset('default')
    saveLayout(defaultWidgets, 'default')
  }, [saveLayout])

  const visibleWidgets = widgets.filter(w => w.visible).sort((a, b) => a.order - b.order)

  return {
    widgets,
    visibleWidgets,
    currentPreset,
    presets: layoutPresets,
    applyPreset,
    toggleWidget,
    reorderWidgets,
    resetLayout,
  }
}
