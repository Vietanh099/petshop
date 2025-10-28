"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { CreditCard, Wallet, Building2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Image from "next/image"

const checkoutSchema = z.object({
  fullName: z.string().min(2, "Họ tên phải có ít nhất 2 ký tự"),
  phone: z.string().regex(/^[0-9]{10,11}$/, "Số điện thoại không hợp lệ (10-11 số)"),
  email: z.string().email("Email không hợp lệ"),
  address: z.string().min(10, "Địa chỉ phải có ít nhất 10 ký tự"),
  ward: z.string().min(2, "Vui lòng nhập phường/xã"),
  district: z.string().min(2, "Vui lòng chọn quận/huyện"),
  city: z.string().min(2, "Vui lòng chọn tỉnh/thành phố"),
  note: z.string().optional(),
  paymentMethod: z.enum(["cod", "bank_transfer", "momo"]),
})

type CheckoutFormData = z.infer<typeof checkoutSchema>

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart()
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      address: "",
      ward: "",
      district: "",
      city: "",
      note: "",
      paymentMethod: "cod",
    },
  })

  // Pre-fill form with user data when user is loaded
  useEffect(() => {
    if (user) {
      form.setValue("fullName", user.fullName || "")
      form.setValue("email", user.email || "")
      form.setValue("phone", user.phone || "")
    }
  }, [user, form])

  const onSubmit = async (data: CheckoutFormData) => {
    setIsSubmitting(true)

    try {
      // Check if user is logged in
      if (!user) {
        toast({
          title: "Vui lòng đăng nhập",
          description: "Bạn cần đăng nhập để đặt hàng",
          variant: "destructive",
        })
        setIsSubmitting(false)
        router.push("/auth/login")
        return
      }

      // Validate cart has items
      if (items.length === 0) {
        toast({
          title: "Giỏ hàng trống",
          description: "Vui lòng thêm sản phẩm vào giỏ hàng trước khi đặt hàng",
          variant: "destructive",
        })
        setIsSubmitting(false)
        router.push("/products")
        return
      }

      // Prepare order data matching API schema
      const orderData = {
        shippingAddress: {
          fullName: data.fullName,
          phone: data.phone,
          address: data.address,
          ward: data.ward,
          district: data.district,
          city: data.city,
        },
        paymentMethod: data.paymentMethod,
        notes: data.note || "",
        useCartItems: false, // We'll send items manually from localStorage cart
        items: items.map(item => ({
          productId: item.id,
          quantity: item.quantity
        }))
      }

      console.log("Submitting order data:", orderData)

      // Call the API to create order
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // Include auth cookies
        body: JSON.stringify(orderData),
      })

      // Handle non-JSON responses (e.g., 500 errors with HTML)
      let result
      const contentType = response.headers.get("content-type")

      if (contentType && contentType.includes("application/json")) {
        result = await response.json()
      } else {
        // Response is not JSON (probably HTML error page)
        const text = await response.text()
        console.error("Non-JSON response:", text)
        throw new Error(`Server error (${response.status}): Response is not JSON. Check server logs.`)
      }

      if (!response.ok) {
        console.error("API Error Response:", result)
        throw new Error(result.message || "Đặt hàng thất bại")
      }

      if (result.success && result.data?.order) {
        // Clear cart after successful order
        clearCart()

        // Redirect to success page with order number
        const orderNumber = result.data.order.orderNumber
        router.push(`/checkout/success?orderNumber=${orderNumber}`)

        toast({
          title: "Đặt hàng thành công!",
          description: `Mã đơn hàng: ${orderNumber}`,
        })
      } else {
        throw new Error("Không nhận được thông tin đơn hàng")
      }
    } catch (error) {
      console.error("Order submission error:", error)
      toast({
        title: "Đặt hàng thất bại",
        description: error instanceof Error ? error.message : "Có lỗi xảy ra. Vui lòng thử lại.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    if (items.length === 0) {
      router.push("/cart")
    }
  }, [items.length, router])

  // Redirect if not logged in
  useEffect(() => {
    if (!user && !authLoading) {
      toast({
        title: "Vui lòng đăng nhập",
        description: "Bạn cần đăng nhập để tiếp tục đặt hàng",
        variant: "destructive",
      })
      router.push("/auth/login")
    }
  }, [user, authLoading, router, toast])

  if (items.length === 0) {
    return null
  }

  // Show loading while checking auth
  if (authLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Đang kiểm tra đăng nhập...</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-foreground mb-8">Thanh toán</h1>

      <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Shipping Information */}
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Thông tin giao hàng</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Họ và tên *</FormLabel>
                          <FormControl>
                            <Input placeholder="Nguyễn Văn A" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Số điện thoại *</FormLabel>
                            <FormControl>
                              <Input placeholder="0912345678" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email *</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="email@example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Địa chỉ *</FormLabel>
                          <FormControl>
                            <Input placeholder="Số nhà, tên đường" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid md:grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="city"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tỉnh/Thành phố *</FormLabel>
                            <FormControl>
                              <Input placeholder="Hà Nội" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="district"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Quận/Huyện *</FormLabel>
                            <FormControl>
                              <Input placeholder="Cầu Giấy" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="ward"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phường/Xã *</FormLabel>
                            <FormControl>
                              <Input placeholder="Dịch Vọng" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="note"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Ghi chú (tùy chọn)</FormLabel>
                          <FormControl>
                            <Input placeholder="Ghi chú về đơn hàng" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                {/* Payment Method */}
                <Card>
                  <CardHeader>
                    <CardTitle>Phương thức thanh toán</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <FormField
                      control={form.control}
                      name="paymentMethod"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="space-y-3">
                              <div className="flex items-center space-x-3 border border-border rounded-lg p-4 hover:bg-muted/50 cursor-pointer">
                                <RadioGroupItem value="cod" id="cod" />
                                <Label htmlFor="cod" className="flex items-center gap-3 cursor-pointer flex-1">
                                  <Wallet className="h-5 w-5 text-primary-foreground" />
                                  <div>
                                    <p className="font-medium">Thanh toán khi nhận hàng (COD)</p>
                                    <p className="text-sm text-muted-foreground">
                                      Thanh toán bằng tiền mặt khi nhận hàng
                                    </p>
                                  </div>
                                </Label>
                              </div>

                              <div className="flex items-center space-x-3 border border-border rounded-lg p-4 hover:bg-muted/50 cursor-pointer">
                                <RadioGroupItem value="bank_transfer" id="bank_transfer" />
                                <Label htmlFor="bank_transfer" className="flex items-center gap-3 cursor-pointer flex-1">
                                  <Building2 className="h-5 w-5 text-primary-foreground" />
                                  <div>
                                    <p className="font-medium">Chuyển khoản ngân hàng</p>
                                    <p className="text-sm text-muted-foreground">
                                      Chuyển khoản qua tài khoản ngân hàng
                                    </p>
                                  </div>
                                </Label>
                              </div>

                              <div className="flex items-center space-x-3 border border-border rounded-lg p-4 hover:bg-muted/50 cursor-pointer">
                                <RadioGroupItem value="momo" id="momo" />
                                <Label htmlFor="momo" className="flex items-center gap-3 cursor-pointer flex-1">
                                  <CreditCard className="h-5 w-5 text-primary-foreground" />
                                  <div>
                                    <p className="font-medium">Ví điện tử MoMo</p>
                                    <p className="text-sm text-muted-foreground">Thanh toán qua ví MoMo</p>
                                  </div>
                                </Label>
                              </div>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <Card className="sticky top-24">
                  <CardHeader>
                    <CardTitle>Đơn hàng của bạn</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {items.map((item) => (
                        <div key={item.id} className="flex gap-3">
                          <div className="relative h-16 w-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                            <Image
                              src={item.image || "/placeholder.svg"}
                              alt={item.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium line-clamp-2">{item.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {item.quantity} x {item.price.toLocaleString("vi-VN")}đ
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Tạm tính</span>
                        <span className="font-medium">{totalPrice.toLocaleString("vi-VN")}đ</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Phí vận chuyển</span>
                        <span className="font-medium text-secondary-foreground">Miễn phí</span>
                      </div>
                    </div>

                    <Separator />

                    <div className="flex justify-between">
                      <span className="font-semibold">Tổng cộng</span>
                      <span className="text-xl font-bold text-primary-foreground">
                        {totalPrice.toLocaleString("vi-VN")}đ
                      </span>
                    </div>

                    <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                      {isSubmitting ? "Đang xử lý..." : "Đặt hàng"}
                    </Button>

                    <p className="text-xs text-muted-foreground text-center">
                      Bằng cách đặt hàng, bạn đồng ý với{" "}
                      <a href="/terms" className="underline">
                        Điều khoản dịch vụ
                      </a>{" "}
                      của chúng tôi
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </form>
      </Form>
    </div>
  )
}
