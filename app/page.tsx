import { ProductCard } from "@/components/product-card"
import { ProductCarousel } from "@/components/product-carousel"
import { CategoryCard } from "@/components/category-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Shield, Truck, HeadphonesIcon, Award } from "lucide-react"
import Link from "next/link"

// Fetch featured products from API
async function getFeaturedProducts() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const response = await fetch(`${baseUrl}/api/products?featured=true&limit=4`, {
      cache: 'no-store', // Always fetch fresh data
    })

    if (!response.ok) {
      console.error('Failed to fetch products:', response.statusText)
      return []
    }

    const data = await response.json()
    return data.data || []
  } catch (error) {
    console.error('Error fetching featured products:', error)
    return []
  }
}

// Fetch top selling products for carousel
async function getTopSellingProducts() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const response = await fetch(`${baseUrl}/api/products?sortBy=soldCount&order=desc&limit=3`, {
      cache: 'no-store', // Always fetch fresh data
    })

    if (!response.ok) {
      console.error('Failed to fetch top selling products:', response.statusText)
      return []
    }

    const data = await response.json()
    return data.data || []
  } catch (error) {
    console.error('Error fetching top selling products:', error)
    return []
  }
}

// Fetch active categories from database
async function getCategories() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const response = await fetch(`${baseUrl}/api/categories?active=true&parentId=root`, {
      cache: 'no-store', // Always fetch fresh data
    })

    if (!response.ok) {
      console.error('Failed to fetch categories:', response.statusText)
      return []
    }

    const data = await response.json()
    return data.data.categories || []
  } catch (error) {
    console.error('Error fetching categories:', error)
    return []
  }
}

export default async function HomePage() {
  const featuredProducts = await getFeaturedProducts()
  const topSellingProducts = await getTopSellingProducts()
  const categories = await getCategories()

  return (
    <>
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-primary/20 via-background to-secondary/20 py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <Badge className="mb-4 bg-primary text-primary-foreground">Uy tín - Chất lượng</Badge>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 text-balance leading-tight">
                  Dinh dưỡng tốt nhất cho bé yêu
                </h1>
                <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                  Cung cấp sữa và dinh dưỡng chính hãng, nhập khẩu từ các thương hiệu uy tín hàng đầu thế giới
                </p>
                <div className="flex flex-wrap gap-4">
                  <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90" asChild>
                    <Link href="/products">
                      Mua sắm ngay
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link href="/about">Tìm hiểu thêm</Link>
                  </Button>
                </div>
              </div>
              <ProductCarousel products={topSellingProducts} autoPlayInterval={5000} />
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-12 border-y border-border bg-card/50">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Shield className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">100% chính hãng</h3>
                  <p className="text-sm text-muted-foreground">Cam kết nguồn gốc</p>
                </div>
              </div>
              <div className="flex flex-col items-center text-center gap-3">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Truck className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Giao hàng nhanh</h3>
                  <p className="text-sm text-muted-foreground">Toàn quốc 24-48h</p>
                </div>
              </div>
              <div className="flex flex-col items-center text-center gap-3">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <HeadphonesIcon className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Hỗ trợ 24/7</h3>
                  <p className="text-sm text-muted-foreground">Tư vấn nhiệt tình</p>
                </div>
              </div>
              <div className="flex flex-col items-center text-center gap-3">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Award className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Uy tín 10 năm</h3>
                  <p className="text-sm text-muted-foreground">Tin cậy hàng đầu</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4 text-balance">Danh mục sản phẩm</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Khám phá các danh mục sản phẩm và sản phẩm bán chạy nhất
              </p>
            </div>
            {categories.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {categories.map((category: any) => (
                  <CategoryCard key={category.id} category={category} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Chưa có danh mục nào</p>
              </div>
            )}
          </div>
        </section>

        {/* Featured Products */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-2 text-balance">Sản phẩm nổi bật</h2>
                <p className="text-muted-foreground leading-relaxed">Những sản phẩm được yêu thích nhất</p>
              </div>
              <Button variant="outline" asChild className="hidden md:flex bg-transparent">
                <Link href="/products">
                  Xem tất cả
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <div className="mt-8 text-center md:hidden">
              <Button variant="outline" asChild>
                <Link href="/products">
                  Xem tất cả
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-gradient-to-br from-primary/10 to-secondary/10">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4 text-balance">
                Đăng ký nhận tin khuyến mãi
              </h2>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                Nhận ngay mã giảm giá 10% cho đơn hàng đầu tiên và cập nhật tin tức mới nhất
              </p>
              <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="Nhập email của bạn"
                  className="flex-1 px-4 py-3 rounded-lg border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Đăng ký
                </Button>
              </div>
            </div>
          </div>
        </section>
    </>
  )
}
