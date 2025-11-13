"use client"

import { useMemo } from "react"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Brush,
} from "recharts"
import { ChartContainer } from "../ChartContainer"
import { chartColors, chartDefaults, formatCurrency } from "@/lib/dashboard/chartConfig"
import { formatChartDate, formatTooltipValue } from "@/lib/dashboard/chartUtils"

interface RevenueData {
  date: string
  revenue: number
  orderCount: number
}

interface RevenueChartProps {
  data: RevenueData[]
  loading?: boolean
  onRefresh?: () => void
  showBrush?: boolean
  showOrderCount?: boolean
}

export function RevenueChart({
  data = [],
  loading = false,
  onRefresh,
  showBrush = true,
  showOrderCount = true,
}: RevenueChartProps) {
  const chartData = useMemo(() => {
    return data.map(item => ({
      ...item,
      date: formatChartDate(item.date),
      displayRevenue: item.revenue,
    }))
  }, [data])

  const totalRevenue = useMemo(() => {
    return data.reduce((sum, item) => sum + item.revenue, 0)
  }, [data])

  const avgRevenue = useMemo(() => {
    return data.length > 0 ? totalRevenue / data.length : 0
  }, [data, totalRevenue])

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null

    const data = payload[0].payload

    return (
      <div className="bg-background border border-border rounded-lg shadow-lg p-3 space-y-2">
        <p className="font-semibold text-foreground">{data.date}</p>
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-muted-foreground">Doanh thu:</span>
            <span className="font-semibold text-[#10b981]">
              {formatTooltipValue(data.revenue, 'currency')}
            </span>
          </div>
          {showOrderCount && (
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-muted-foreground">Đơn hàng:</span>
              <span className="font-semibold text-foreground">
                {data.orderCount}
              </span>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <ChartContainer
      title="Doanh thu theo thời gian"
      description={`Tổng: ${formatCurrency(totalRevenue)} • TB: ${formatCurrency(avgRevenue)}/ngày`}
      loading={loading}
      onRefresh={onRefresh}
    >
      <ResponsiveContainer width="100%" height={chartDefaults.responsiveHeight}>
        <AreaChart
          data={chartData}
          margin={chartDefaults.margin}
          {...chartDefaults.animation}
        >
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
            {showOrderCount && (
              <linearGradient id="orderCountGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            )}
          </defs>

          <CartesianGrid
            strokeDasharray={chartDefaults.grid.strokeDasharray}
            className="stroke-muted"
          />

          <XAxis
            dataKey="date"
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            className="fill-muted-foreground"
          />

          <YAxis
            yAxisId="revenue"
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${(value / 1000000).toFixed(1)}tr`}
            className="fill-muted-foreground"
          />

          {showOrderCount && (
            <YAxis
              yAxisId="orderCount"
              orientation="right"
              tick={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              className="fill-muted-foreground"
            />
          )}

          <Tooltip content={<CustomTooltip />} />

          <Legend
            verticalAlign="top"
            height={36}
            iconType="line"
            wrapperStyle={{ paddingBottom: '10px' }}
          />

          <Area
            yAxisId="revenue"
            type="monotone"
            dataKey="revenue"
            name="Doanh thu"
            stroke="#10b981"
            strokeWidth={2}
            fill="url(#revenueGradient)"
            dot={false}
            activeDot={{ r: 6, strokeWidth: 2 }}
          />

          {showOrderCount && (
            <Area
              yAxisId="orderCount"
              type="monotone"
              dataKey="orderCount"
              name="Số đơn hàng"
              stroke="#3b82f6"
              strokeWidth={2}
              fill="url(#orderCountGradient)"
              dot={false}
              activeDot={{ r: 6, strokeWidth: 2 }}
            />
          )}

          {showBrush && data.length > 7 && (
            <Brush
              dataKey="date"
              height={30}
              stroke={chartColors.primary}
              fill="hsl(var(--muted))"
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
