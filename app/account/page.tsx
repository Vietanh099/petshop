"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Package, LogOut, ChevronRight, Loader2, Heart, Trash2, ShoppingCart, Key } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState, Suspense } from "react"
import Image from "next/image"
import { useAuth } from "@/lib/auth-context"
import { useOrders } from "@/lib/hooks/use-orders"
import { useWishlist } from "@/lib/hooks/use-wishlist"
import { useCart } from "@/lib/cart-context"
import { toast } from "@/hooks/use-toast"

const statusMap = {
  pending: { label: "Chờ xác nhận", variant: "pending" as const },
  confirmed: { label: "Đã xác nhận", variant: "confirmed" as const },
  processing: { label: "Đang xử lý", variant: "processing" as const },
  shipping: { label: "Đang giao", variant: "shipping" as const },
  delivered: { label: "Đã giao", variant: "delivered" as const },
  cancelled: { label: "Đã hủy", variant: "cancelled" as const },
}

// Separate component for content that uses useSearchParams
function AccountContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, logout, isLoading } = useAuth()
  const { orders, isLoading: ordersLoading, error: ordersError } = useOrders()
  const { wishlist, isLoading: wishlistLoading, error: wishlistError, removeFromWishlist } = useWishlist()
  const { addItem } = useCart()

  // Get tab from URL query parameter, default to "orders"
  const tabFromUrl = searchParams.get("tab") || "orders"
  const [activeTab, setActiveTab] = useState(tabFromUrl)

  useEffect(() => {
    // Only redirect if we've finished loading and confirmed no user
    // Middleware already protects this route, so this is just a fallback
    if (!isLoading && !user) {
      const timer = setTimeout(() => {
        router.push("/auth/login")
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [user, isLoading, router])

  // Update active tab when URL changes
  useEffect(() => {
    const tab = searchParams.get("tab")
    if (tab && ["orders", "wishlist", "profile"].includes(tab)) {
      setActiveTab(tab)
    }
  }, [searchParams])

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  const handleRemoveFromWishlist = async (productId: string, productName: string) => {
    const success = await removeFromWishlist(productId)
    if (success) {
      toast({
        title: "Đã xóa khỏi danh sách yêu thích",
        description: productName,
      })
    } else {
      toast({
        title: "Lỗi",
        description: "Không thể xóa sản phẩm",
        variant: "destructive",
      })
    }
  }

  const handleAddToCart = (product: any) => {
    addItem({
      id: product._id,
      name: product.name,
      price: product.price,
      image: product.images?.[0]?.url || "/placeholder.svg",
      category: "Sản phẩm"
    })
    toast({
      title: "Đã thêm vào giỏ hàng",
      description: product.name,
    })
  }

  // Change password state
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false)
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({})

  const handleChangePassword = async () => {
    setPasswordErrors({})

    // Client-side validation
    if (!passwordData.currentPassword) {
      setPasswordErrors({ currentPassword: "Vui lòng nhập mật khẩu hiện tại" })
      return
    }
    if (!passwordData.newPassword) {
      setPasswordErrors({ newPassword: "Vui lòng nhập mật khẩu mới" })
      return
    }
    if (passwordData.newPassword.length < 8) {
      setPasswordErrors({ newPassword: "Mật khẩu mới phải có ít nhất 8 ký tự" })
      return
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordErrors({ confirmPassword: "Mật khẩu xác nhận không khớp" })
      return
    }
    if (passwordData.currentPassword === passwordData.newPassword) {
      setPasswordErrors({ newPassword: "Mật khẩu mới phải khác mật khẩu hiện tại" })
      return
    }

    setIsChangingPassword(true)

    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(passwordData),
      })

      const result = await response.json()

      if (response.ok) {
        toast({
          title: "Thành công",
          description: "Mật khẩu đã được thay đổi",
        })
        setIsChangePasswordOpen(false)
        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        })
      } else {
        // Handle validation errors
        if (response.status === 422 && result.error?.details) {
          const errors: Record<string, string> = {}
          result.error.details.forEach((err: any) => {
            const field = err.path[0]
            errors[field] = err.message
          })
          setPasswordErrors(errors)
        } else if (result.error?.code === "INVALID_CURRENT_PASSWORD") {
          setPasswordErrors({ currentPassword: "Mật khẩu hiện tại không đúng" })
        } else {
          toast({
            title: "Lỗi",
            description: result.error?.message || "Không thể thay đổi mật khẩu",
            variant: "destructive",
          })
        }
      }
    } catch (error) {
      console.error("Change password error:", error)
      toast({
        title: "Lỗi kết nối",
        description: "Không thể thay đổi mật khẩu",
        variant: "destructive",
      })
    } finally {
      setIsChangingPassword(false)
    }
  }

  if (isLoading || !user) {
    return null
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold">
                    {user.fullName?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{user.fullName}</CardTitle>
                    <CardDescription className="text-xs">{user.email}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-center pb-3">
                  <p className="text-sm text-muted-foreground">
                    Sử dụng các tab bên dưới để xem thông tin của bạn
                  </p>
                </div>
                <Separator />
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted transition-colors text-destructive w-full"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="text-sm font-medium">Đăng xuất</span>
                </button>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="orders">Đơn hàng</TabsTrigger>
                <TabsTrigger value="wishlist">Yêu thích</TabsTrigger>
                <TabsTrigger value="profile">Thông tin</TabsTrigger>
              </TabsList>

              <TabsContent value="orders" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-foreground">Đơn hàng của tôi</h2>
                </div>

                {ordersLoading ? (
                  <Card>
                    <CardContent className="flex items-center justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      <span className="ml-3 text-muted-foreground">Đang tải đơn hàng...</span>
                    </CardContent>
                  </Card>
                ) : ordersError ? (
                  <Card>
                    <CardContent className="text-center py-8">
                      <p className="text-destructive mb-2">Lỗi: {ordersError}</p>
                      <p className="text-sm text-muted-foreground">Vui lòng thử lại sau</p>
                    </CardContent>
                  </Card>
                ) : orders.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-12">
                      <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-lg font-medium text-foreground mb-2">Chưa có đơn hàng nào</p>
                      <p className="text-sm text-muted-foreground mb-4">Bạn chưa đặt đơn hàng nào</p>
                      <Button asChild>
                        <Link href="/products">Mua sắm ngay</Link>
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  orders.map((order) => (
                    <Card key={order.id}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-lg">Đơn hàng #{order.orderNumber}</CardTitle>
                            <CardDescription>
                              Ngày đặt: {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                            </CardDescription>
                          </div>
                          <Badge variant={statusMap[order.status as keyof typeof statusMap]?.variant || "secondary"}>
                            {statusMap[order.status as keyof typeof statusMap]?.label || order.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-3">
                          {order.items.map((item, index) => {
                            // Ensure we have a valid image URL
                            const imageUrl = item.image && item.image.trim() !== ''
                              ? item.image
                              : "/placeholder.svg";

                            return (
                              <div key={index} className="flex gap-3">
                                <div className="relative h-16 w-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                                  <Image
                                    src={imageUrl}
                                    alt={item.name}
                                    fill
                                    className="object-cover"
                                  />
                                </div>
                                <div className="flex-1">
                                  <p className="text-sm font-medium line-clamp-2">{item.name}</p>
                                  <p className="text-sm text-muted-foreground">
                                    {item.quantity} x {item.price.toLocaleString("vi-VN")}đ
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <Separator />

                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">Tổng tiền</p>
                            <p className="text-xl font-bold text-primary-foreground">
                              {order.pricing.total.toLocaleString("vi-VN")}đ
                            </p>
                          </div>
                          <Button variant="outline" asChild>
                            <Link href={`/account/orders/${order.id}`}>
                              Xem chi tiết
                              <ChevronRight className="ml-2 h-4 w-4" />
                            </Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="wishlist" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-foreground">Sản phẩm yêu thích</h2>
                </div>

                {wishlistLoading ? (
                  <Card>
                    <CardContent className="flex items-center justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      <span className="ml-3 text-muted-foreground">Đang tải danh sách yêu thích...</span>
                    </CardContent>
                  </Card>
                ) : wishlistError ? (
                  <Card>
                    <CardContent className="text-center py-8">
                      <p className="text-destructive mb-2">Lỗi: {wishlistError}</p>
                      <p className="text-sm text-muted-foreground">Vui lòng thử lại sau</p>
                    </CardContent>
                  </Card>
                ) : wishlist.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-12">
                      <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-lg font-medium text-foreground mb-2">Chưa có sản phẩm yêu thích</p>
                      <p className="text-sm text-muted-foreground mb-4">Thêm sản phẩm yêu thích để dễ dàng tìm lại sau này</p>
                      <Button asChild>
                        <Link href="/products">Khám phá sản phẩm</Link>
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {wishlist.map((product) => (
                      <Card key={product._id} className="overflow-hidden group">
                        <div className="relative aspect-square bg-muted">
                          <Image
                            src={product.images?.[0]?.url || "/placeholder.svg"}
                            alt={product.name}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          {product.discount && product.discount > 0 && (
                            <Badge className="absolute top-3 left-3 bg-destructive text-destructive-foreground">
                              -{product.discount}%
                            </Badge>
                          )}
                        </div>
                        <CardContent className="p-4 space-y-3">
                          <Link href={`/products/${product.slug}`}>
                            <h3 className="font-semibold line-clamp-2 hover:text-primary transition-colors">
                              {product.name}
                            </h3>
                          </Link>

                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-primary">
                              {product.price.toLocaleString("vi-VN")}đ
                            </span>
                            {product.originalPrice && product.originalPrice > product.price && (
                              <span className="text-sm text-muted-foreground line-through">
                                {product.originalPrice.toLocaleString("vi-VN")}đ
                              </span>
                            )}
                          </div>

                          {product.stock > 0 ? (
                            <p className="text-xs text-green-600">Còn hàng</p>
                          ) : (
                            <p className="text-xs text-destructive">Hết hàng</p>
                          )}

                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              className="flex-1"
                              onClick={() => handleAddToCart(product)}
                              disabled={product.stock === 0}
                            >
                              <ShoppingCart className="h-4 w-4 mr-2" />
                              Thêm vào giỏ
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleRemoveFromWishlist(product._id, product.name)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="profile">
                <Card>
                  <CardHeader>
                    <CardTitle>Thông tin cá nhân</CardTitle>
                    <CardDescription>Quản lý thông tin tài khoản của bạn</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Họ và tên</p>
                        <p className="font-medium">{user.fullName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Số điện thoại</p>
                        <p className="font-medium">{user.phone || "Chưa cập nhật"}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Email</p>
                        <p className="font-medium">{user.email}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Vai trò</p>
                        <p className="font-medium">{user.role === "admin" ? "Quản trị viên" : "Khách hàng"}</p>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Địa chỉ mặc định</p>
                      <p className="font-medium">{user.address || "Chưa cập nhật địa chỉ"}</p>
                    </div>

                    <Separator />

                    <div className="flex gap-3">
                      <Button variant="outline" className="flex-1">Chỉnh sửa thông tin</Button>

                      <Dialog open={isChangePasswordOpen} onOpenChange={setIsChangePasswordOpen}>
                        <DialogTrigger asChild>
                          <Button variant="outline" className="flex-1">
                            <Key className="h-4 w-4 mr-2" />
                            Đổi mật khẩu
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                          <DialogHeader>
                            <DialogTitle>Đổi mật khẩu</DialogTitle>
                            <DialogDescription>
                              Mật khẩu mới phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường và số
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div className="space-y-2">
                              <Label htmlFor="currentPassword">Mật khẩu hiện tại</Label>
                              <Input
                                id="currentPassword"
                                type="password"
                                value={passwordData.currentPassword}
                                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                className={passwordErrors.currentPassword ? "border-destructive" : ""}
                              />
                              {passwordErrors.currentPassword && (
                                <p className="text-sm text-destructive">{passwordErrors.currentPassword}</p>
                              )}
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="newPassword">Mật khẩu mới</Label>
                              <Input
                                id="newPassword"
                                type="password"
                                value={passwordData.newPassword}
                                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                className={passwordErrors.newPassword ? "border-destructive" : ""}
                              />
                              {passwordErrors.newPassword && (
                                <p className="text-sm text-destructive">{passwordErrors.newPassword}</p>
                              )}
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="confirmPassword">Xác nhận mật khẩu mới</Label>
                              <Input
                                id="confirmPassword"
                                type="password"
                                value={passwordData.confirmPassword}
                                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                className={passwordErrors.confirmPassword ? "border-destructive" : ""}
                              />
                              {passwordErrors.confirmPassword && (
                                <p className="text-sm text-destructive">{passwordErrors.confirmPassword}</p>
                              )}
                            </div>
                          </div>
                          <DialogFooter>
                            <Button
                              variant="outline"
                              onClick={() => {
                                setIsChangePasswordOpen(false)
                                setPasswordData({
                                  currentPassword: "",
                                  newPassword: "",
                                  confirmPassword: "",
                                })
                                setPasswordErrors({})
                              }}
                              disabled={isChangingPassword}
                            >
                              Hủy
                            </Button>
                            <Button onClick={handleChangePassword} disabled={isChangingPassword}>
                              {isChangingPassword ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Đang lưu...
                                </>
                              ) : (
                                "Đổi mật khẩu"
                              )}
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
      </div>
    </div>
  )
}

// Main component with Suspense boundary
export default function AccountPage() {
  return (
    <Suspense fallback={
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-3 text-muted-foreground">Đang tải...</span>
        </div>
      </div>
    }>
      <AccountContent />
    </Suspense>
  )
}
