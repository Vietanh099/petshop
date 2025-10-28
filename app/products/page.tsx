"use client"

import { useState, useEffect, useCallback, Suspense } from "react"
import { useSearchParams, useRouter, usePathname } from "next/navigation"
import { Search, SlidersHorizontal, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { ProductCard } from "@/components/product-card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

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
}

function ProductsPageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  // Read filters from URL - URL is the single source of truth
  const selectedCategory = searchParams.get('category') || 'all'
  const selectedAgeGroup = searchParams.get('ageGroup') || 'all'
  const searchQuery = searchParams.get('search') || ''
  const sortBy = searchParams.get('sort') || 'newest'

  // Update URL when filters change
  const updateFilter = useCallback((key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())

    if (value && value !== 'all' && value !== 'newest' && value !== '') {
      params.set(key, value)
    } else {
      params.delete(key)
    }

    const queryString = params.toString()
    const newURL = queryString ? `${pathname}?${queryString}` : pathname

    router.push(newURL, { scroll: false })
  }, [pathname, router, searchParams])

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true)
      try {
        // Build query parameters
        const params = new URLSearchParams()
        params.append('limit', '100') // Get more products

        if (searchQuery) params.append('search', searchQuery)
        if (selectedCategory !== 'all') params.append('category', selectedCategory)
        if (selectedAgeGroup !== 'all') params.append('ageGroup', selectedAgeGroup)
        params.append('sort', sortBy)

        const response = await fetch(`/api/products?${params.toString()}`)

        if (response.ok) {
          const result = await response.json()
          console.log('Products loaded:', result.data?.length)
          setProducts(result.data || [])
        } else {
          console.error('Failed to fetch products')
          setProducts([])
        }
      } catch (error) {
        console.error('Error fetching products:', error)
        setProducts([])
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [searchQuery, selectedCategory, selectedAgeGroup, sortBy])

  const categories = [
    { value: "all", label: "Tất cả" },
    { value: "sua-bot", label: "Sữa bột" },
    { value: "dinh-duong", label: "Dinh dưỡng" },
    { value: "do-dung", label: "Đồ dùng" },
  ]

  const ageGroups = [
    { value: "all", label: "Tất cả độ tuổi" },
    { value: "0-6", label: "0-6 tháng" },
    { value: "6-12", label: "6-12 tháng" },
    { value: "1-3", label: "1-3 tuổi" },
    { value: "3+", label: "Trên 3 tuổi" },
  ]

  const sortOptions = [
    { value: "newest", label: "Mới nhất" },
    { value: "price-asc", label: "Giá thấp đến cao" },
    { value: "price-desc", label: "Giá cao đến thấp" },
    { value: "popular", label: "Phổ biến nhất" },
    { value: "rating", label: "Đánh giá cao nhất" },
  ]

  return (
    <>
      {/* Hero section */}
      <div className="bg-primary/5 border-b border-border">
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-4xl font-bold text-primary-foreground mb-4 text-balance">Sản phẩm</h1>
          <p className="text-muted-foreground text-lg max-w-2xl text-pretty">
            Khám phá bộ sưu tập sản phẩm dinh dưỡng chất lượng cao cho mẹ và bé
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar filters */}
          <aside className="lg:col-span-1">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-6">
                  <SlidersHorizontal className="h-5 w-5 text-primary-foreground" />
                  <h2 className="font-bold text-lg">Bộ lọc</h2>
                </div>

                <div className="space-y-6">
                  {/* Search */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Tìm kiếm</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="search"
                        placeholder="Tìm sản phẩm..."
                        value={searchQuery}
                        onChange={(e) => updateFilter('search', e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  {/* Category filter */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Danh mục</label>
                    <div className="space-y-2">
                      {categories.map((category) => (
                        <button
                          key={category.value}
                          onClick={() => updateFilter('category', category.value)}
                          className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                            selectedCategory === category.value
                              ? "bg-primary text-primary-foreground"
                              : "hover:bg-muted"
                          }`}
                        >
                          {category.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Age group filter */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Độ tuổi</label>
                    <div className="space-y-2">
                      {ageGroups.map((age) => (
                        <button
                          key={age.value}
                          onClick={() => updateFilter('ageGroup', age.value)}
                          className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                            selectedAgeGroup === age.value ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                          }`}
                        >
                          {age.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Reset filters */}
                  <Button
                    variant="outline"
                    className="w-full bg-transparent"
                    onClick={() => router.push(pathname)}
                  >
                    Xóa bộ lọc
                  </Button>
                </div>
              </CardContent>
            </Card>
          </aside>

          {/* Products grid */}
          <div className="lg:col-span-3">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-muted-foreground">
                {loading ? (
                  "Đang tải..."
                ) : (
                  <>
                    Hiển thị <span className="font-semibold text-foreground">{products.length}</span> sản phẩm
                  </>
                )}
              </p>
              <Select value={sortBy} onValueChange={(value) => updateFilter('sort', value)}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Sắp xếp theo" />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Products */}
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <p className="text-muted-foreground mb-4">Không tìm thấy sản phẩm nào</p>
                  <Button
                    variant="outline"
                    onClick={() => router.push(pathname)}
                  >
                    Xóa bộ lọc
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    }>
      <ProductsPageContent />
    </Suspense>
  )
}
