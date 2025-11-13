"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Package, MapPin, CreditCard, Truck, Loader2, AlertCircle } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { toast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth-context"

const statusMap = {
  pending: { label: "Chờ xác nhận", variant: "pending" as const, color: "bg-yellow-500" },
  confirmed: { label: "Đã xác nhận", variant: "confirmed" as const, color: "bg-blue-500" },
  processing: { label: "Đang xử lý", variant: "processing" as const, color: "bg-purple-500" },
  shipping: { label: "Đang giao", variant: "shipping" as const, color: "bg-orange-500" },
  delivered: { label: "Đã giao", variant: "delivered" as const, color: "bg-green-500" },
  cancelled: { label: "Đã hủy", variant: "cancelled" as const, color: "bg-red-500" },
}

const paymentMethodMap = {
  cod: "Thanh toán khi nhận hàng (COD)",
  bank_transfer: "Chuyển khoản ngân hàng",
  momo: "Ví MoMo",
  zalopay: "ZaloPay",
  vnpay: "VNPay",
}

const paymentStatusMap = {
  pending: { label: "Chờ thanh toán", color: "text-yellow-600" },
  paid: { label: "Đã thanh toán", color: "text-green-600" },
  failed: { label: "Thanh toán thất bại", color: "text-red-600" },
  refunded: { label: "Đã hoàn tiền", color: "text-blue-600" },
}

interface Order {
  _id: string
  id: string
  orderNumber: string
  customer: any
  items: Array<{
    product: string
    name: string
    price: number
    quantity: number
    image: string
  }>
  shippingAddress: {
    fullName: string
    phone: string
    address: string
    ward: string
    district: string
    city: string
  }
  pricing: {
    subtotal: number
    shippingFee: number
    discount: number
    tax: number
    total: number
  }
  payment: {
    method: string
    status: string
    transactionId?: string
    paidAt?: string
  }
  status: string
  notes?: string
  adminNotes?: string
  tracking: {
    carrier?: string
    trackingNumber?: string
  }
  statusHistory: Array<{
    status: string
    timestamp: string
    note?: string
  }>
  createdAt: string
  updatedAt: string
  deliveredAt?: string
  cancelledAt?: string
}

export default function OrderDetailPage() {
  const params = useParams<{ orderId: string }>()
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const orderId = params?.orderId as string

  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isCancelling, setIsCancelling] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login")
      return
    }

    const fetchOrder = async () => {
      try {
        const response = await fetch(`/api/orders/${orderId}`, {
          credentials: "include",
        })

        if (response.ok) {
          const result = await response.json()
          setOrder(result.data?.order || null)
        } else if (response.status === 404) {
          setError("Không tìm thấy đơn hàng")
        } else if (response.status === 403) {
          setError("Bạn không có quyền xem đơn hàng này")
        } else {
          setError("Không thể tải thông tin đơn hàng")
        }
      } catch (err) {
        console.error("Error fetching order:", err)
        setError("Lỗi kết nối")
      } finally {
        setIsLoading(false)
      }
    }

    if (orderId && user) {
      fetchOrder()
    }
  }, [orderId, user, authLoading, router])

  const handleCancelOrder = async () => {
    if (!window.confirm("Bạn có chắc muốn hủy đơn hàng này?")) {
      return
    }

    setIsCancelling(true)

    try {
      const response = await fetch(`/api/orders/${orderId}/cancel`, {
        method: "POST",
        credentials: "include",
      })

      if (response.ok) {
        toast({
          title: "Thành công",
          description: "Đơn hàng đã được hủy",
        })
        // Reload order data
        const result = await response.json()
        setOrder(result.data?.order || null)
      } else {
        const result = await response.json()
        toast({
          title: "Lỗi",
          description: result.error?.message || "Không thể hủy đơn hàng",
          variant: "destructive",
        })
      }
    } catch (err) {
      console.error("Cancel error:", err)
      toast({
        title: "Lỗi kết nối",
        description: "Không thể hủy đơn hàng",
        variant: "destructive",
      })
    } finally {
      setIsCancelling(false)
    }
  }

  if (authLoading || isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-3 text-muted-foreground">Đang tải...</span>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="text-center py-12">
            <AlertCircle className="h-12 w-12 mx-auto text-destructive mb-4" />
            <p className="text-lg font-medium mb-2">{error || "Không tìm thấy đơn hàng"}</p>
            <Button asChild>
              <Link href="/account">Quay lại tài khoản</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const statusInfo = statusMap[order.status as keyof typeof statusMap] || {
    label: order.status,
    variant: "secondary" as const,
    color: "bg-gray-500"
  }

  const canCancel = ["pending", "confirmed"].includes(order.status)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/account?tab=orders">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-foreground">Chi tiết đơn hàng</h1>
            <p className="text-muted-foreground">Đơn hàng #{order.orderNumber}</p>
          </div>
          <Badge variant={statusInfo.variant} className="text-base px-4 py-2">
            {statusInfo.label}
          </Badge>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Items */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" />
                  <CardTitle>Sản phẩm ({order.items.length})</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {order.items.map((item, index) => {
                  // Ensure we have a valid image URL
                  const imageUrl = item.image && item.image.trim() !== ''
                    ? item.image
                    : "/placeholder.svg";

                  return (
                    <div key={index}>
                      <div className="flex gap-4">
                        <div className="relative h-20 w-20 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                          <Image
                            src={imageUrl}
                            alt={item.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium line-clamp-2">{item.name}</h4>
                          <div className="flex items-center justify-between mt-2">
                            <p className="text-sm text-muted-foreground">
                              Số lượng: {item.quantity}
                            </p>
                            <p className="text-sm font-medium">
                              {(item.price * item.quantity).toLocaleString("vi-VN")}đ
                            </p>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {item.price.toLocaleString("vi-VN")}đ / sản phẩm
                          </p>
                        </div>
                      </div>
                      {index < order.items.length - 1 && <Separator className="mt-4" />}
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Shipping Address */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  <CardTitle>Địa chỉ giao hàng</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <p className="font-semibold">{order.shippingAddress.fullName}</p>
                  <p className="text-sm text-muted-foreground">{order.shippingAddress.phone}</p>
                </div>
                <p className="text-sm">
                  {order.shippingAddress.address}, {order.shippingAddress.ward},{" "}
                  {order.shippingAddress.district}, {order.shippingAddress.city}
                </p>
              </CardContent>
            </Card>

            {/* Tracking (if available) */}
            {order.tracking?.trackingNumber && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Truck className="h-5 w-5 text-primary" />
                    <CardTitle>Thông tin vận chuyển</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  {order.tracking.carrier && (
                    <div>
                      <p className="text-sm text-muted-foreground">Đơn vị vận chuyển</p>
                      <p className="font-medium">{order.tracking.carrier}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-muted-foreground">Mã vận đơn</p>
                    <p className="font-mono font-medium">{order.tracking.trackingNumber}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Customer Notes */}
            {order.notes && (
              <Card>
                <CardHeader>
                  <CardTitle>Ghi chú của bạn</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm">{order.notes}</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Pricing Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Tổng tiền</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tạm tính</span>
                  <span>{order.pricing.subtotal.toLocaleString("vi-VN")}đ</span>
                </div>
                {order.pricing.shippingFee > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Phí vận chuyển</span>
                    <span>{order.pricing.shippingFee.toLocaleString("vi-VN")}đ</span>
                  </div>
                )}
                {order.pricing.discount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Giảm giá</span>
                    <span>-{order.pricing.discount.toLocaleString("vi-VN")}đ</span>
                  </div>
                )}
                {order.pricing.tax > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Thuế</span>
                    <span>{order.pricing.tax.toLocaleString("vi-VN")}đ</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between bg-primary/10 dark:bg-primary/20 p-4 rounded-lg border-2 border-primary/50 dark:border-primary/60">
                  <span className="text-lg font-bold text-foreground">Tổng cộng</span>
                  <span className="text-2xl font-bold text-primary dark:text-primary">{order.pricing.total.toLocaleString("vi-VN")}đ</span>
                </div>
              </CardContent>
            </Card>

            {/* Payment Info */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-primary" />
                  <CardTitle>Thanh toán</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Phương thức</p>
                  <p className="font-medium">
                    {paymentMethodMap[order.payment.method as keyof typeof paymentMethodMap] || order.payment.method}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Trạng thái thanh toán</p>
                  <p className={`font-medium ${paymentStatusMap[order.payment.status as keyof typeof paymentStatusMap]?.color || "text-gray-600"}`}>
                    {paymentStatusMap[order.payment.status as keyof typeof paymentStatusMap]?.label || order.payment.status}
                  </p>
                  {order.payment.method === 'cod' && order.payment.status === 'pending' && (
                    <p className="text-xs text-muted-foreground mt-1">
                      💡 Vui lòng thanh toán khi nhận hàng
                    </p>
                  )}
                </div>
                {order.payment.transactionId && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Mã giao dịch</p>
                    <p className="font-mono text-sm">{order.payment.transactionId}</p>
                  </div>
                )}
                {order.payment.paidAt && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Thanh toán lúc</p>
                    <p className="text-sm">{new Date(order.payment.paidAt).toLocaleString("vi-VN")}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Order Timeline */}
            <Card>
              <CardHeader>
                <CardTitle>Lịch sử đơn hàng</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.statusHistory.map((history, index) => (
                    <div key={index} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className={`h-3 w-3 rounded-full ${statusMap[history.status as keyof typeof statusMap]?.color || "bg-gray-500"}`} />
                        {index < order.statusHistory.length - 1 && (
                          <div className="w-0.5 h-full bg-border mt-1" />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <p className="font-medium text-sm">
                          {statusMap[history.status as keyof typeof statusMap]?.label || history.status}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(history.timestamp).toLocaleString("vi-VN")}
                        </p>
                        {history.note && (
                          <p className="text-xs text-muted-foreground mt-1">{history.note}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            {canCancel && (
              <Card>
                <CardContent className="pt-6">
                  <Button
                    variant="destructive"
                    className="w-full"
                    onClick={handleCancelOrder}
                    disabled={isCancelling}
                  >
                    {isCancelling ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Đang hủy...
                      </>
                    ) : (
                      "Hủy đơn hàng"
                    )}
                  </Button>
                  <p className="text-xs text-center text-muted-foreground mt-2">
                    Chỉ có thể hủy đơn hàng khi chưa xử lý
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
