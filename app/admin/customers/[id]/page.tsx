"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Mail, Phone, MapPin, Calendar, ShoppingBag } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"

// Mock data
const mockCustomer = {
  id: "1",
  name: "Nguyễn Văn A",
  email: "nguyenvana@email.com",
  phone: "0912345678",
  address: "123 Đường ABC, Phường XYZ, Quận 1, TP. Hồ Chí Minh",
  joinDate: "01/01/2024",
  status: "active",
  totalOrders: 12,
  totalSpent: 15250000,
  orders: [
    { id: "DH12345678", date: "15/10/2024", total: 1250000, status: "delivered" },
    { id: "DH12345679", date: "10/10/2024", total: 625000, status: "shipping" },
    { id: "DH12345680", date: "05/10/2024", total: 890000, status: "delivered" },
    { id: "DH12345681", date: "28/09/2024", total: 445000, status: "delivered" },
    { id: "DH12345682", date: "20/09/2024", total: 1580000, status: "delivered" },
  ],
}

const statusMap = {
  pending: { label: "Chờ xác nhận", color: "bg-yellow-500" },
  confirmed: { label: "Đã xác nhận", color: "bg-blue-500" },
  shipping: { label: "Đang giao", color: "bg-purple-500" },
  delivered: { label: "Đã giao", color: "bg-green-500" },
  cancelled: { label: "Đã hủy", color: "bg-red-500" },
}

export default function AdminCustomerDetailPage() {
  const params = useParams()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/customers">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">{mockCustomer.name}</h1>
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
                  <p className="font-medium">{mockCustomer.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Số điện thoại</p>
                  <p className="font-medium">{mockCustomer.phone}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Địa chỉ</p>
                  <p className="font-medium">{mockCustomer.address}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Ngày tham gia</p>
                  <p className="font-medium">{mockCustomer.joinDate}</p>
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-sm text-muted-foreground mb-2">Trạng thái</p>
                <Badge variant="success">Hoạt động</Badge>
              </div>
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
                <span className="text-2xl font-bold text-foreground">{mockCustomer.totalOrders}</span>
              </div>

              <Separator />

              <div>
                <p className="text-sm text-muted-foreground mb-1">Tổng chi tiêu</p>
                <p className="text-2xl font-bold text-primary-foreground">
                  {mockCustomer.totalSpent.toLocaleString("vi-VN")}đ
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-1">Trung bình mỗi đơn</p>
                <p className="text-lg font-semibold text-foreground">
                  {Math.round(mockCustomer.totalSpent / mockCustomer.totalOrders).toLocaleString("vi-VN")}đ
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order History */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Lịch sử đơn hàng</CardTitle>
            </CardHeader>
            <CardContent>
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
                  {mockCustomer.orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.id}</TableCell>
                      <TableCell>{order.date}</TableCell>
                      <TableCell className="font-medium">{order.total.toLocaleString("vi-VN")}đ</TableCell>
                      <TableCell>
                        <Badge className={statusMap[order.status as keyof typeof statusMap].color}>
                          {statusMap[order.status as keyof typeof statusMap].label}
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
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
