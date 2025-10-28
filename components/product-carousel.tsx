'use client'

import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, ShoppingCart } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface ProductImage {
  url: string
  alt?: string
  isPrimary: boolean
}

interface Product {
  id?: string
  _id?: string
  name: string
  price: number
  images: ProductImage[]
  brand: string
  soldCount?: number
}

interface ProductCarouselProps {
  products: Product[]
  autoPlayInterval?: number
}

export function ProductCarousel({ products, autoPlayInterval = 5000 }: ProductCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  useEffect(() => {
    if (!isAutoPlaying || products.length === 0) return

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % products.length)
    }, autoPlayInterval)

    return () => clearInterval(interval)
  }, [currentIndex, isAutoPlaying, products.length, autoPlayInterval])

  const goToPrevious = () => {
    setIsAutoPlaying(false)
    setCurrentIndex((prev) => (prev - 1 + products.length) % products.length)
  }

  const goToNext = () => {
    setIsAutoPlaying(false)
    setCurrentIndex((prev) => (prev + 1) % products.length)
  }

  const goToSlide = (index: number) => {
    setIsAutoPlaying(false)
    setCurrentIndex(index)
  }

  if (products.length === 0) {
    return (
      <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted flex items-center justify-center">
        <p className="text-muted-foreground">Không có sản phẩm nào</p>
      </div>
    )
  }

  const currentProduct = products[currentIndex]

  return (
    <div className="relative aspect-square rounded-2xl overflow-hidden group">
      {/* Main Product Display */}
      <div className="relative w-full h-full bg-gradient-to-br from-primary/5 to-secondary/5">
        <Link href={`/products/${currentProduct.id || currentProduct._id}`} className="block w-full h-full">
          {/* Product Image Container - Full size with proper overflow control */}
          <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
            <div className="relative w-full h-full max-w-full max-h-full flex items-center justify-center p-8 md:p-12">
              <img
                src={currentProduct.images?.[0]?.url || '/placeholder.svg?height=400&width=400'}
                alt={currentProduct.images?.[0]?.alt || currentProduct.name}
                className="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-500 group-hover:scale-110"
                style={{ maxWidth: '100%', maxHeight: '100%' }}
              />
            </div>
          </div>

          {/* Gradient Overlay for better text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

          {/* Badge */}
          <div className="absolute top-4 left-4 z-10">
            <Badge className="bg-red-500 text-white text-xs md:text-sm px-2 md:px-3 py-1 shadow-lg">
              🔥 BÁN CHẠY #{currentIndex + 1}
            </Badge>
          </div>

          {/* Sold Count Badge */}
          {currentProduct.soldCount && (
            <div className="absolute top-4 right-4 z-10">
              <Badge variant="secondary" className="bg-white/90 backdrop-blur-sm text-xs md:text-sm shadow-lg">
                Đã bán {currentProduct.soldCount}
              </Badge>
            </div>
          )}

          {/* Product Info - Overlay at bottom */}
          <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 z-10">
            <div className="space-y-2 md:space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-xs md:text-sm text-white/80 mb-1 font-medium">
                    {currentProduct.brand}
                  </p>
                  <h3 className="font-bold text-sm md:text-lg lg:text-xl text-white mb-2 line-clamp-2 drop-shadow-lg">
                    {currentProduct.name}
                  </h3>
                  <div className="flex items-center gap-3">
                    <p className="text-xl md:text-2xl lg:text-3xl font-bold text-white drop-shadow-lg">
                      {currentProduct.price.toLocaleString('vi-VN')}₫
                    </p>
                  </div>
                </div>
                <Button
                  size="lg"
                  className="shrink-0 bg-primary hover:bg-primary/90 shadow-xl"
                  onClick={(e) => {
                    e.preventDefault()
                    // This will be handled by the Link parent
                  }}
                >
                  <ShoppingCart className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
        </Link>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={goToPrevious}
        className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white text-foreground rounded-full p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
        aria-label="Previous product"
      >
        <ChevronLeft className="h-5 w-5 md:h-6 md:w-6" />
      </button>
      <button
        onClick={goToNext}
        className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white text-foreground rounded-full p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
        aria-label="Next product"
      >
        <ChevronRight className="h-5 w-5 md:h-6 md:w-6" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {products.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`h-2 rounded-full transition-all ${
              index === currentIndex
                ? 'w-8 bg-primary'
                : 'w-2 bg-white/50 hover:bg-white/75'
            }`}
            aria-label={`Go to product ${index + 1}`}
          />
        ))}
      </div>

      {/* Auto-play indicator */}
      {isAutoPlaying && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
          <div className="bg-black/50 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
            Tự động chuyển
          </div>
        </div>
      )}
    </div>
  )
}
