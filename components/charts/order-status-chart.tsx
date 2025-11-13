"use client"

import { useEffect, useState } from "react"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"
import { ChartWrapper } from "./chart-wrapper"
import { useRouter } from "next/navigation"

interface StatusData {
  name: string
  value: number
  percentage: number
  status: string
  color: string
}

export function OrderStatusChart() {
  const [data, setData] = useState<StatusData[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const router = useRouter()

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/dashboard/order-status-distribution', {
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
      console.error('Error fetching status distribution:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleClick = (data: any, index: number) => {
    // Navigate to orders filtered by status
    const status = data.status
    router.push(`/staff/orders?status=${status}`)
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-3">
          <p className="font-semibold text-foreground">{data.name}</p>
          <p className="text-sm text-muted-foreground">
            Số lượng: <span className="font-medium text-foreground">{data.value}</span>
          </p>
          <p className="text-sm text-muted-foreground">
            Tỷ lệ: <span className="font-medium text-foreground">{data.percentage}%</span>
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Click để xem chi tiết
          </p>
        </div>
      )
    }
    return null
  }

  const CustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percentage }: any) => {
    if (percentage < 5) return null // Don't show label for small slices

    const RADIAN = Math.PI / 180
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5
    const x = cx + radius * Math.cos(-midAngle * RADIAN)
    const y = cy + radius * Math.sin(-midAngle * RADIAN)

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        className="text-xs font-semibold"
      >
        {`${percentage}%`}
      </text>
    )
  }

  return (
    <ChartWrapper
      title="Phân bổ trạng thái"
      description={summary ? `Tổng ${summary.total} đơn hàng` : undefined}
      loading={loading}
      error={error}
      onRefresh={fetchData}
    >
      <div className="space-y-4">
        {/* Summary Stats */}
        {summary && (
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="space-y-1">
              <p className="text-2xl font-bold text-blue-600">{summary.activeOrders}</p>
              <p className="text-xs text-muted-foreground">Đang xử lý</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-bold text-green-600">{summary.completedOrders}</p>
              <p className="text-xs text-muted-foreground">Hoàn thành</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-bold text-red-600">{summary.cancelledOrders}</p>
              <p className="text-xs text-muted-foreground">Đã hủy</p>
            </div>
          </div>
        )}

        {/* Chart */}
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={CustomLabel}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
              onMouseEnter={(_, index) => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
              onClick={handleClick}
              className="cursor-pointer"
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color}
                  opacity={activeIndex === null || activeIndex === index ? 1 : 0.6}
                  strokeWidth={activeIndex === index ? 2 : 0}
                  stroke="#fff"
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="circle"
              wrapperStyle={{ fontSize: '12px' }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Legend with values */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          {data.map((item, index) => (
            <button
              key={index}
              onClick={() => handleClick(item, index)}
              className="flex items-center justify-between p-2 rounded-md hover:bg-muted transition-colors cursor-pointer"
              onMouseEnter={() => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-muted-foreground">{item.name}</span>
              </div>
              <span className="font-semibold">{item.value}</span>
            </button>
          ))}
        </div>
      </div>
    </ChartWrapper>
  )
}
