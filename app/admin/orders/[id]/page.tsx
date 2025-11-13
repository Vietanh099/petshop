"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Package, User, MapPin, CreditCard, Printer, Loader2 } from "lucide-react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import Image from "next/image"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { vi } from "date-fns/locale"

interface Order {
  id: string
  orderNumber: string
  customer: {
    _id?: string
    fullName: string
    email: string
    phone: string
  }
  items: Array<{
    name: string
    price: number
    quantity: number
    image: string
  }>
  totalItems: number
  pricing: {
    subtotal: number
    shippingFee: number
    discount: number
    tax: number
    total: number
  }
  shippingAddress: {
    fullName: string
    phone: string
    address: string
    ward: string
    district: string
    city: string
  }
  payment: {
    method: string
    status: string
    transactionId?: string
    paidAt?: string
  }
  status: string
  notes?: string
  createdAt: string
  updatedAt: string
}

const statusMap = {
  pending: { label: "Chờ xác nhận", variant: "pending" as const },
  confirmed: { label: "Đã xác nhận", variant: "confirmed" as const },
  processing: { label: "Đang xử lý", variant: "processing" as const },
  shipping: { label: "Đang giao", variant: "shipping" as const },
  delivered: { label: "Đã giao", variant: "delivered" as const },
  cancelled: { label: "Đã hủy", variant: "cancelled" as const },
}

// Valid status transitions - must match API logic
const validTransitions: Record<string, string[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipping', 'cancelled'],
  shipping: ['delivered', 'cancelled'],
  delivered: [], // Cannot change from delivered
  cancelled: [] // Cannot change from cancelled
}

const paymentStatusMap = {
  pending: { label: "Chờ thanh toán", color: "text-yellow-600", variant: "outline" as const },
  paid: { label: "Đã thanh toán", color: "text-green-600", variant: "outline" as const },
  failed: { label: "Thất bại", color: "text-red-600", variant: "outline" as const },
  refunded: { label: "Hoàn tiền", color: "text-blue-600", variant: "outline" as const },
}

const paymentMethodMap: Record<string, string> = {
  cod: 'COD - Thanh toán khi nhận hàng',
  bank_transfer: 'Chuyển khoản ngân hàng',
  momo: 'Ví MoMo',
  zalopay: 'Ví ZaloPay',
  vnpay: 'VNPay',
}

export default function AdminOrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    if (params.id) {
      fetchOrder()
    }
  }, [params.id])

  const fetchOrder = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/orders/${params.id}`, {
        credentials: 'include'
      })

      if (response.ok) {
        const data = await response.json()
        setOrder(data.data.order)
      } else {
        toast({
          title: "Lỗi",
          description: "Không thể tải thông tin đơn hàng",
          variant: "destructive",
        })
        router.push('/admin/orders')
      }
    } catch (error) {
      console.error('Failed to fetch order:', error)
      toast({
        title: "Lỗi",
        description: "Có lỗi xảy ra khi tải đơn hàng",
        variant: "destructive",
      })
      router.push('/admin/orders')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (newStatus: string) => {
    if (!order) return

    setUpdating(true)
    try {
      const response = await fetch(`/api/orders/${params.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ status: newStatus }),
      })

      if (response.ok) {
        const data = await response.json()
        setOrder(data.data.order)
        toast({
          title: "Thành công",
          description: `Đã cập nhật trạng thái đơn hàng thành "${statusMap[newStatus as keyof typeof statusMap].label}"`,
        })
      } else {
        const error = await response.json()

        // Use the error message from API (already in Vietnamese)
        toast({
          title: "Không thể cập nhật trạng thái",
          description: error.message || "Có lỗi xảy ra khi cập nhật trạng thái đơn hàng",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Failed to update status:', error)
      toast({
        title: "Lỗi",
        description: "Có lỗi xảy ra khi cập nhật trạng thái",
        variant: "destructive",
      })
    } finally {
      setUpdating(false)
    }
  }

  const handlePaymentStatusChange = async (newPaymentStatus: string) => {
    if (!order) return

    setUpdating(true)
    try {
      const response = await fetch(`/api/orders/${params.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ paymentStatus: newPaymentStatus }),
      })

      if (response.ok) {
        const data = await response.json()
        setOrder(data.data.order)
        toast({
          title: "Thành công",
          description: `Đã cập nhật trạng thái thanh toán thành "${paymentStatusMap[newPaymentStatus as keyof typeof paymentStatusMap].label}"`,
        })
      } else {
        const error = await response.json()
        toast({
          title: "Không thể cập nhật trạng thái thanh toán",
          description: error.message || "Có lỗi xảy ra khi cập nhật trạng thái thanh toán",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Failed to update payment status:', error)
      toast({
        title: "Lỗi",
        description: "Có lỗi xảy ra khi cập nhật trạng thái thanh toán",
        variant: "destructive",
      })
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Không tìm thấy đơn hàng</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/admin/orders">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Chi tiết đơn hàng #{params.id}</h1>
            <p className="text-muted-foreground">
              Ngày đặt: {order.createdAt && !isNaN(new Date(order.createdAt).getTime())
                ? format(new Date(order.createdAt), "dd/MM/yyyy", { locale: vi })
                : 'N/A'}
            </p>
          </div>
        </div>
        <Button variant="outline">
          <Printer className="h-4 w-4 mr-2" />
          In đơn hàng
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Order Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Status */}
          <Card>
            <CardHeader>
              <CardTitle>Trạng thái đơn hàng</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Trạng thái hiện tại</p>
                    <Badge variant={statusMap[order.status as keyof typeof statusMap].variant}>
                      {statusMap[order.status as keyof typeof statusMap].label}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <Select value={order.status} onValueChange={handleStatusChange} disabled={updating}>
                      <SelectTrigger className="w-48">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending" disabled={!validTransitions[order.status]?.includes('pending') && order.status !== 'pending'}>
                          Chờ xác nhận
                        </SelectItem>
                        <SelectItem value="confirmed" disabled={!validTransitions[order.status]?.includes('confirmed') && order.status !== 'confirmed'}>
                          Đã xác nhận
                        </SelectItem>
                        <SelectItem value="processing" disabled={!validTransitions[order.status]?.includes('processing') && order.status !== 'processing'}>
                          Đang xử lý
                        </SelectItem>
                        <SelectItem value="shipping" disabled={!validTransitions[order.status]?.includes('shipping') && order.status !== 'shipping'}>
                          Đang giao
                        </SelectItem>
                        <SelectItem value="delivered" disabled={!validTransitions[order.status]?.includes('delivered') && order.status !== 'delivered'}>
                          Đã giao
                        </SelectItem>
                        <SelectItem value="cancelled" disabled={!validTransitions[order.status]?.includes('cancelled') && order.status !== 'cancelled'}>
                          Đã hủy
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    {validTransitions[order.status]?.length > 0 && (
                      <p className="text-xs text-muted-foreground">
                        Có thể chuyển sang: {validTransitions[order.status].map(s => statusMap[s as keyof typeof statusMap].label).join(', ')}
                      </p>
                    )}
                    {validTransitions[order.status]?.length === 0 && (
                      <p className="text-xs text-amber-600 dark:text-amber-400">
                        Không thể thay đổi trạng thái này
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Sản phẩm đã đặt
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <div key={item.id || `item-${index}`} className="flex gap-4">
                    <div className="relative h-20 w-20 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                      <Image src={item.image || "/placeholder.svg"} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{item.name}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {item.quantity} x {item.price.toLocaleString("vi-VN")}đ
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-foreground">
                        {(item.price * item.quantity).toLocaleString("vi-VN")}đ
                      </p>
                    </div>
                  </div>
                ))}

                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tạm tính</span>
                    <span className="font-medium">{order.pricing.subtotal.toLocaleString("vi-VN")}đ</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Phí vận chuyển</span>
                    <span className="font-medium text-secondary-foreground">Miễn phí</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between bg-primary/20 dark:bg-primary/30 p-4 rounded-lg border-2 border-primary/30 dark:border-primary/40">
                    <span className="text-lg font-bold text-foreground">Tổng cộng</span>
                    <span className="text-2xl font-bold text-primary-foreground">
                      {order.pricing.total.toLocaleString("vi-VN")}đ
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Customer Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Thông tin khách hàng
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Họ tên</p>
                <p className="font-medium">{order.customer?.fullName || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Email</p>
                <p className="font-medium">{order.customer?.email || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Số điện thoại</p>
                <p className="font-medium">{order.customer?.phone || 'N/A'}</p>
              </div>
              {order.customer?.email && (
                <Button variant="outline" className="w-full bg-transparent" asChild>
                  <Link href={`/admin/customers/${order.customer.email}`}>Xem hồ sơ khách hàng</Link>
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Shipping Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Địa chỉ giao hàng
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="font-medium">{order.shippingAddress.address}</p>
              <p className="text-sm text-muted-foreground">{order.shippingAddress.district}</p>
              <p className="text-sm text-muted-foreground">{order.shippingAddress.city}</p>
              {order.notes && (
                <>
                  <Separator className="my-3" />
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Ghi chú</p>
                    <p className="text-sm">{order.notes}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Payment Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Thanh toán
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Phương thức</p>
                <p className="font-medium">
                  {paymentMethodMap[order.payment.method] || order.payment.method}
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Trạng thái thanh toán</p>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={paymentStatusMap[order.payment.status as keyof typeof paymentStatusMap]?.variant}
                    className={`${paymentStatusMap[order.payment.status as keyof typeof paymentStatusMap]?.color} border-current`}
                  >
                    {paymentStatusMap[order.payment.status as keyof typeof paymentStatusMap]?.label}
                  </Badge>
                  {order.payment.method === 'cod' && order.payment.status === 'paid' && (
                    <span className="text-xs text-muted-foreground">(Tự động)</span>
                  )}
                </div>

                {/* Payment Status Selector */}
                <Select
                  value={order.payment.status}
                  onValueChange={handlePaymentStatusChange}
                  disabled={updating || order.status === 'cancelled'}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Chờ thanh toán</SelectItem>
                    <SelectItem value="paid">Đã thanh toán</SelectItem>
                    <SelectItem value="failed">Thất bại</SelectItem>
                    <SelectItem value="refunded">Hoàn tiền</SelectItem>
                  </SelectContent>
                </Select>

                {order.payment.method === 'cod' && order.payment.status === 'pending' && (
                  <p className="text-xs text-amber-600 dark:text-amber-400">
                    💡 Sẽ tự động chuyển sang "Đã thanh toán" khi đơn hàng được giao
                  </p>
                )}
              </div>

              {/* Transaction ID */}
              {order.payment.transactionId && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Mã giao dịch</p>
                  <p className="font-mono text-sm bg-muted px-2 py-1 rounded">
                    {order.payment.transactionId}
                  </p>
                </div>
              )}

              {/* Paid At */}
              {order.payment.paidAt && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Thanh toán lúc</p>
                  <p className="text-sm">
                    {format(new Date(order.payment.paidAt), "dd/MM/yyyy HH:mm", { locale: vi })}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
