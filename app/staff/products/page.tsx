"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Loader2, AlertCircle, Package } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Image from "next/image"

interface ProductImage {
  url: string
  alt?: string
  isPrimary: boolean
}

interface Product {
  id: string
  name: string
  slug: string
  price: number
  originalPrice?: number
  discount?: number
  stock: number
  category: any
  ageGroup?: string
  brand?: string
  images: (ProductImage | string)[]  // Support both formats: object or string
  isActive: boolean
  featured?: boolean
  rating?: number
  reviewCount?: number
  description?: string
  createdAt?: string
}

export default function StaffProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [stockFilter, setStockFilter] = useState("all")
  const [lowStockThreshold, setLowStockThreshold] = useState(10) // Default value
  const { toast } = useToast()

  useEffect(() => {
    fetchSettings()
    fetchProducts()
  }, [])

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings')
      if (response.ok) {
        const data = await response.json()
        setLowStockThreshold(data.data?.settings?.lowStockThreshold ?? 10)
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error)
      // Keep default value of 10
    }
  }

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/products?limit=100', {
        credentials: 'include'
      })

      if (response.ok) {
        const data = await response.json()
        setProducts(data.data || [])
      } else {
        toast({
          title: "Lỗi",
          description: "Không thể tải danh sách sản phẩm",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Failed to fetch products:', error)
      toast({
        title: "Lỗi",
        description: "Đã xảy ra lỗi khi tải dữ liệu",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.slug.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesCategory = categoryFilter === "all" || product.category === categoryFilter

    let matchesStock = true
    if (stockFilter === "low") {
      matchesStock = product.stock <= lowStockThreshold
    } else if (stockFilter === "out") {
      matchesStock = product.stock === 0
    } else if (stockFilter === "available") {
      matchesStock = product.stock > lowStockThreshold
    }

    return matchesSearch && matchesCategory && matchesStock
  })

  const stats = {
    total: products.length,
    active: products.filter(p => p.isActive).length,
    lowStock: products.filter(p => p.stock <= lowStockThreshold && p.stock > 0).length,
    outOfStock: products.filter(p => p.stock === 0).length,
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Quản lý sản phẩm</h1>
          <p className="text-muted-foreground">Xem và kiểm tra tồn kho sản phẩm</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <p className="text-sm text-muted-foreground">Tổng sản phẩm</p>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <p className="text-sm text-muted-foreground">Đang hoạt động</p>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600">{stats.active}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <p className="text-sm text-muted-foreground">Sắp hết hàng</p>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-yellow-600">{stats.lowStock}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <p className="text-sm text-muted-foreground">Hết hàng</p>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-red-600">{stats.outOfStock}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Tìm kiếm sản phẩm..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={stockFilter} onValueChange={setStockFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Tồn kho" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="available">Còn hàng</SelectItem>
                <SelectItem value="low">Sắp hết</SelectItem>
                <SelectItem value="out">Hết hàng</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sản phẩm</TableHead>
                <TableHead>Danh mục</TableHead>
                <TableHead>Giá</TableHead>
                <TableHead>Tồn kho</TableHead>
                <TableHead>Trạng thái</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                          {(() => {
                            const firstImage = product.images?.[0];
                            // Handle both formats: object { url, alt, isPrimary } or string
                            const imageUrl = typeof firstImage === 'string'
                              ? firstImage
                              : firstImage?.url;
                            const imageAlt = typeof firstImage === 'object'
                              ? firstImage?.alt || product.name
                              : product.name;

                            return imageUrl ? (
                              <Image
                                src={imageUrl}
                                alt={imageAlt}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Package className="h-6 w-6 text-muted-foreground" />
                              </div>
                            );
                          })()}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{product.name}</p>
                          <p className="text-sm text-muted-foreground">{product.slug}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {typeof product.category === 'string'
                          ? product.category
                          : product.category?.name || 'N/A'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        {product.originalPrice && product.originalPrice > product.price ? (
                          <>
                            <p className="font-medium text-foreground">
                              {product.price.toLocaleString("vi-VN")}đ
                            </p>
                            <p className="text-sm text-muted-foreground line-through">
                              {product.originalPrice.toLocaleString("vi-VN")}đ
                            </p>
                          </>
                        ) : (
                          <p className="font-medium text-foreground">
                            {product.price.toLocaleString("vi-VN")}đ
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          product.stock === 0
                            ? "destructive"
                            : product.stock <= lowStockThreshold
                            ? "warning"
                            : "success"
                        }
                      >
                        {product.stock} {product.stock === 1 ? "sp" : "sp"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={product.isActive ? "success" : "secondary"}>
                        {product.isActive ? "Hoạt động" : "Tạm dừng"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    <AlertCircle className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-muted-foreground">
                      {searchQuery || categoryFilter !== 'all' || stockFilter !== 'all'
                        ? 'Không tìm thấy sản phẩm nào'
                        : 'Chưa có sản phẩm nào'}
                    </p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
