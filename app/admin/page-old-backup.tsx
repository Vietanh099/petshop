"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, ShoppingCart, Users, TrendingUp, DollarSign, AlertCircle, Loader2 } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"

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
  revenue: {
    current: number
    change: string
    trend: 'up' | 'down'
  }
  orders: {
    current: number
    change: string
    trend: 'up' | 'down'
  }
  products: {
    total: number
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

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [lowStockProducts, setLowStockProducts] = useState<LowStockProduct[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      // Fetch all dashboard data in parallel
      const [statsRes, ordersRes, lowStockRes] = await Promise.all([
        fetch('/api/dashboard/stats', { credentials: 'include' }),
        fetch('/api/dashboard/recent-orders?limit=5', { credentials: 'include' }),
        fetch('/api/dashboard/low-stock?threshold=10&limit=5', { credentials: 'include' }),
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
      title: "Tổng doanh thu",
      value: stats?.revenue.current.toLocaleString('vi-VN') + 'đ',
      change: stats?.revenue.change,
      icon: DollarSign,
      trend: stats?.revenue.trend,
    },
    {
      title: "Đơn hàng",
      value: stats?.orders.current.toString(),
      change: stats?.orders.change,
      icon: ShoppingCart,
      trend: stats?.orders.trend,
    },
    {
      title: "Sản phẩm",
      value: stats?.products.total.toString(),
      change: "",
      icon: Package,
      trend: "up",
    },
    {
      title: "Khách hàng",
      value: stats?.customers.total.toString(),
      change: "",
      icon: Users,
      trend: "up",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Tổng quan</h1>
        <p className="text-muted-foreground">Chào mừng trở lại! Đây là tổng quan về cửa hàng của bạn.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsConfig.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stat.value || '0'}</div>
                {stat.change && (
                  <p className="text-xs text-secondary-foreground flex items-center gap-1 mt-1">
                    <TrendingUp className="h-3 w-3" />
                    {stat.change} so với tháng trước
                  </p>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle>Đơn hàng gần đây</CardTitle>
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
                      <TableCell className="font-medium">{order.orderNumber}</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell>{order.total.toLocaleString("vi-VN")}đ</TableCell>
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
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Sản phẩm sắp hết hàng
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {lowStockProducts.length > 0 ? (
                lowStockProducts.map((product) => (
                  <div key={product.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-foreground">{product.name}</p>
                      <p className="text-sm text-muted-foreground">{product.category}</p>
                    </div>
                    <Badge variant="outline" className="text-destructive border-destructive">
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
  )
}
