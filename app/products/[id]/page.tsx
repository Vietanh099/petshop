"use client"

import { use, useEffect, useState } from "react"
import { notFound, useRouter } from "next/navigation"
import Image from "next/image"
import { Star, ShoppingCart, Heart, Share2, Check, Truck, Shield, RotateCcw, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { useWishlist } from "@/lib/hooks/use-wishlist"
import { toast } from "@/hooks/use-toast"
import { ProductCard } from "@/components/product-card"

interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  originalPrice?: number
  discount?: number
  category: any
  ageGroup: string
  brand: string
  images: any[]
  stock: number
  rating: number
  reviewCount: number
  featured: boolean
  sku?: string
  unit?: string
  nutritionInfo?: string
  ingredients?: string
}

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { addItem } = useCart()
  const { user } = useAuth()
  const { wishlist, addToWishlist, removeFromWishlist, isInWishlist } = useWishlist()
  const [product, setProduct] = useState<Product | null>(null)
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProductData()
  }, [id])

  const fetchProductData = async () => {
    setLoading(true)
    try {
      // Fetch product by ID or slug
      const response = await fetch(`/api/products/${id}`)

      if (!response.ok) {
        setProduct(null)
        setLoading(false)
        return
      }

      const data = await response.json()
      const productData = data.data?.product || data.data

      if (productData) {
        setProduct(productData)

        // Fetch related products from same category
        if (productData.category) {
          const categoryId = typeof productData.category === 'object'
            ? productData.category.id || productData.category._id
            : productData.category

          const relatedRes = await fetch(`/api/products?category=${categoryId}&limit=4`)
          if (relatedRes.ok) {
            const relatedData = await relatedRes.json()
            const related = (relatedData.data || []).filter(
              (p: Product) => p.id !== productData.id
            )
            setRelatedProducts(related.slice(0, 4))
          }
        }
      } else {
        setProduct(null)
      }
    } catch (error) {
      console.error('Failed to fetch product:', error)
      setProduct(null)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    )
  }

  // Show loading state
  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      </div>
    )
  }

  // Show 404 if product not found
  if (!product) {
    notFound()
    return null
  }

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.images?.[0]?.url || "/placeholder.svg",
      category: typeof product.category === 'object' ? product.category.name : product.category,
    })
    toast({
      title: "Đã thêm vào giỏ hàng",
      description: `${product.name} đã được thêm vào giỏ hàng của bạn.`,
    })
  }

  const handleToggleWishlist = async () => {
    if (!user) {
      toast({
        title: "Vui lòng đăng nhập",
        description: "Bạn cần đăng nhập để thêm sản phẩm vào danh sách yêu thích",
        variant: "destructive",
      })
      router.push("/auth/login")
      return
    }

    const inWishlist = isInWishlist(product.id)

    if (inWishlist) {
      const success = await removeFromWishlist(product.id)
      if (success) {
        toast({
          title: "Đã xóa khỏi danh sách yêu thích",
          description: product.name,
        })
      }
    } else {
      const success = await addToWishlist(product.id)
      if (success) {
        toast({
          title: "Đã thêm vào danh sách yêu thích",
          description: product.name,
        })
      }
    }
  }

  const primaryImage = product.images?.find(img => img.isPrimary)?.url || product.images?.[0]?.url || "/placeholder.svg"
  const categoryName = typeof product.category === 'object' ? product.category.name : product.category
  const inWishlist = isInWishlist(product.id)

  return (
    <div className="container mx-auto px-4 py-8">
        {/* Product details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Images */}
          <div>
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted mb-4">
              <Image src={primaryImage} alt={product.name} fill className="object-cover" />
              {product.discount && product.discount > 0 && (
                <Badge className="absolute top-4 right-4 bg-secondary text-secondary-foreground">
                  -{product.discount}%
                </Badge>
              )}
            </div>
          </div>

          {/* Info */}
          <div>
            <Badge className="mb-4">{categoryName}</Badge>
            <h1 className="text-4xl font-bold mb-4 text-balance">{product.name}</h1>

            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i < Math.floor(product.rating) ? "fill-yellow-400 text-yellow-400" : "fill-muted text-muted"
                    }`}
                  />
                ))}
              </div>
              <span className="text-muted-foreground">({product.rating} đánh giá)</span>
            </div>

            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-4xl font-bold text-primary-foreground">
                {product.price.toLocaleString("vi-VN")}đ
              </span>
              {product.originalPrice && (
                <span className="text-xl text-muted-foreground line-through">
                  {product.originalPrice.toLocaleString("vi-VN")}đ
                </span>
              )}
            </div>

            <p className="text-muted-foreground mb-8 leading-relaxed text-pretty">{product.description}</p>

            <div className="flex gap-3 mb-8">
              <Button size="lg" className="flex-1" onClick={handleAddToCart}>
                <ShoppingCart className="h-5 w-5 mr-2" />
                Thêm vào giỏ hàng
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleToggleWishlist}
                className={inWishlist ? "border-red-500" : ""}
              >
                <Heart className={`h-5 w-5 ${inWishlist ? "fill-red-500 text-red-500" : ""}`} />
              </Button>
              <Button size="lg" variant="outline">
                <Share2 className="h-5 w-5" />
              </Button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Truck className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Giao hàng nhanh</p>
                    <p className="text-xs text-muted-foreground">2-3 ngày</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Shield className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Chính hãng 100%</p>
                    <p className="text-xs text-muted-foreground">Đảm bảo</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <RotateCcw className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Đổi trả dễ dàng</p>
                    <p className="text-xs text-muted-foreground">Trong 7 ngày</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Product info */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-bold mb-4">Thông tin sản phẩm</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Thương hiệu:</span>
                    <span className="font-medium">{product.brand}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Độ tuổi:</span>
                    <span className="font-medium">{product.ageGroup}</span>
                  </div>
                  {product.sku && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">SKU:</span>
                      <span className="font-medium">{product.sku}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tình trạng:</span>
                    <Badge
                      variant="outline"
                      className={product.stock > 0
                        ? "bg-green-50 text-green-700 border-green-200"
                        : "bg-red-50 text-red-700 border-red-200"
                      }
                    >
                      <Check className="h-3 w-3 mr-1" />
                      {product.stock > 0 ? `Còn ${product.stock} sản phẩm` : 'Hết hàng'}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="description" className="mb-16">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="description">Mô tả</TabsTrigger>
            <TabsTrigger value="ingredients">Thành phần</TabsTrigger>
            <TabsTrigger value="reviews">Đánh giá</TabsTrigger>
          </TabsList>
          <TabsContent value="description" className="mt-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-4">Mô tả chi tiết</h3>
                <div className="prose prose-sm max-w-none text-muted-foreground">
                  <p className="leading-relaxed mb-4">{product.description}</p>
                  <p className="leading-relaxed mb-4">
                    Sản phẩm được nghiên cứu và phát triển bởi các chuyên gia dinh dưỡng hàng đầu, đảm bảo cung cấp đầy
                    đủ các dưỡng chất cần thiết cho sự phát triển toàn diện của bé.
                  </p>
                  <ul className="list-disc list-inside space-y-2">
                    <li>Công thức dinh dưỡng cân đối, phù hợp với từng độ tuổi</li>
                    <li>Không chứa chất bảo quản, hương liệu tổng hợp</li>
                    <li>Dễ tiêu hóa, hấp thụ tốt</li>
                    <li>Được kiểm nghiệm chất lượng nghiêm ngặt</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="ingredients" className="mt-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-4">Thành phần dinh dưỡng</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Thành phần chính:</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      <li>Sữa bò tươi nguyên kem</li>
                      <li>DHA & ARA hỗ trợ phát triển não bộ</li>
                      <li>Vitamin A, D, E, K</li>
                      <li>Canxi, Sắt, Kẽm</li>
                      <li>Probiotic & Prebiotic</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Giá trị dinh dưỡng (100g):</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between p-2 bg-muted rounded">
                        <span>Năng lượng:</span>
                        <span className="font-medium">510 kcal</span>
                      </div>
                      <div className="flex justify-between p-2 bg-muted rounded">
                        <span>Protein:</span>
                        <span className="font-medium">12g</span>
                      </div>
                      <div className="flex justify-between p-2 bg-muted rounded">
                        <span>Chất béo:</span>
                        <span className="font-medium">26g</span>
                      </div>
                      <div className="flex justify-between p-2 bg-muted rounded">
                        <span>Carbohydrate:</span>
                        <span className="font-medium">56g</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="reviews" className="mt-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-4">Đánh giá từ khách hàng</h3>
                <div className="space-y-6">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="border-b border-border pb-6 last:border-0">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-medium">
                          KH
                        </div>
                        <div>
                          <p className="font-medium">Khách hàng {i}</p>
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, j) => (
                              <Star key={j} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            ))}
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Sản phẩm rất tốt, bé uống rất thích. Giao hàng nhanh, đóng gói cẩn thận. Sẽ ủng hộ shop lâu dài.
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Related products */}
        {relatedProducts.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Sản phẩm liên quan</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}
    </div>
  )
}
