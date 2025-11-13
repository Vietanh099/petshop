'use client'

import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, ShoppingCart, Pause, Play } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useCart } from '@/lib/cart-context'
import { useToast } from '@/hooks/use-toast'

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
  const [isHovered, setIsHovered] = useState(false)
  const [progress, setProgress] = useState(0)
  const { addItem } = useCart()
  const { toast } = useToast()

  useEffect(() => {
    if (!isAutoPlaying || products.length === 0) return

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % products.length)
      setProgress(0)
    }, autoPlayInterval)

    return () => clearInterval(interval)
  }, [currentIndex, isAutoPlaying, products.length, autoPlayInterval])

  // Progress bar animation
  useEffect(() => {
    if (!isAutoPlaying || products.length === 0) return

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 0
        return prev + (100 / (autoPlayInterval / 50))
      })
    }, 50)

    return () => clearInterval(progressInterval)
  }, [isAutoPlaying, products.length, autoPlayInterval, currentIndex])

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + products.length) % products.length)
    setProgress(0)
  }

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % products.length)
    setProgress(0)
  }

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
    setProgress(0)
  }

  const toggleAutoPlay = () => {
    setIsAutoPlaying((prev) => !prev)
    if (isAutoPlaying) {
      setProgress(0)
    }
  }

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    const productId = currentProduct.id || currentProduct._id
    if (!productId) {
      toast({
        title: "Lỗi",
        description: "Không thể thêm sản phẩm vào giỏ hàng",
        variant: "destructive",
      })
      return
    }

    addItem({
      id: productId,
      name: currentProduct.name,
      price: currentProduct.price,
      image: currentProduct.images?.[0]?.url || '/placeholder.svg',
      category: currentProduct.brand,
    })

    toast({
      title: "Đã thêm vào giỏ hàng",
      description: currentProduct.name,
    })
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
    <div
      className="relative aspect-square rounded-2xl overflow-hidden group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Main Product Display */}
      <div className="relative w-full h-full bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <Link href={`/products/${currentProduct.id || currentProduct._id}`} className="block w-full h-full">
          {/* Product Image Container - Enhanced with parallax effect */}
          <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
            <div
              className="relative w-full h-full flex items-center justify-center px-6 py-8 sm:px-10 sm:py-10 md:px-14 md:py-12 lg:px-16 lg:py-14 transition-all duration-700 ease-out"
              style={{
                transform: isHovered ? 'scale(1.02)' : 'scale(1)',
              }}
            >
              <img
                src={currentProduct.images?.[0]?.url || '/placeholder.svg?height=400&width=400'}
                alt={currentProduct.images?.[0]?.alt || currentProduct.name}
                className="max-w-full max-h-full w-auto h-auto object-contain transition-all duration-700 ease-out motion-safe:animate-in motion-safe:fade-in motion-reduce:transition-none"
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  transform: isHovered ? 'scale(1.08) translateY(-4px)' : 'scale(1) translateY(0)',
                  filter: isHovered ? 'brightness(1.05)' : 'brightness(1)',
                }}
              />
            </div>
          </div>

          {/* Enhanced Gradient Overlay with better depth */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent pointer-events-none transition-opacity duration-500"
               style={{ opacity: isHovered ? 0.95 : 1 }} />

          {/* Floating Badge with soft gradient - Modern 2025 color scheme for baby products
              Current: Option 1 - Peachy Blush (Recommended for baby products)

              Alternative color schemes:
              Option 2 - Golden Sunset:  from-amber-400 to-orange-400 shadow-amber-400/40 hover:shadow-orange-400/50
              Option 3 - Rose Gold:      from-rose-400 to-orange-400 shadow-rose-400/40 hover:shadow-orange-400/50
              Option 4 - Coral Dream:    from-pink-400 to-orange-300 shadow-pink-400/40 hover:shadow-orange-300/50
              Option 5 - Honey Glow:     from-yellow-400 to-orange-400 shadow-yellow-400/40 hover:shadow-orange-400/50
          */}
          <div className="absolute top-4 left-4 z-10 animate-in slide-in-from-left duration-500">
            <Badge className="bg-gradient-to-r from-orange-400 to-pink-400 text-white text-xs md:text-sm px-3 md:px-4 py-1.5 shadow-2xl shadow-orange-400/40 hover:shadow-pink-400/50 transition-all backdrop-blur-sm border border-white/20">
              🔥 BÁN CHẠY #{currentIndex + 1}
            </Badge>
          </div>

          {/* Glassmorphism Sold Count Badge */}
          {currentProduct.soldCount && (
            <div className="absolute top-4 right-4 z-10 animate-in slide-in-from-right duration-500">
              <Badge variant="secondary" className="bg-white/95 backdrop-blur-md text-xs md:text-sm shadow-xl border border-white/40 hover:bg-white transition-all">
                <span className="font-semibold">Đã bán {currentProduct.soldCount}</span>
              </Badge>
            </div>
          )}

          {/* Enhanced Product Info with better spacing */}
          <div className="absolute bottom-0 left-0 right-0 p-5 md:p-7 z-10 transform transition-transform duration-500"
               style={{ transform: isHovered ? 'translateY(-4px)' : 'translateY(0)' }}>
            <div className="space-y-2 md:space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0 space-y-1.5">
                  <p className="text-xs md:text-sm text-white/90 font-semibold tracking-wide uppercase">
                    {currentProduct.brand}
                  </p>
                  <h3 className="font-bold text-sm md:text-lg lg:text-xl text-white mb-2 line-clamp-2 drop-shadow-2xl leading-tight">
                    {currentProduct.name}
                  </h3>
                  <div className="flex items-center gap-3">
                    <p className="text-2xl md:text-3xl lg:text-4xl font-bold text-white drop-shadow-2xl">
                      {currentProduct.price.toLocaleString('vi-VN')}₫
                    </p>
                  </div>
                </div>
                <Button
                  size="lg"
                  className="shrink-0 bg-primary hover:bg-primary/90 shadow-2xl hover:shadow-primary/50 transition-all duration-300 hover:scale-110 active:scale-95"
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="h-5 w-5 md:h-6 md:w-6" />
                </Button>
              </div>
            </div>
          </div>
        </Link>
      </div>

      {/* Glassmorphism Navigation Arrows - Always visible with better design */}
      <button
        onClick={goToPrevious}
        className="absolute left-3 md:left-5 top-1/2 -translate-y-1/2 z-20 bg-white/90 backdrop-blur-md hover:bg-white text-foreground rounded-full p-2.5 md:p-3 shadow-xl hover:shadow-2xl border border-white/40 opacity-70 hover:opacity-100 transition-all duration-300 hover:scale-110 active:scale-95"
        aria-label="Previous product"
      >
        <ChevronLeft className="h-5 w-5 md:h-6 md:w-6" />
      </button>
      <button
        onClick={goToNext}
        className="absolute right-3 md:right-5 top-1/2 -translate-y-1/2 z-20 bg-white/90 backdrop-blur-md hover:bg-white text-foreground rounded-full p-2.5 md:p-3 shadow-xl hover:shadow-2xl border border-white/40 opacity-70 hover:opacity-100 transition-all duration-300 hover:scale-110 active:scale-95"
        aria-label="Next product"
      >
        <ChevronRight className="h-5 w-5 md:h-6 md:w-6" />
      </button>

      {/* Play/Pause Control - Glassmorphism */}
      <button
        onClick={toggleAutoPlay}
        className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-black/60 backdrop-blur-md hover:bg-black/70 text-white rounded-full p-2 shadow-xl border border-white/20 opacity-80 hover:opacity-100 transition-all duration-300 hover:scale-110 active:scale-95"
        aria-label={isAutoPlaying ? "Pause autoplay" : "Resume autoplay"}
      >
        {isAutoPlaying ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Play className="h-4 w-4" />
        )}
      </button>

      {/* Enhanced Progress Indicators with animation */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
        {products.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className="relative group/dot"
            aria-label={`Go to product ${index + 1}`}
          >
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentIndex
                  ? 'w-10 bg-primary shadow-lg shadow-primary/50'
                  : 'w-2 bg-white/60 hover:bg-white/90 group-hover/dot:w-6'
              }`}
            >
              {index === currentIndex && isAutoPlaying && (
                <div
                  className="h-full bg-gradient-to-r from-primary to-white rounded-full transition-all duration-100"
                  style={{ width: `${progress}%` }}
                />
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
