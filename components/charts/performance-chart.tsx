"use client"

import { useEffect, useState } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { ChartWrapper } from "./chart-wrapper"
import { Button } from "@/components/ui/button"
import { Target, TrendingUp } from "lucide-react"
import { Progress } from "@/components/ui/progress"

interface PerformanceData {
  period: string
  label: string
  processed: number
  delivered: number
  cancelled: number
  total: number
}

interface PerformanceChartProps {
  defaultPeriod?: 'week' | 'month'
}

export function PerformanceChart({ defaultPeriod = 'month' }: PerformanceChartProps) {
  const [data, setData] = useState<PerformanceData[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [staffInfo, setStaffInfo] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [period, setPeriod] = useState(defaultPeriod)

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`/api/dashboard/my-performance?period=${period}`, {
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('Không thể tải dữ liệu')
      }

      const result = await response.json()
      setData(result.data.data)
      setSummary(result.data.summary)
      setStaffInfo(result.data.staffInfo)
    } catch (err: any) {
      setError(err.message)
      console.error('Error fetching performance data:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [period])

  const periodButtons = [
    { value: 'week', label: 'Theo tuần' },
    { value: 'month', label: 'Theo tháng' },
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
      title="Hiệu suất của tôi"
      description={staffInfo ? `${staffInfo.name}` : undefined}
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
        {/* Target Progress */}
        {summary && (
          <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                <span className="font-semibold text-foreground">Mục tiêu tháng này</span>
              </div>
              <span className="text-sm font-medium">
                {summary.currentMonthTotal}/{summary.monthlyTarget} đơn
              </span>
            </div>
            <Progress value={summary.currentMonthProgress} className="h-2" />
            <div className="flex items-center justify-between text-xs">
              <span className={`flex items-center gap-1 ${
                summary.onTrack ? 'text-green-600' : 'text-orange-600'
              }`}>
                {summary.onTrack ? (
                  <>
                    <TrendingUp className="h-3 w-3" />
                    Đang đạt mục tiêu
                  </>
                ) : (
                  'Cần cố gắng thêm'
                )}
              </span>
              <span className="text-muted-foreground">
                {summary.currentMonthProgress.toFixed(0)}% hoàn thành
              </span>
            </div>
          </div>
        )}

        {/* Summary Stats */}
        {summary && (
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="space-y-1">
              <p className="text-2xl font-bold text-blue-600">{summary.totalProcessed}</p>
              <p className="text-xs text-muted-foreground">Tổng đã xử lý</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-bold text-green-600">{summary.totalDelivered}</p>
              <p className="text-xs text-muted-foreground">Đã giao thành công</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-bold text-primary">{summary.successRate}%</p>
              <p className="text-xs text-muted-foreground">Tỷ lệ thành công</p>
            </div>
          </div>
        )}

        {/* Chart */}
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="label"
              className="text-xs"
              tick={{ fill: 'currentColor', fontSize: 11 }}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis
              className="text-xs"
              tick={{ fill: 'currentColor', fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: '12px' }}
              iconType="rect"
            />
            <Bar
              dataKey="total"
              fill="#2563eb"
              name="Tổng đơn"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="delivered"
              fill="#10b981"
              name="Đã giao"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="processed"
              fill="#8b5cf6"
              name="Đang xử lý"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartWrapper>
  )
}
