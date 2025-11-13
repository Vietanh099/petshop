"use client"

import { useMemo } from "react"
import { DollarSign, ShoppingCart, Package, Users, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StatsCards } from "@/components/dashboard/charts/StatsCards"
import { RevenueChart } from "@/components/dashboard/charts/RevenueChart"
import { OrdersChart } from "@/components/dashboard/charts/OrdersChart"
import { PaymentChart } from "@/components/dashboard/charts/PaymentChart"
import { CustomersChart } from "@/components/dashboard/charts/CustomersChart"
import { DateRangePicker } from "@/components/dashboard/filters/DateRangePicker"
import { QuickFilters } from "@/components/dashboard/filters/QuickFilters"
import { SmartInsights } from "@/components/dashboard/SmartInsights"
import { ThemeToggle } from "@/components/dashboard/theme/ThemeToggle"
import { useDashboardData } from "@/hooks/dashboard/useDashboardData"
import { useDashboardFilters } from "@/hooks/dashboard/useDashboardFilters"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { AlertCircle } from "lucide-react"

const statusMap = {
  pending: { label: "Chờ xác nhận", variant: "pending" as const },
  confirmed: { label: "Đã xác nhận", variant: "confirmed" as const },
  processing: { label: "Đang xử lý", variant: "processing" as const },
  shipping: { label: "Đang giao", variant: "shipping" as const },
  delivered: { label: "Đã giao", variant: "delivered" as const },
  cancelled: { label: "Đã hủy", variant: "cancelled" as const },
  refunded: { label: "Đã hoàn tiền", variant: "secondary" as const },
}

export default function AdminDashboardPage() {
  const { filters, updateDateRange, updateStatusFilter, updatePaymentMethodFilter, resetFilters } = useDashboardFilters()

  const { data, loading, error, lastUpdated, refresh } = useDashboardData(
    filters.dateRangePreset,
    filters.customStartDate,
    filters.customEndDate,
    {
      autoRefresh: true,
      refreshInterval: 60000, // 1 minute
    }
  )

  // Stats cards configuration
  const statsCards = useMemo(() => {
    if (!data.stats) return []

    return [
      {
        title: "Tổng doanh thu",
        value: data.stats.revenue.current,
        change: data.stats.revenue.change + " so với tháng trước",
        trend: data.stats.revenue.trend,
        icon: DollarSign,
        format: 'currency' as const,
        iconColor: "bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-400",
      },
      {
        title: "Đơn hàng",
        value: data.stats.orders.current,
        change: data.stats.orders.change + " so với tháng trước",
        trend: data.stats.orders.trend,
        icon: ShoppingCart,
        format: 'number' as const,
        iconColor: "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
      },
      {
        title: "Sản phẩm",
        value: data.stats.products.total,
        icon: Package,
        format: 'number' as const,
        iconColor: "bg-purple-100 text-purple-600 dark:bg-purple-950 dark:text-purple-400",
      },
      {
        title: "Khách hàng",
        value: data.stats.customers.total,
        icon: Users,
        format: 'number' as const,
        iconColor: "bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-400",
      },
    ]
  }, [data.stats])

  // Smart insights data
  const insightsData = useMemo(() => {
    if (!data.stats || !data.orderStats) return null

    return {
      revenueChange: parseFloat(data.stats.revenue.change || '0'),
      ordersChange: parseFloat(data.stats.orders.change || '0'),
      newCustomers: data.stats.customers.total,
      avgOrderValue: data.orderStats.summary.averageOrderValue,
      topProduct: 'Sữa mẹ cao cấp', // This should come from API
    }
  }, [data.stats, data.orderStats])

  // Export dashboard data
  const handleExportData = () => {
    if (!data.orderStats) return

    const csvData = [
      ['Dashboard Report', `Generated: ${new Date().toLocaleString('vi-VN')}`],
      [],
      ['Summary'],
      ['Total Orders', data.orderStats.summary.totalOrders],
      ['Total Revenue', data.orderStats.summary.totalRevenue],
      ['Average Order Value', data.orderStats.summary.averageOrderValue],
      [],
      ['Daily Revenue'],
      ['Date', 'Revenue', 'Orders'],
      ...data.orderStats.dailyRevenue.map(d => [d.date, d.revenue, d.orderCount]),
    ]

    const csv = csvData.map(row => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `dashboard-report-${new Date().toISOString().split('T')[0]}.csv`
    link.click()
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard Tổng quan</h1>
          <p className="text-muted-foreground">
            Theo dõi và phân tích hiệu suất kinh doanh
            {lastUpdated && (
              <span className="text-xs ml-2">
                • Cập nhật: {lastUpdated.toLocaleTimeString('vi-VN')}
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportData}
            disabled={!data.orderStats}
          >
            <Download className="h-4 w-4 mr-2" />
            Xuất báo cáo
          </Button>
          <ThemeToggle />
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <DateRangePicker
          value={filters.dateRangePreset}
          customStartDate={filters.customStartDate}
          customEndDate={filters.customEndDate}
          onChange={updateDateRange}
          onRefresh={refresh}
          refreshing={loading}
        />
      </div>

      {/* Quick Filters */}
      <QuickFilters
        statusFilter={filters.statusFilter}
        paymentMethodFilter={filters.paymentMethodFilter}
        onStatusChange={updateStatusFilter}
        onPaymentMethodChange={updatePaymentMethodFilter}
        onClear={resetFilters}
      />

      {/* Error State */}
      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <p>{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      <StatsCards stats={statsCards} loading={loading} />

      {/* Charts Grid - Row 1 */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Revenue Chart - Takes 2 columns */}
        <div className="lg:col-span-2">
          <RevenueChart
            data={data.orderStats?.dailyRevenue || []}
            loading={loading}
            onRefresh={refresh}
            showBrush={true}
            showOrderCount={true}
          />
        </div>

        {/* Smart Insights */}
        <div>
          {insightsData && <SmartInsights stats={insightsData} />}
        </div>
      </div>

      {/* Charts Grid - Row 2 */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Orders Chart */}
        <OrdersChart
          data={data.orderStats?.ordersByStatus || []}
          loading={loading}
          onRefresh={refresh}
          onStatusClick={(status) => {
            console.log('Status clicked:', status)
            // Navigate to orders page with filter
          }}
        />

        {/* Payment Chart */}
        <PaymentChart
          data={data.orderStats?.ordersByPaymentMethod || []}
          loading={loading}
          onRefresh={refresh}
          onMethodClick={(method) => {
            console.log('Payment method clicked:', method)
            // Navigate to orders page with filter
          }}
        />
      </div>

      {/* Charts Grid - Row 3 */}
      <div className="grid gap-6 lg:grid-cols-1">
        {/* Top Customers */}
        <CustomersChart
          data={data.orderStats?.topCustomers || []}
          loading={loading}
          onRefresh={refresh}
          onCustomerClick={(customerId) => {
            console.log('Customer clicked:', customerId)
            // Navigate to customer detail page
            window.location.href = `/admin/customers/${customerId}`
          }}
          limit={10}
        />
      </div>

      {/* Recent Orders & Low Stock */}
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
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8">
                      <div className="flex items-center justify-center">
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                      </div>
                    </TableCell>
                  </TableRow>
                ) : data.recentOrders.length > 0 ? (
                  data.recentOrders.map((order) => (
                    <TableRow
                      key={order.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => window.location.href = `/admin/orders/${order.id}`}
                    >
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
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                </div>
              ) : data.lowStockProducts.length > 0 ? (
                data.lowStockProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                    onClick={() => window.location.href = `/admin/products/${product.id}/edit`}
                  >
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
                <p className="text-center text-muted-foreground py-8">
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
