/**
 * Chart Configuration
 * Central configuration for all dashboard charts including colors, themes, and default settings
 */

export const chartColors = {
  // Primary colors
  primary: '#3b82f6',
  secondary: '#8b5cf6',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#06b6d4',

  // Revenue & Money
  revenue: '#10b981',
  revenueGradient: ['#10b981', '#059669'],

  // Orders
  orderPending: '#f59e0b',
  orderConfirmed: '#3b82f6',
  orderProcessing: '#8b5cf6',
  orderShipping: '#06b6d4',
  orderDelivered: '#10b981',
  orderCancelled: '#ef4444',

  // Payment methods
  paymentCOD: '#f59e0b',
  paymentBank: '#3b82f6',
  paymentVNPay: '#ef4444',
  paymentMomo: '#ec4899',

  // Chart gradients
  gradient1: ['#3b82f6', '#8b5cf6'],
  gradient2: ['#10b981', '#06b6d4'],
  gradient3: ['#f59e0b', '#ef4444'],

  // Neutral
  gray: '#6b7280',
  lightGray: '#9ca3af',
  darkGray: '#374151',
}

export const chartThemes = {
  light: {
    background: '#ffffff',
    text: '#1f2937',
    textMuted: '#6b7280',
    grid: '#e5e7eb',
    tooltip: {
      background: '#ffffff',
      text: '#1f2937',
      border: '#e5e7eb',
    },
    card: {
      background: '#ffffff',
      border: '#e5e7eb',
    }
  },
  dark: {
    background: '#1f2937',
    text: '#f9fafb',
    textMuted: '#9ca3af',
    grid: '#374151',
    tooltip: {
      background: '#374151',
      text: '#f9fafb',
      border: '#4b5563',
    },
    card: {
      background: '#1f2937',
      border: '#374151',
    }
  }
}

export const chartDefaults = {
  animation: {
    duration: 800,
    easing: 'ease-in-out' as const,
  },
  margin: {
    top: 10,
    right: 30,
    left: 0,
    bottom: 0,
  },
  grid: {
    strokeDasharray: '3 3',
  },
  tooltip: {
    cursor: { strokeDasharray: '3 3' },
    wrapperStyle: {
      outline: 'none',
    },
  },
  responsiveHeight: 300,
}

// Order status configuration
export const orderStatusConfig = {
  pending: {
    label: 'Chờ xác nhận',
    color: chartColors.orderPending,
    icon: '⏳',
  },
  confirmed: {
    label: 'Đã xác nhận',
    color: chartColors.orderConfirmed,
    icon: '✓',
  },
  processing: {
    label: 'Đang xử lý',
    color: chartColors.orderProcessing,
    icon: '⚙️',
  },
  shipping: {
    label: 'Đang giao',
    color: chartColors.orderShipping,
    icon: '🚚',
  },
  delivered: {
    label: 'Đã giao',
    color: chartColors.orderDelivered,
    icon: '✓',
  },
  cancelled: {
    label: 'Đã hủy',
    color: chartColors.orderCancelled,
    icon: '✕',
  },
}

// Payment method configuration
export const paymentMethodConfig = {
  cod: {
    label: 'Tiền mặt (COD)',
    color: chartColors.paymentCOD,
    icon: '💵',
  },
  bank_transfer: {
    label: 'Chuyển khoản',
    color: chartColors.paymentBank,
    icon: '🏦',
  },
  vnpay: {
    label: 'VNPay',
    color: chartColors.paymentVNPay,
    icon: '💳',
  },
  momo: {
    label: 'MoMo',
    color: chartColors.paymentMomo,
    icon: '📱',
  },
}

// Date range presets
export const dateRangePresets = [
  { label: 'Hôm nay', value: 'today', days: 0 },
  { label: '7 ngày', value: '7days', days: 7 },
  { label: '30 ngày', value: '30days', days: 30 },
  { label: 'Tháng này', value: 'thisMonth', days: -1 },
  { label: 'Tháng trước', value: 'lastMonth', days: -2 },
  { label: 'Tùy chỉnh', value: 'custom', days: -3 },
]

// Format number to Vietnamese currency
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(value)
}

// Format large numbers
export const formatNumber = (value: number): string => {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}tr`
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}k`
  }
  return value.toString()
}

// Format percentage
export const formatPercentage = (value: number): string => {
  return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`
}
