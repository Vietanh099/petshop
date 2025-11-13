"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Minus, LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatCurrency, formatNumber } from "@/lib/dashboard/chartConfig"

interface StatCardData {
  title: string
  value: string | number
  change?: string
  trend?: 'up' | 'down' | 'neutral'
  icon: LucideIcon
  iconColor?: string
  format?: 'number' | 'currency'
}

interface StatsCardsProps {
  stats: StatCardData[]
  loading?: boolean
}

export function StatsCards({ stats, loading = false }: StatsCardsProps) {
  const formatValue = (value: string | number, format?: 'number' | 'currency') => {
    if (typeof value === 'string') return value

    if (format === 'currency') {
      return formatCurrency(value)
    }

    return formatNumber(value)
  }

  const getTrendIcon = (trend?: 'up' | 'down' | 'neutral') => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-3 w-3 text-green-500" />
      case 'down':
        return <TrendingDown className="h-3 w-3 text-red-500" />
      default:
        return <Minus className="h-3 w-3 text-muted-foreground" />
    }
  }

  const getTrendColor = (trend?: 'up' | 'down' | 'neutral') => {
    switch (trend) {
      case 'up':
        return 'text-green-600 dark:text-green-400'
      case 'down':
        return 'text-red-600 dark:text-red-400'
      default:
        return 'text-muted-foreground'
    }
  }

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="h-4 w-24 bg-muted animate-pulse rounded" />
              <div className="h-4 w-4 bg-muted animate-pulse rounded" />
            </CardHeader>
            <CardContent>
              <div className="h-8 w-32 bg-muted animate-pulse rounded mb-2" />
              <div className="h-3 w-40 bg-muted animate-pulse rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        const displayValue = formatValue(stat.value, stat.format)

        return (
          <Card key={stat.title} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={cn(
                "p-2 rounded-lg",
                stat.iconColor || "bg-primary/10"
              )}>
                <Icon className={cn(
                  "h-4 w-4",
                  stat.iconColor || "text-primary"
                )} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground mb-1">
                {displayValue}
              </div>
              {stat.change && (
                <p className={cn(
                  "text-xs flex items-center gap-1",
                  getTrendColor(stat.trend)
                )}>
                  {getTrendIcon(stat.trend)}
                  {stat.change}
                </p>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
