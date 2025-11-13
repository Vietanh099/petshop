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

interface PetInfo {
  species: string
  breed?: string
  age?: string
  gender?: string
  color?: string
  size?: string
  weight?: number
  healthStatus?: string
  vaccinated?: boolean
  temperament?: string
  specialNeeds?: string
}

interface SuitableFor {
  species: string[]
  petSize?: string[]
  petAge?: string[]
}

interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  originalPrice?: number
  discount?: number
  category: any
  productType: string
  petInfo?: PetInfo
  suitableFor?: SuitableFor
  brand: string
  images: any[]
  stock: number
  rating: number
  reviewCount: number
  featured: boolean
  sku?: string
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
              <span className="text-4xl font-bold text-foreground">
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
                    <Truck className="h-5 w-5 text-primary" />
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
                    <Shield className="h-5 w-5 text-primary" />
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
                    <RotateCcw className="h-5 w-5 text-primary" />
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
                    <span className="text-muted-foreground">Loại sản phẩm:</span>
                    <span className="font-medium capitalize">{product.productType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Thương hiệu:</span>
                    <span className="font-medium">{product.brand}</span>
                  </div>

                  {/* Show petInfo for pet products */}
                  {product.productType === 'pet' && product.petInfo && (
                    <>
                      {product.petInfo.species && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Loài:</span>
                          <span className="font-medium capitalize">{product.petInfo.species}</span>
                        </div>
                      )}
                      {product.petInfo.breed && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Giống:</span>
                          <span className="font-medium">{product.petInfo.breed}</span>
                        </div>
                      )}
                      {product.petInfo.age && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Tuổi:</span>
                          <span className="font-medium">{product.petInfo.age}</span>
                        </div>
                      )}
                      {product.petInfo.gender && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Giới tính:</span>
                          <span className="font-medium">{product.petInfo.gender === 'male' ? 'Đực' : 'Cái'}</span>
                        </div>
                      )}
                      {product.petInfo.color && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Màu sắc:</span>
                          <span className="font-medium">{product.petInfo.color}</span>
                        </div>
                      )}
                      {product.petInfo.size && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Kích thước:</span>
                          <span className="font-medium capitalize">{product.petInfo.size}</span>
                        </div>
                      )}
                      {product.petInfo.weight && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Cân nặng:</span>
                          <span className="font-medium">{product.petInfo.weight} kg</span>
                        </div>
                      )}
                      {product.petInfo.vaccinated !== undefined && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Tiêm phòng:</span>
                          <Badge variant={product.petInfo.vaccinated ? "success" : "outline"}>
                            {product.petInfo.vaccinated ? 'Đã tiêm phòng' : 'Chưa tiêm phòng'}
                          </Badge>
                        </div>
                      )}
                    </>
                  )}

                  {/* Show suitableFor for non-pet products */}
                  {product.productType !== 'pet' && product.suitableFor && product.suitableFor.species && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Phù hợp cho:</span>
                      <span className="font-medium capitalize">{product.suitableFor.species.join(', ')}</span>
                    </div>
                  )}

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
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="description">Mô tả</TabsTrigger>
            <TabsTrigger value="reviews">Đánh giá</TabsTrigger>
          </TabsList>
          <TabsContent value="description" className="mt-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-4">Mô tả chi tiết</h3>
                <div className="prose prose-sm max-w-none text-muted-foreground">
                  <p className="leading-relaxed mb-4">{product.description}</p>

                  {/* Pet-specific info */}
                  {product.productType === 'pet' && product.petInfo && (
                    <>
                      {product.petInfo.healthStatus && (
                        <div className="mb-4">
                          <h4 className="font-medium text-foreground mb-2">Tình trạng sức khỏe:</h4>
                          <p className="leading-relaxed">{product.petInfo.healthStatus}</p>
                        </div>
                      )}
                      {product.petInfo.temperament && (
                        <div className="mb-4">
                          <h4 className="font-medium text-foreground mb-2">Tính cách:</h4>
                          <p className="leading-relaxed">{product.petInfo.temperament}</p>
                        </div>
                      )}
                      {product.petInfo.specialNeeds && (
                        <div className="mb-4">
                          <h4 className="font-medium text-foreground mb-2">Nhu cầu đặc biệt:</h4>
                          <p className="leading-relaxed">{product.petInfo.specialNeeds}</p>
                        </div>
                      )}
                    </>
                  )}

                  {/* General pet product info */}
                  <div className="mt-6">
                    <h4 className="font-medium text-foreground mb-2">Đặc điểm nổi bật:</h4>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Sản phẩm chính hãng, có nguồn gốc rõ ràng</li>
                      <li>Đảm bảo chất lượng và an toàn cho thú cưng</li>
                      <li>Được kiểm tra nghiêm ngặt trước khi giao</li>
                      <li>Hỗ trợ tư vấn chăm sóc thú cưng miễn phí</li>
                    </ul>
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
