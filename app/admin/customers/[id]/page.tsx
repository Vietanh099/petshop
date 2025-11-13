"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Mail, Phone, MapPin, Calendar, ShoppingBag, Loader2 } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"

interface CustomerData {
  customer: {
    id: string
    email: string
    fullName: string
    phone: string
    role: string
    avatar?: string
    isVerified: boolean
    isActive: boolean
    addresses: Array<{
      type: string
      fullName: string
      phone: string
      address: string
      ward: string
      district: string
      city: string
      isDefault: boolean
    }>
    defaultShippingAddress?: {
      address: string
      ward: string
      district: string
      city: string
    }
    loyaltyPoints: number
    lastLogin?: string
    createdAt: string
    updatedAt: string
  }
  statistics: {
    totalOrders: number
    totalSpent: number
    averageOrderValue: number
  }
  orders: Array<{
    id: string
    orderNumber: string
    date: string
    total: number
    status: string
    paymentStatus: string
    itemCount: number
  }>
}

const statusMap = {
  pending: { label: "Chờ xác nhận", color: "bg-yellow-500" },
  confirmed: { label: "Đã xác nhận", color: "bg-blue-500" },
  processing: { label: "Đang xử lý", color: "bg-blue-400" },
  shipping: { label: "Đang giao", color: "bg-purple-500" },
  delivered: { label: "Đã giao", color: "bg-green-500" },
  cancelled: { label: "Đã hủy", color: "bg-red-500" },
}

export default function AdminCustomerDetailPage() {
  const params = useParams()
  const [data, setData] = useState<CustomerData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCustomerData = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/customers/${params.id}`)

        if (!response.ok) {
          throw new Error('Failed to fetch customer data')
        }

        const result = await response.json()
        if (result.success) {
          setData(result.data)
        } else {
          throw new Error(result.message || 'Failed to load customer data')
        }
      } catch (err) {
        console.error('Error fetching customer:', err)
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchCustomerData()
    }
  }, [params.id])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/admin/customers">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Lỗi</h1>
            <p className="text-muted-foreground">{error || 'Không tìm thấy khách hàng'}</p>
          </div>
        </div>
      </div>
    )
  }

  const { customer, statistics, orders } = data

  // Format full address
  const fullAddress = customer.defaultShippingAddress
    ? `${customer.defaultShippingAddress.address}, ${customer.defaultShippingAddress.ward}, ${customer.defaultShippingAddress.district}, ${customer.defaultShippingAddress.city}`
    : customer.addresses.length > 0
    ? `${customer.addresses[0].address}, ${customer.addresses[0].ward}, ${customer.addresses[0].district}, ${customer.addresses[0].city}`
    : 'Chưa có địa chỉ'

  // Format join date
  const joinDate = new Date(customer.createdAt).toLocaleDateString('vi-VN')

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/customers">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">{customer.fullName}</h1>
          <p className="text-muted-foreground">Thông tin chi tiết khách hàng</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Customer Info */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Thông tin cá nhân</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{customer.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Số điện thoại</p>
                  <p className="font-medium">{customer.phone}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Địa chỉ</p>
                  <p className="font-medium">{fullAddress}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Ngày tham gia</p>
                  <p className="font-medium">{joinDate}</p>
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-sm text-muted-foreground mb-2">Trạng thái</p>
                <Badge variant={customer.isActive ? "success" : "destructive"}>
                  {customer.isActive ? "Hoạt động" : "Không hoạt động"}
                </Badge>
                {customer.isVerified && (
                  <Badge variant="outline" className="ml-2">
                    Đã xác thực
                  </Badge>
                )}
              </div>

              {customer.loyaltyPoints > 0 && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Điểm tích lũy</p>
                    <p className="text-xl font-bold text-foreground">{customer.loyaltyPoints.toLocaleString("vi-VN")}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Thống kê mua hàng</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Tổng đơn hàng</span>
                </div>
                <span className="text-2xl font-bold text-foreground">{statistics.totalOrders}</span>
              </div>

              <Separator />

              <div>
                <p className="text-sm text-muted-foreground mb-1">Tổng chi tiêu</p>
                <p className="text-2xl font-bold text-primary-foreground">
                  {statistics.totalSpent.toLocaleString("vi-VN")}đ
                </p>
              </div>

              {statistics.totalOrders > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Trung bình mỗi đơn</p>
                  <p className="text-lg font-semibold text-foreground">
                    {statistics.averageOrderValue.toLocaleString("vi-VN")}đ
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Order History */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Lịch sử đơn hàng ({orders.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {orders.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Mã đơn hàng</TableHead>
                      <TableHead>Ngày đặt</TableHead>
                      <TableHead>Tổng tiền</TableHead>
                      <TableHead>Trạng thái</TableHead>
                      <TableHead className="text-right">Thao tác</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.orderNumber}</TableCell>
                        <TableCell>{new Date(order.date).toLocaleDateString("vi-VN")}</TableCell>
                        <TableCell className="font-medium">{order.total.toLocaleString("vi-VN")}đ</TableCell>
                        <TableCell>
                          <Badge className={statusMap[order.status as keyof typeof statusMap]?.color || "bg-gray-500"}>
                            {statusMap[order.status as keyof typeof statusMap]?.label || order.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/admin/orders/${order.id}`}>Xem chi tiết</Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Khách hàng chưa có đơn hàng nào
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
