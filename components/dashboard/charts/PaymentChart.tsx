"use client"

import { useMemo, useState } from "react"
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  Sector,
} from "recharts"
import { ChartContainer } from "../ChartContainer"
import { paymentMethodConfig, chartDefaults } from "@/lib/dashboard/chartConfig"
import { formatTooltipValue } from "@/lib/dashboard/chartUtils"

interface PaymentMethodData {
  method: string
  count: number
  revenue: number
}

interface PaymentChartProps {
  data: PaymentMethodData[]
  loading?: boolean
  onRefresh?: () => void
  onMethodClick?: (method: string) => void
}

export function PaymentChart({
  data = [],
  loading = false,
  onRefresh,
  onMethodClick,
}: PaymentChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined)

  const chartData = useMemo(() => {
    return data.map(item => ({
      ...item,
      name: paymentMethodConfig[item.method as keyof typeof paymentMethodConfig]?.label || item.method,
      color: paymentMethodConfig[item.method as keyof typeof paymentMethodConfig]?.color || '#6b7280',
    }))
  }, [data])

  const totalRevenue = useMemo(() => {
    return data.reduce((sum, item) => sum + item.revenue, 0)
  }, [data])

  const totalCount = useMemo(() => {
    return data.reduce((sum, item) => sum + item.count, 0)
  }, [data])

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null

    const data = payload[0].payload
    const percentage = totalRevenue > 0 ? ((data.revenue / totalRevenue) * 100).toFixed(1) : 0

    return (
      <div className="bg-background border border-border rounded-lg shadow-lg p-3 space-y-2">
        <p className="font-semibold text-foreground">{data.name}</p>
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-muted-foreground">Doanh thu:</span>
            <span className="font-semibold text-foreground">
              {formatTooltipValue(data.revenue, 'currency')}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-muted-foreground">Tỷ lệ:</span>
            <span className="font-semibold text-foreground">
              {percentage}%
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-muted-foreground">Số đơn:</span>
            <span className="font-semibold text-foreground">
              {data.count}
            </span>
          </div>
        </div>
      </div>
    )
  }

  const renderActiveShape = (props: any) => {
    const {
      cx,
      cy,
      innerRadius,
      outerRadius,
      startAngle,
      endAngle,
      fill,
      payload,
      percent,
    } = props

    return (
      <g>
        <text x={cx} y={cy - 10} dy={8} textAnchor="middle" className="fill-foreground font-semibold">
          {payload.name}
        </text>
        <text x={cx} y={cy + 10} dy={8} textAnchor="middle" className="fill-muted-foreground text-sm">
          {formatTooltipValue(payload.revenue, 'currency')}
        </text>
        <text x={cx} y={cy + 30} dy={8} textAnchor="middle" className="fill-muted-foreground text-sm">
          {(percent * 100).toFixed(1)}%
        </text>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius + 10}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
        />
      </g>
    )
  }

  const onPieEnter = (_: any, index: number) => {
    setActiveIndex(index)
  }

  const onPieLeave = () => {
    setActiveIndex(undefined)
  }

  const handleClick = (data: any) => {
    if (onMethodClick && data) {
      onMethodClick(data.method)
    }
  }

  return (
    <ChartContainer
      title="Phương thức thanh toán"
      description={`Tổng: ${totalCount} đơn hàng`}
      loading={loading}
      onRefresh={onRefresh}
    >
      <ResponsiveContainer width="100%" height={chartDefaults.responsiveHeight}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            fill="#8884d8"
            paddingAngle={5}
            dataKey="revenue"
            activeIndex={activeIndex}
            activeShape={renderActiveShape}
            onMouseEnter={onPieEnter}
            onMouseLeave={onPieLeave}
            onClick={handleClick}
            className="cursor-pointer outline-none focus:outline-none"
            {...chartDefaults.animation}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="bottom"
            height={36}
            iconType="circle"
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
