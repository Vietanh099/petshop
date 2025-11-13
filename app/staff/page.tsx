"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, ShoppingCart, Users, AlertCircle, Loader2, RefreshCw, BarChart3 } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { OrderTrendChart } from "@/components/charts/order-trend-chart"
import { OrderStatusChart } from "@/components/charts/order-status-chart"
import { PerformanceChart } from "@/components/charts/performance-chart"
import { HourlyActivityChart } from "@/components/charts/hourly-activity-chart"
import { TopProductsChart } from "@/components/charts/top-products-chart"

const statusMap = {
  pending: { label: "Chờ xác nhận", variant: "pending" as const },
  confirmed: { label: "Đã xác nhận", variant: "confirmed" as const },
  processing: { label: "Đang xử lý", variant: "processing" as const },
  shipping: { label: "Đang giao", variant: "shipping" as const },
  delivered: { label: "Đã giao", variant: "delivered" as const },
  cancelled: { label: "Đã hủy", variant: "cancelled" as const },
  refunded: { label: "Đã hoàn tiền", variant: "secondary" as const },
}

interface DashboardStats {
  orders: {
    total: number
    pending: number
    processing: number
  }
  products: {
    total: number
    lowStock: number
  }
  customers: {
    total: number
  }
}

interface RecentOrder {
  id: string
  orderNumber: string
  customer: string
  total: number
  status: string
  date: string
}

interface LowStockProduct {
  id: string
  name: string
  stock: number
  category: string
}

export default function StaffDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [lowStockProducts, setLowStockProducts] = useState<LowStockProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [showCharts, setShowCharts] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      // Fetch all dashboard data in parallel
      const [statsRes, ordersRes, lowStockRes] = await Promise.all([
        fetch('/api/dashboard/staff-stats', { credentials: 'include' }),
        fetch('/api/dashboard/recent-orders?limit=5', { credentials: 'include' }),
        // No threshold param - API will use value from settings
        fetch('/api/dashboard/low-stock?limit=5', { credentials: 'include' }),
      ])

      if (statsRes.ok) {
        const statsData = await statsRes.json()
        setStats(statsData.data)
      }

      if (ordersRes.ok) {
        const ordersData = await ordersRes.json()
        setRecentOrders(ordersData.data?.orders || [])
      }

      if (lowStockRes.ok) {
        const lowStockData = await lowStockRes.json()
        setLowStockProducts(lowStockData.data?.products || [])
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const statsConfig = [
    {
      title: "Đơn hàng chờ xử lý",
      value: stats?.orders.pending.toString() || '0',
      description: "Cần xác nhận",
      icon: ShoppingCart,
      href: "/staff/orders?status=pending",
      color: "text-orange-600",
      bgColor: "bg-orange-50 dark:bg-orange-900/10",
    },
    {
      title: "Đơn đang xử lý",
      value: stats?.orders.processing.toString() || '0',
      description: "Đang chuẩn bị",
      icon: Package,
      href: "/staff/orders?status=processing",
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-900/10",
    },
    {
      title: "Tổng đơn hàng",
      value: stats?.orders.total.toString() || '0',
      description: "Tất cả đơn hàng",
      icon: ShoppingCart,
      href: "/staff/orders",
      color: "text-purple-600",
      bgColor: "bg-purple-50 dark:bg-purple-900/10",
    },
    {
      title: "Khách hàng",
      value: stats?.customers.total.toString() || '0',
      description: "Tổng số khách hàng",
      icon: Users,
      href: "/staff/customers",
      color: "text-green-600",
      bgColor: "bg-green-50 dark:bg-green-900/10",
    },
  ]

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard Nhân Viên</h1>
          <p className="text-muted-foreground">Quản lý đơn hàng và theo dõi hiệu suất làm việc</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowCharts(!showCharts)}
            className="gap-2"
          >
            <BarChart3 className="h-4 w-4" />
            {showCharts ? 'Ẩn biểu đồ' : 'Hiện biểu đồ'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchDashboardData}
            className="gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Làm mới
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsConfig.map((stat) => {
          const Icon = stat.icon
          return (
            <Link key={stat.title} href={stat.href}>
              <Card className="hover:shadow-md transition-all cursor-pointer border-2 hover:border-primary/50">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className={`text-3xl font-bold ${stat.color}`}>{stat.value}</div>
                  <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Interactive Charts Section */}
      {showCharts && (
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold text-foreground">Biểu đồ phân tích</h2>
          </div>

          {/* Row 1: Order Trend & Status Distribution */}
          <div className="grid gap-6 lg:grid-cols-2">
            <OrderTrendChart defaultPeriod="7d" />
            <OrderStatusChart />
          </div>

          {/* Row 2: Performance & Hourly Activity */}
          <div className="grid gap-6 lg:grid-cols-2">
            <PerformanceChart defaultPeriod="month" />
            <HourlyActivityChart />
          </div>

          {/* Row 3: Top Products (Full Width) */}
          <TopProductsChart />
        </div>
      )}

      {/* Traditional Tables Section */}
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold text-foreground">Thông tin quan trọng</h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Orders */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Đơn hàng gần đây</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/staff/orders">Xem tất cả</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mã đơn</TableHead>
                    <TableHead>Khách hàng</TableHead>
                    <TableHead>Tổng tiền</TableHead>
                    <TableHead>Trạng thái</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.length > 0 ? (
                    recentOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">
                          <Link href={`/staff/orders/${order.id}`} className="hover:underline text-primary">
                            {order.orderNumber}
                          </Link>
                        </TableCell>
                        <TableCell>{order.customer}</TableCell>
                        <TableCell className="font-semibold">{order.total.toLocaleString("vi-VN")}đ</TableCell>
                        <TableCell>
                          <Badge variant={statusMap[order.status as keyof typeof statusMap]?.variant || "secondary"}>
                            {statusMap[order.status as keyof typeof statusMap]?.label || order.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                        Chưa có đơn hàng nào
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Low Stock Alert */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-destructive" />
                Sản phẩm sắp hết hàng
              </CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/staff/products">Xem tất cả</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {lowStockProducts.length > 0 ? (
                  lowStockProducts.map((product) => (
                    <div key={product.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted transition-colors">
                      <div>
                        <p className="font-medium text-foreground">{product.name}</p>
                        <p className="text-sm text-muted-foreground">{product.category}</p>
                      </div>
                      <Badge variant="outline" className="text-destructive border-destructive font-semibold">
                        Còn {product.stock}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-4">
                    Tất cả sản phẩm đều còn đủ hàng
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
