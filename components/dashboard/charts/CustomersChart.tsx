"use client"

import { useMemo } from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts"
import { ChartContainer } from "../ChartContainer"
import { chartColors, chartDefaults, formatCurrency } from "@/lib/dashboard/chartConfig"
import { formatTooltipValue } from "@/lib/dashboard/chartUtils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface CustomerData {
  customerId: string
  customerName: string
  customerEmail: string
  orderCount: number
  totalSpent: number
}

interface CustomersChartProps {
  data: CustomerData[]
  loading?: boolean
  onRefresh?: () => void
  onCustomerClick?: (customerId: string) => void
  limit?: number
}

export function CustomersChart({
  data = [],
  loading = false,
  onRefresh,
  onCustomerClick,
  limit = 10,
}: CustomersChartProps) {
  const chartData = useMemo(() => {
    return data.slice(0, limit).map((item, index) => ({
      ...item,
      rank: index + 1,
      name: item.customerName.length > 20
        ? item.customerName.substring(0, 20) + '...'
        : item.customerName,
      initials: item.customerName
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2),
    }))
  }, [data, limit])

  const totalSpent = useMemo(() => {
    return data.reduce((sum, item) => sum + item.totalSpent, 0)
  }, [data])

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null

    const data = payload[0].payload

    return (
      <div className="bg-background border border-border rounded-lg shadow-lg p-3 space-y-2">
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs">{data.initials}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-foreground">{data.customerName}</p>
            <p className="text-xs text-muted-foreground">{data.customerEmail}</p>
          </div>
        </div>
        <div className="space-y-1 pt-2 border-t">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-muted-foreground">Tổng chi:</span>
            <span className="font-semibold text-foreground">
              {formatTooltipValue(data.totalSpent, 'currency')}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-muted-foreground">Số đơn:</span>
            <span className="font-semibold text-foreground">
              {data.orderCount}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-muted-foreground">Giá trị TB:</span>
            <span className="font-semibold text-foreground">
              {formatTooltipValue(data.totalSpent / data.orderCount, 'currency')}
            </span>
          </div>
        </div>
      </div>
    )
  }

  const handleBarClick = (data: any) => {
    if (onCustomerClick && data) {
      onCustomerClick(data.customerId)
    }
  }

  const getBarColor = (index: number) => {
    if (index === 0) return chartColors.success // Top 1 - Gold
    if (index === 1) return chartColors.info // Top 2 - Silver
    if (index === 2) return chartColors.secondary // Top 3 - Bronze
    return chartColors.primary
  }

  return (
    <ChartContainer
      title="Top khách hàng"
      description={`Top ${limit} khách hàng có doanh thu cao nhất • Tổng: ${formatCurrency(totalSpent)}`}
      loading={loading}
      onRefresh={onRefresh}
    >
      <ResponsiveContainer width="100%" height={chartDefaults.responsiveHeight}>
        <BarChart
          data={chartData}
          margin={chartDefaults.margin}
          layout="vertical"
          {...chartDefaults.animation}
        >
          <CartesianGrid
            strokeDasharray={chartDefaults.grid.strokeDasharray}
            className="stroke-muted"
            horizontal={false}
          />

          <XAxis
            type="number"
            tick={{ fontSize: 12 }}
            tickFormatter={(value) => `${(value / 1000000).toFixed(1)}tr`}
            className="fill-muted-foreground"
          />

          <YAxis
            type="category"
            dataKey="name"
            tick={{ fontSize: 12 }}
            width={150}
            className="fill-muted-foreground"
          />

          <Tooltip content={<CustomTooltip />} />

          <Bar
            dataKey="totalSpent"
            radius={[0, 4, 4, 0]}
            onClick={handleBarClick}
            className="cursor-pointer"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getBarColor(index)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Customer badges below chart */}
      <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t">
        {chartData.slice(0, 3).map((customer, index) => (
          <div
            key={customer.customerId}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 cursor-pointer hover:bg-muted transition-colors"
            onClick={() => onCustomerClick?.(customer.customerId)}
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">{index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}</span>
              <Avatar className="h-6 w-6">
                <AvatarFallback className="text-xs">{customer.initials}</AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium">{customer.customerName}</span>
            </div>
            <span className="text-xs text-muted-foreground ml-auto">
              {formatCurrency(customer.totalSpent)}
            </span>
          </div>
        ))}
      </div>
    </ChartContainer>
  )
}
