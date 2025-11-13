"use client"

import { useMemo, useState } from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Legend,
} from "recharts"
import { ChartContainer } from "../ChartContainer"
import { orderStatusConfig, chartDefaults } from "@/lib/dashboard/chartConfig"
import { formatTooltipValue } from "@/lib/dashboard/chartUtils"
import { Button } from "@/components/ui/button"
import { BarChart3, PieChart as PieChartIcon } from "lucide-react"

interface OrdersByStatusData {
  status: string
  count: number
  revenue: number
}

interface OrdersChartProps {
  data: OrdersByStatusData[]
  loading?: boolean
  onRefresh?: () => void
  onStatusClick?: (status: string) => void
}

export function OrdersChart({
  data = [],
  loading = false,
  onRefresh,
  onStatusClick,
}: OrdersChartProps) {
  const [chartType, setChartType] = useState<'bar' | 'pie'>('bar')

  const chartData = useMemo(() => {
    return data.map(item => ({
      ...item,
      name: orderStatusConfig[item.status as keyof typeof orderStatusConfig]?.label || item.status,
      color: orderStatusConfig[item.status as keyof typeof orderStatusConfig]?.color || '#6b7280',
    }))
  }, [data])

  const totalOrders = useMemo(() => {
    return data.reduce((sum, item) => sum + item.count, 0)
  }, [data])

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null

    const data = payload[0].payload
    const percentage = totalOrders > 0 ? ((data.count / totalOrders) * 100).toFixed(1) : 0

    return (
      <div className="bg-background border border-border rounded-lg shadow-lg p-3 space-y-2">
        <p className="font-semibold text-foreground">{data.name}</p>
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-muted-foreground">Số đơn:</span>
            <span className="font-semibold text-foreground">
              {data.count} ({percentage}%)
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-muted-foreground">Doanh thu:</span>
            <span className="font-semibold text-foreground">
              {formatTooltipValue(data.revenue, 'currency')}
            </span>
          </div>
        </div>
      </div>
    )
  }

  const handleBarClick = (data: any) => {
    if (onStatusClick && data) {
      onStatusClick(data.status)
    }
  }

  return (
    <ChartContainer
      title="Đơn hàng theo trạng thái"
      description={`Tổng: ${totalOrders} đơn hàng`}
      loading={loading}
      onRefresh={onRefresh}
      actions={
        <div className="flex gap-1">
          <Button
            variant={chartType === 'bar' ? 'secondary' : 'ghost'}
            size="icon"
            className="h-8 w-8"
            onClick={() => setChartType('bar')}
          >
            <BarChart3 className="h-4 w-4" />
          </Button>
          <Button
            variant={chartType === 'pie' ? 'secondary' : 'ghost'}
            size="icon"
            className="h-8 w-8"
            onClick={() => setChartType('pie')}
          >
            <PieChartIcon className="h-4 w-4" />
          </Button>
        </div>
      }
    >
      <ResponsiveContainer width="100%" height={chartDefaults.responsiveHeight}>
        {chartType === 'bar' ? (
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

            <XAxis type="number" tick={{ fontSize: 12 }} className="fill-muted-foreground" />

            <YAxis
              type="category"
              dataKey="name"
              tick={{ fontSize: 12 }}
              width={120}
              className="fill-muted-foreground"
            />

            <Tooltip content={<CustomTooltip />} />

            <Bar
              dataKey="count"
              radius={[0, 4, 4, 0]}
              onClick={handleBarClick}
              className="cursor-pointer"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        ) : (
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="count"
              onClick={handleBarClick}
              className="cursor-pointer"
              {...chartDefaults.animation}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend />
          </PieChart>
        )}
      </ResponsiveContainer>
    </ChartContainer>
  )
}
