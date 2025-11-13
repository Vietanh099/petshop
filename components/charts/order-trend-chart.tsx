"use client"

import { useEffect, useState } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { ChartWrapper } from "./chart-wrapper"
import { Button } from "@/components/ui/button"
import { TrendingUp, TrendingDown } from "lucide-react"
import Link from "next/link"

interface OrderTrendData {
  date: string
  displayDate: string
  total: number
  pending: number
  processing: number
  delivered: number
  cancelled: number
}

interface OrderTrendChartProps {
  defaultPeriod?: '7d' | '30d' | '90d'
}

export function OrderTrendChart({ defaultPeriod = '7d' }: OrderTrendChartProps) {
  const [data, setData] = useState<OrderTrendData[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [period, setPeriod] = useState(defaultPeriod)

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`/api/dashboard/order-trend?period=${period}`, {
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
      console.error('Error fetching order trend:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [period])

  const periodButtons = [
    { value: '7d', label: '7 ngày' },
    { value: '30d', label: '30 ngày' },
    { value: '90d', label: '90 ngày' },
  ]

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-3 space-y-1">
          <p className="font-semibold text-foreground">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: <span className="font-medium">{entry.value}</span>
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <ChartWrapper
      title="Xu hướng đơn hàng"
      description={summary ? `Trung bình ${summary.avgOrdersPerDay} đơn/ngày` : undefined}
      loading={loading}
      error={error}
      onRefresh={fetchData}
      action={
        <div className="flex gap-1">
          {periodButtons.map((btn) => (
            <Button
              key={btn.value}
              variant={period === btn.value ? "default" : "outline"}
              size="sm"
              onClick={() => setPeriod(btn.value as any)}
              className="h-8"
            >
              {btn.label}
            </Button>
          ))}
        </div>
      }
    >
      <div className="space-y-4">
        {/* Summary Stats */}
        {summary && (
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Tổng đơn:</span>
              <span className="font-semibold text-foreground">{summary.totalOrders}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Xu hướng:</span>
              <span className={`font-semibold flex items-center gap-1 ${
                summary.trendDirection === 'up' ? 'text-green-600' : 'text-red-600'
              }`}>
                {summary.trendDirection === 'up' ? (
                  <TrendingUp className="h-4 w-4" />
                ) : (
                  <TrendingDown className="h-4 w-4" />
                )}
                {Math.abs(summary.trend)}%
              </span>
            </div>
          </div>
        )}

        {/* Chart */}
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="displayDate"
              className="text-xs"
              tick={{ fill: 'currentColor', fontSize: 12 }}
            />
            <YAxis
              className="text-xs"
              tick={{ fill: 'currentColor', fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: '12px' }}
              iconType="line"
            />
            <Line
              type="monotone"
              dataKey="total"
              stroke="#2563eb"
              strokeWidth={2}
              name="Tổng đơn"
              dot={{ fill: '#2563eb', r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="pending"
              stroke="#f59e0b"
              strokeWidth={2}
              name="Chờ xử lý"
              dot={{ fill: '#f59e0b', r: 3 }}
            />
            <Line
              type="monotone"
              dataKey="processing"
              stroke="#8b5cf6"
              strokeWidth={2}
              name="Đang xử lý"
              dot={{ fill: '#8b5cf6', r: 3 }}
            />
            <Line
              type="monotone"
              dataKey="delivered"
              stroke="#10b981"
              strokeWidth={2}
              name="Đã giao"
              dot={{ fill: '#10b981', r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>

        {/* Quick Action */}
        <div className="flex justify-end">
          <Button variant="outline" size="sm" asChild>
            <Link href="/staff/orders">Xem tất cả đơn hàng →</Link>
          </Button>
        </div>
      </div>
    </ChartWrapper>
  )
}
