import { ProductCard } from "@/components/product-card"
import { ProductCarousel } from "@/components/product-carousel"
import { CategoryCard } from "@/components/category-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FeatureCard } from "@/components/ui/feature-card"
import { ArrowRight, Shield, Truck, HeadphonesIcon, Award, Sparkles } from "lucide-react"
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
        {/* Hero Section - Enhanced with new theme */}
        <section className="relative bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-20 md:py-32">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <Badge variant="soft" className="text-sm">
                  <Sparkles className="size-3 mr-1" />
                  Chăm sóc - Yêu thương
                </Badge>
                <h1 className="font-bold text-foreground text-balance">
                  Người bạn đồng hành <span className="gradient-text">thú cưng</span>
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed max-w-lg">
                  Chuyên cung cấp thú cưng, thức ăn và phụ kiện chính hãng từ các thương hiệu uy tín hàng đầu thế giới
                </p>
                <div className="flex flex-wrap gap-4 pt-4">
                  <Button size="xl" variant="gradient" asChild className="shadow-lg">
                    <Link href="/products">
                      Mua sắm ngay
                      <ArrowRight className="ml-2" />
                    </Link>
                  </Button>
                  <Button size="xl" variant="outline" asChild>
                    <Link href="/about">Tìm hiểu thêm</Link>
                  </Button>
                </div>
              </div>
              <div className="relative">
                <ProductCarousel products={topSellingProducts} autoPlayInterval={5000} />
              </div>
            </div>
          </div>
        </section>

        {/* Features - Using new FeatureCard component */}
        <section className="py-16 border-y border-border bg-muted/20">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <FeatureCard
                icon={Shield}
                title="100% chính hãng"
                description="Cam kết nguồn gốc"
                badge={<Badge variant="success" className="text-xs">Verified</Badge>}
              />
              <FeatureCard
                icon={Truck}
                iconColor="text-secondary"
                title="Giao hàng nhanh"
                description="Toàn quốc 24-48h"
              />
              <FeatureCard
                icon={HeadphonesIcon}
                iconColor="text-accent"
                title="Hỗ trợ 24/7"
                description="Tư vấn nhiệt tình"
              />
              <FeatureCard
                icon={Award}
                iconColor="text-warning"
                title="Chăm sóc tận tâm"
                description="Tư vấn chuyên nghiệp"
              />
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12 space-y-3">
              <Badge variant="soft" className="mx-auto">Sản phẩm đa dạng</Badge>
              <h2 className="font-bold text-foreground text-balance">Danh mục sản phẩm</h2>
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
        <section className="py-20 bg-muted/20">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-12 gap-4">
              <div className="space-y-3">
                <Badge variant="soft" className="text-xs">Best Sellers</Badge>
                <h2 className="font-bold text-foreground text-balance">Sản phẩm nổi bật</h2>
                <p className="text-muted-foreground leading-relaxed">Những sản phẩm được yêu thích nhất</p>
              </div>
              <Button variant="outline" asChild className="hidden md:flex">
                <Link href="/products">
                  Xem tất cả
                  <ArrowRight className="ml-2" />
                </Link>
              </Button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <div className="mt-8 text-center md:hidden">
              <Button variant="outline" asChild className="w-full">
                <Link href="/products">
                  Xem tất cả
                  <ArrowRight className="ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* CTA Section - Enhanced */}
        <section className="relative py-20 bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10 overflow-hidden">
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-3xl mx-auto text-center space-y-6">
              <Badge variant="soft" className="mx-auto">
                <Sparkles className="size-3 mr-1" />
                Ưu đãi đặc biệt
              </Badge>
              <h2 className="font-bold text-foreground text-balance">
                Đăng ký nhận tin khuyến mãi
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Nhận ngay mã giảm giá 10% cho đơn hàng đầu tiên và cập nhật tin tức mới nhất
              </p>
              <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto pt-4">
                <input
                  type="email"
                  placeholder="Nhập email của bạn"
                  className="flex-1 px-4 py-3 rounded-lg border-2 border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                />
                <Button size="lg" variant="gradient" className="shadow-lg">
                  Đăng ký
                </Button>
              </div>
            </div>
          </div>
        </section>
    </>
  )
}
