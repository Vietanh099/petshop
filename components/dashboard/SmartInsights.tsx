"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, AlertCircle, Sparkles, Users, ShoppingCart } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, formatPercentage } from "@/lib/dashboard/chartConfig"

interface Insight {
  id: string
  type: 'success' | 'warning' | 'info' | 'neutral'
  icon: React.ReactNode
  title: string
  description: string
  value?: string
}

interface SmartInsightsProps {
  stats: {
    revenueChange: number
    ordersChange: number
    topProduct?: string
    newCustomers: number
    avgOrderValue: number
  }
}

export function SmartInsights({ stats }: SmartInsightsProps) {
  const insights: Insight[] = []

  // Revenue insight
  if (stats.revenueChange > 10) {
    insights.push({
      id: 'revenue-up',
      type: 'success',
      icon: <TrendingUp className="h-4 w-4" />,
      title: 'Doanh thu tăng trưởng tốt',
      description: `Doanh thu tăng ${formatPercentage(stats.revenueChange)} so với kỳ trước. Xu hướng tích cực!`,
      value: formatPercentage(stats.revenueChange),
    })
  } else if (stats.revenueChange < -10) {
    insights.push({
      id: 'revenue-down',
      type: 'warning',
      icon: <TrendingDown className="h-4 w-4" />,
      title: 'Doanh thu giảm',
      description: `Doanh thu giảm ${formatPercentage(Math.abs(stats.revenueChange))} so với kỳ trước. Cần xem xét!`,
      value: formatPercentage(stats.revenueChange),
    })
  }

  // Orders insight
  if (stats.ordersChange > 15) {
    insights.push({
      id: 'orders-up',
      type: 'success',
      icon: <ShoppingCart className="h-4 w-4" />,
      title: 'Số đơn hàng tăng mạnh',
      description: `Có thêm ${formatPercentage(stats.ordersChange)} đơn hàng mới. Đây là dấu hiệu tốt!`,
      value: formatPercentage(stats.ordersChange),
    })
  }

  // New customers insight
  if (stats.newCustomers > 20) {
    insights.push({
      id: 'new-customers',
      type: 'info',
      icon: <Users className="h-4 w-4" />,
      title: 'Nhiều khách hàng mới',
      description: `${stats.newCustomers} khách hàng mới trong kỳ này. Tập trung vào retention!`,
      value: `${stats.newCustomers} khách`,
    })
  }

  // Average order value insight
  if (stats.avgOrderValue > 500000) {
    insights.push({
      id: 'high-aov',
      type: 'success',
      icon: <Sparkles className="h-4 w-4" />,
      title: 'Giá trị đơn hàng cao',
      description: `Giá trị trung bình ${formatCurrency(stats.avgOrderValue)}/đơn. Khách hàng chi tiêu tốt!`,
      value: formatCurrency(stats.avgOrderValue),
    })
  }

  // Top product insight
  if (stats.topProduct) {
    insights.push({
      id: 'top-product',
      type: 'neutral',
      icon: <Sparkles className="h-4 w-4" />,
      title: 'Sản phẩm bán chạy',
      description: `"${stats.topProduct}" đang là sản phẩm được quan tâm nhất.`,
    })
  }

  // Default insight if no specific insights
  if (insights.length === 0) {
    insights.push({
      id: 'default',
      type: 'neutral',
      icon: <AlertCircle className="h-4 w-4" />,
      title: 'Hiệu suất ổn định',
      description: 'Hoạt động kinh doanh đang diễn ra bình thường. Tiếp tục theo dõi!',
    })
  }

  const getTypeColor = (type: Insight['type']) => {
    switch (type) {
      case 'success':
        return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950'
      case 'warning':
        return 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950'
      case 'info':
        return 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950'
      default:
        return 'text-muted-foreground bg-muted'
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Smart Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {insights.map((insight) => (
          <div
            key={insight.id}
            className={`flex items-start gap-3 p-3 rounded-lg ${getTypeColor(insight.type)}`}
          >
            <div className="mt-0.5">{insight.icon}</div>
            <div className="flex-1 space-y-1">
              <p className="font-semibold text-sm">{insight.title}</p>
              <p className="text-xs opacity-90">{insight.description}</p>
            </div>
            {insight.value && (
              <Badge variant="secondary" className="ml-auto">
                {insight.value}
              </Badge>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
