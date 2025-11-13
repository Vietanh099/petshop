"use client"

import { useEffect, useState } from "react"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { ChartWrapper } from "./chart-wrapper"
import { Clock, TrendingUp } from "lucide-react"

interface HourlyData {
  hour: number
  label: string
  orders: number
  average: number
}

export function HourlyActivityChart() {
  const [data, setData] = useState<HourlyData[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/dashboard/hourly-activity?days=7', {
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('Không thể tải dữ liệu')
      }

      const result = await response.json()
      setData(result.data.data)
      setSummary(result.data.summary)
    } catch (err: any) {
      setError(err.message)
      console.error('Error fetching hourly activity:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-3 space-y-1">
          <p className="font-semibold text-foreground">{label}</p>
          <p className="text-sm text-muted-foreground">
            Trung bình: <span className="font-medium text-foreground">{payload[0].value}</span> đơn/giờ
          </p>
        </div>
      )
    }
    return null
  }

  const CustomDot = (props: any) => {
    const { cx, cy, payload } = props
    // Highlight peak hours
    if (summary && summary.peakHours.some((p: any) => p.hour === payload.hour)) {
      return (
        <circle
          cx={cx}
          cy={cy}
          r={4}
          fill="#ef4444"
          stroke="#fff"
          strokeWidth={2}
        />
      )
    }
    return null
  }

  return (
    <ChartWrapper
      title="Hoạt động theo giờ"
      description="Trung bình 7 ngày qua"
      loading={loading}
      error={error}
      onRefresh={fetchData}
    >
      <div className="space-y-4">
        {/* Peak Hours Info */}
        {summary && summary.peakHours && (
          <div className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
            <Clock className="h-5 w-5 text-primary flex-shrink-0" />
            <div className="flex-1 space-y-1">
              <p className="text-sm font-semibold text-foreground">Giờ cao điểm</p>
              <div className="flex items-center gap-2 flex-wrap">
                {summary.peakHours.slice(0, 3).map((peak: any, index: number) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-md text-xs font-medium"
                  >
                    {peak.label}
                    <span className="text-xs opacity-75">
                      ({peak.average.toFixed(1)} đơn)
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Summary Stats */}
        {summary && (
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-blue-50 dark:bg-blue-900/10 rounded-lg">
              <p className="text-xs text-muted-foreground">Tổng đơn hàng</p>
              <p className="text-2xl font-bold text-blue-600">{summary.totalOrders}</p>
            </div>
            <div className="p-3 bg-purple-50 dark:bg-purple-900/10 rounded-lg">
              <p className="text-xs text-muted-foreground">TB mỗi giờ</p>
              <p className="text-2xl font-bold text-purple-600">
                {summary.avgOrdersPerHour.toFixed(1)}
              </p>
            </div>
          </div>
        )}

        {/* Chart */}
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data} margin={{ top: 10, right: 5, left: -20, bottom: 5 }}>
            <defs>
              <linearGradient id="colorAverage" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="label"
              className="text-xs"
              tick={{ fill: 'currentColor', fontSize: 10 }}
              interval={2}
            />
            <YAxis
              className="text-xs"
              tick={{ fill: 'currentColor', fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="average"
              stroke="#8b5cf6"
              strokeWidth={2}
              fill="url(#colorAverage)"
              dot={<CustomDot />}
            />
          </AreaChart>
        </ResponsiveContainer>

        {/* Quiet Hours */}
        {summary && summary.quietHours && (
          <div className="text-xs text-muted-foreground">
            <span className="font-medium">Giờ thấp điểm:</span>{' '}
            {summary.quietHours.map((q: any) => q.label).join(', ')}
          </div>
        )}
      </div>
    </ChartWrapper>
  )
}
