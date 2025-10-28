"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, ShoppingCart, Users, AlertCircle, Loader2 } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Button } from "@/components/ui/button"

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
      title: "Đơn hàng chờ xử lý",
      value: stats?.orders.pending.toString() || '0',
      description: "Cần xác nhận",
      icon: ShoppingCart,
      href: "/staff/orders?status=pending",
    },
    {
      title: "Đơn đang xử lý",
      value: stats?.orders.processing.toString() || '0',
      description: "Đang chuẩn bị",
      icon: Package,
      href: "/staff/orders?status=processing",
    },
    {
      title: "Tổng đơn hàng",
      value: stats?.orders.total.toString() || '0',
      description: "Tất cả đơn hàng",
      icon: ShoppingCart,
      href: "/staff/orders",
    },
    {
      title: "Khách hàng",
      value: stats?.customers.total.toString() || '0',
      description: "Tổng số khách hàng",
      icon: Users,
      href: "/staff/customers",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Bảng điều khiển nhân viên</h1>
        <p className="text-muted-foreground">Quản lý đơn hàng và hỗ trợ khách hàng</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsConfig.map((stat) => {
          const Icon = stat.icon
          return (
            <Link key={stat.title} href={stat.href}>
              <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                  <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
                </CardContent>
              </Card>
            </Link>
          )
        })}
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
                        <Link href={`/staff/orders/${order.id}`} className="hover:underline">
                          {order.orderNumber}
                        </Link>
                      </TableCell>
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
