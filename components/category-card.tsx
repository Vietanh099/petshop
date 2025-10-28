'use client'

import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { useState, useEffect } from 'react'

interface ProductImage {
  url: string
  alt?: string
  isPrimary: boolean
}

interface TopProduct {
  _id: string
  name: string
  price: number
  images: ProductImage[]
  soldCount?: number
}

interface Category {
  id: string
  name: string
  slug: string
  image?: string
  productCount?: number
}

interface CategoryCardProps {
  category: Category
}

export function CategoryCard({ category }: CategoryCardProps) {
  const [topProduct, setTopProduct] = useState<TopProduct | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTopProduct()
  }, [category.id])

  const fetchTopProduct = async () => {
    try {
      setLoading(true)
      // Fetch top selling product in this category
      const response = await fetch(
        `/api/products?category=${category.id}&sortBy=soldCount&order=desc&limit=1`
      )

      if (response.ok) {
        const data = await response.json()
        const products = data.data || []
        if (products.length > 0) {
          setTopProduct(products[0])
        }
      }
    } catch (error) {
      console.error('Error fetching top product:', error)
    } finally {
      setLoading(false)
    }
  }

  // Use category image as fallback if no top product
  const displayImage = topProduct?.images?.[0]?.url || category.image || '/placeholder.svg?height=400&width=400'
  const productName = topProduct?.name || category.name

  return (
    <Link
      href={`/products?category=${category.slug}`}
      className="group relative aspect-square rounded-xl overflow-hidden bg-muted hover:shadow-xl transition-all duration-300"
    >
      {/* Background Image Container - Full coverage */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/5 to-secondary/5">
          <img
            src={displayImage}
            alt={productName}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        </div>
      </div>

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

      {/* Top Badge - Product Count */}
      {category.productCount !== undefined && category.productCount > 0 && (
        <div className="absolute top-3 right-3 z-10">
          <Badge variant="secondary" className="bg-white/90 backdrop-blur-sm text-xs shadow-lg">
            {category.productCount} sản phẩm
          </Badge>
        </div>
      )}

      {/* Top Product Badge */}
      {topProduct && topProduct.soldCount && topProduct.soldCount > 0 && (
        <div className="absolute top-3 left-3 z-10">
          <Badge className="bg-red-500 text-white text-xs shadow-lg">
            🔥 Bán chạy
          </Badge>
        </div>
      )}

      {/* Category Info - Bottom Overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 z-10">
        <div className="space-y-2">
          {/* Category Name */}
          <h3 className="text-white font-bold text-lg md:text-xl lg:text-2xl drop-shadow-lg line-clamp-2">
            {category.name}
          </h3>

          {/* Top Product Info */}
          {topProduct && (
            <div className="space-y-1">
              <p className="text-white/80 text-xs md:text-sm font-medium drop-shadow">
                Sản phẩm bán chạy:
              </p>
              <p className="text-white text-sm md:text-base font-semibold drop-shadow-lg line-clamp-1">
                {topProduct.name}
              </p>
              <div className="flex items-center gap-2">
                <p className="text-white text-base md:text-lg font-bold drop-shadow-lg">
                  {topProduct.price.toLocaleString('vi-VN')}₫
                </p>
                {topProduct.soldCount && (
                  <span className="text-white/70 text-xs md:text-sm">
                    • Đã bán {topProduct.soldCount}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Call to Action */}
          <div className="pt-2">
            <div className="inline-flex items-center text-white text-sm font-medium group-hover:gap-2 transition-all">
              <span>Xem tất cả</span>
              <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center z-20">
          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </Link>
  )
}
