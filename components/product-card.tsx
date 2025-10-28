"use client"

import type React from "react"

import Image from "next/image"
import Link from "next/link"
import { ShoppingCart, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useCart } from "@/lib/cart-context"
import { useWishlist } from "@/lib/hooks/use-wishlist"
import { useAuth } from "@/lib/auth-context"
import { toast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"

import type { Product } from "@/lib/mock-data"

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const { id, name, price, originalPrice, image, images, category, discount: productDiscount } = product
  const { addItem } = useCart()
  const { user } = useAuth()
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist()
  const router = useRouter()
  const discount = productDiscount || (originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0)

  const inWishlist = isInWishlist(id)

  // Handle category as either string or object
  const categoryName = typeof category === 'string' ? category : category?.name || ''

  // Get primary image URL - prioritize images array, then legacy image field
  const primaryImage = images?.find(img => img.isPrimary)?.url || images?.[0]?.url || image || "/placeholder.svg"

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    addItem({ id, name, price, image: primaryImage, category: categoryName })
    toast({
      title: "Đã thêm vào giỏ hàng",
      description: name,
    })
  }

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault()

    if (!user) {
      toast({
        title: "Vui lòng đăng nhập",
        description: "Bạn cần đăng nhập để thêm sản phẩm vào danh sách yêu thích",
        variant: "destructive",
      })
      router.push("/auth/login")
      return
    }

    if (inWishlist) {
      const success = await removeFromWishlist(id)
      if (success) {
        toast({
          title: "Đã xóa khỏi danh sách yêu thích",
          description: name,
        })
      }
    } else {
      const success = await addToWishlist(id)
      if (success) {
        toast({
          title: "Đã thêm vào danh sách yêu thích",
          description: name,
        })
      }
    }
  }

  return (
    <div className="group relative bg-card rounded-xl border border-border overflow-hidden hover:shadow-lg transition-all duration-300">
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
        {product.featured && <Badge className="bg-accent text-accent-foreground">Nổi bật</Badge>}
        {discount > 0 && <Badge className="bg-destructive text-destructive-foreground">-{discount}%</Badge>}
      </div>

      {/* Wishlist button */}
      <Button
        size="icon"
        variant="ghost"
        onClick={handleToggleWishlist}
        className={`absolute top-3 right-3 z-10 h-9 w-9 rounded-full bg-card/80 backdrop-blur hover:bg-card transition-all ${inWishlist ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
      >
        <Heart className={`h-4 w-4 ${inWishlist ? 'fill-red-500 text-red-500' : ''}`} />
      </Button>

      {/* Image */}
      <Link href={`/products/${id}`} className="block relative aspect-square overflow-hidden bg-muted">
        <Image
          src={primaryImage}
          alt={name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </Link>

      {/* Content */}
      <div className="p-4">
        <p className="text-xs text-muted-foreground mb-1">{categoryName}</p>
        <Link href={`/products/${id}`}>
          <h3 className="font-semibold text-foreground mb-2 line-clamp-2 group-hover:text-primary-foreground transition-colors leading-relaxed">
            {name}
          </h3>
        </Link>

        <div className="flex items-center justify-between mt-3">
          <div className="flex flex-col">
            <span className="text-lg font-bold text-primary-foreground">{price.toLocaleString("vi-VN")}đ</span>
            {originalPrice && (
              <span className="text-sm text-muted-foreground line-through">
                {originalPrice.toLocaleString("vi-VN")}đ
              </span>
            )}
          </div>
          <Button
            size="icon"
            className="h-9 w-9 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
