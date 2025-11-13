"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useRouter, useParams } from "next/navigation"
import { useState, useEffect } from "react"
import { ArrowLeft, X, Loader2, Upload } from "lucide-react"
import Link from "next/link"
import { toast } from "@/hooks/use-toast"
import Image from "next/image"

const petInfoSchema = z.object({
  species: z.enum(['dog', 'cat', 'bird', 'hamster', 'rabbit', 'fish', 'reptile', 'other']),
  breed: z.string().optional(),
  age: z.string().optional(),
  gender: z.enum(['male', 'female']).optional(),
  color: z.string().optional(),
  size: z.enum(['small', 'medium', 'large']).optional(),
  weight: z.number().positive().optional(),
  healthStatus: z.string().optional(),
  vaccinated: z.boolean().optional(),
  certifications: z.array(z.string()).optional(),
  temperament: z.string().optional(),
  specialNeeds: z.string().optional(),
})

const suitableForSchema = z.object({
  species: z.array(z.enum(['dog', 'cat', 'bird', 'hamster', 'rabbit', 'fish', 'reptile', 'all'])),
  petSize: z.array(z.enum(['small', 'medium', 'large', 'all'])).optional(),
  petAge: z.array(z.enum(['puppy', 'kitten', 'junior', 'adult', 'senior', 'all'])).optional(),
})

const productSchema = z.object({
  name: z.string().min(3, "Tên sản phẩm phải có ít nhất 3 ký tự").max(200),
  category: z.string().min(1, "Vui lòng chọn danh mục"),
  productType: z.enum(['pet', 'food', 'toy', 'cage', 'clothing', 'accessory', 'healthcare'], {
    errorMap: () => ({ message: "Vui lòng chọn loại sản phẩm" })
  }),
  petInfo: petInfoSchema.optional(),
  suitableFor: suitableForSchema.optional(),
  price: z.number().positive("Giá phải lớn hơn 0"),
  originalPrice: z.number().positive().optional().nullable(),
  stock: z.number().int().min(0, "Tồn kho không được âm"),
  description: z.string().min(10, "Mô tả phải có ít nhất 10 ký tự"),
  shortDescription: z.string().max(500).optional(),
  brand: z.string().min(1, "Vui lòng nhập thương hiệu"),
  origin: z.string().min(1, "Vui lòng nhập xuất xứ"),
  sku: z.string().optional().nullable(),
  images: z.array(z.object({
    url: z.string().min(1, "URL ảnh không được để trống").refine(
      (val) => val.startsWith('http://') || val.startsWith('https://') || val.startsWith('/'),
      { message: "URL ảnh phải là đường dẫn hợp lệ (http://, https://, hoặc /)" }
    ),
    alt: z.string().optional(),
    isPrimary: z.boolean()
  })).min(1, "Cần ít nhất 1 ảnh sản phẩm"),
  featured: z.boolean().default(false),
  isActive: z.boolean().default(true),
}).refine((data) => {
  if (data.productType === 'pet') {
    return !!data.petInfo;
  }
  return true;
}, {
  message: "Thông tin thú cưng là bắt buộc khi loại sản phẩm là 'Thú cưng'",
  path: ['petInfo'],
})

type ProductFormData = z.infer<typeof productSchema>

interface Category {
  id: string
  name: string
  slug: string
}

export default function EditProductPage() {
  const router = useRouter()
  const params = useParams()
  const productId = params.id as string

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [categories, setCategories] = useState<Category[]>([])
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [imageUrls, setImageUrls] = useState<string[]>([])
  const [imageInputValue, setImageInputValue] = useState("")
  const [isUploadingImages, setIsUploadingImages] = useState(false)

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      category: "",
      productType: undefined,
      petInfo: undefined,
      suitableFor: undefined,
      price: 0,
      originalPrice: null,
      stock: 0,
      description: "",
      shortDescription: "",
      brand: "",
      origin: "",
      sku: "",
      images: [],
      featured: false,
      isActive: true,
    },
  })

  const productType = form.watch('productType')

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories?active=true', {
          credentials: 'include',
        })
        if (response.ok) {
          const result = await response.json()
          setCategories(result.data?.categories || [])
        }
      } catch (error) {
        console.error('Error fetching categories:', error)
      } finally {
        setLoadingCategories(false)
      }
    }

    fetchCategories()
  }, [])

  // Fetch product data
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(`/api/products/${productId}`, {
          credentials: 'include',
        })

        if (response.ok) {
          const result = await response.json()
          const product = result.data?.product

          if (product) {
            // Extract image URLs
            const imgs = product.images?.map((img: any) => img.url) || []
            setImageUrls(imgs)

            // Reset form with product data
            form.reset({
              name: product.name || "",
              category: typeof product.category === 'object' ? product.category._id || product.category.id : product.category,
              productType: product.productType,
              petInfo: product.petInfo || undefined,
              suitableFor: product.suitableFor || undefined,
              price: Number(product.price) || 0,
              originalPrice: product.originalPrice ? Number(product.originalPrice) : null,
              stock: Number(product.stock) || 0,
              description: product.description || "",
              shortDescription: product.shortDescription || undefined,
              brand: product.brand || "",
              origin: product.origin || "",
              sku: product.sku || undefined,
              images: product.images || [],
              featured: Boolean(product.featured),
              isActive: product.isActive ?? true,
            })
          }
        } else {
          toast({
            title: "Lỗi",
            description: "Không tìm thấy sản phẩm",
            variant: "destructive",
          })
          router.push("/admin/products")
        }
      } catch (error) {
        console.error('Error fetching product:', error)
        toast({
          title: "Lỗi kết nối",
          description: "Không thể tải thông tin sản phẩm",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    if (productId) {
      fetchProduct()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId])

  // Add image URL
  const handleAddImage = () => {
    if (!imageInputValue.trim()) return

    try {
      new URL(imageInputValue)
      const newImages = [...imageUrls, imageInputValue]
      setImageUrls(newImages)

      const images = newImages.map((url, idx) => ({
        url,
        alt: form.getValues('name') || 'Product image',
        isPrimary: idx === 0
      }))
      form.setValue('images', images, { shouldValidate: true })

      setImageInputValue("")
    } catch {
      toast({
        title: "URL không hợp lệ",
        description: "Vui lòng nhập URL ảnh hợp lệ",
        variant: "destructive",
      })
    }
  }

  // Remove image
  const handleRemoveImage = (index: number) => {
    const newImages = imageUrls.filter((_, idx) => idx !== index)
    setImageUrls(newImages)

    const images = newImages.map((url, idx) => ({
      url,
      alt: form.getValues('name') || 'Product image',
      isPrimary: idx === 0
    }))
    form.setValue('images', images, { shouldValidate: true })
  }

  // Upload images from device
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    const validFiles: File[] = []
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      if (!file.type.startsWith('image/')) {
        toast({
          title: "File không hợp lệ",
          description: `${file.name} không phải là file ảnh`,
          variant: "destructive",
        })
        continue
      }
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File quá lớn",
          description: `${file.name} vượt quá 5MB`,
          variant: "destructive",
        })
        continue
      }
      validFiles.push(file)
    }

    if (validFiles.length === 0) return

    setIsUploadingImages(true)

    try {
      const formData = new FormData()
      validFiles.forEach(file => {
        formData.append('images', file)
      })

      const response = await fetch('/api/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })

      const result = await response.json()

      if (response.ok) {
        const uploadedImages = result.data?.images || []
        const newUrls = uploadedImages.map((img: any) => img.url)
        const allUrls = [...imageUrls, ...newUrls]
        setImageUrls(allUrls)

        const images = allUrls.map((url, idx) => ({
          url,
          alt: form.getValues('name') || 'Product image',
          isPrimary: idx === 0
        }))
        form.setValue('images', images, { shouldValidate: true })

        toast({
          title: "Thành công",
          description: `Đã upload ${validFiles.length} ảnh`,
        })
      } else {
        toast({
          title: "Lỗi upload",
          description: result.error?.message || "Không thể upload ảnh",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Upload error:', error)
      toast({
        title: "Lỗi kết nối",
        description: "Không thể upload ảnh",
        variant: "destructive",
      })
    } finally {
      setIsUploadingImages(false)
      event.target.value = ''
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const files = e.dataTransfer.files
    if (!files || files.length === 0) return

    const input = document.createElement('input')
    input.type = 'file'
    input.multiple = true

    const dataTransfer = new DataTransfer()
    for (let i = 0; i < files.length; i++) {
      dataTransfer.items.add(files[i])
    }
    input.files = dataTransfer.files

    const event = { target: input } as React.ChangeEvent<HTMLInputElement>
    await handleFileUpload(event)
  }

  const onSubmit = async (data: ProductFormData) => {
    setIsSubmitting(true)

    try {
      // Validate images before sending
      console.log('Submitting product data:', data)
      console.log('Images:', data.images)

      const response = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (response.ok) {
        toast({
          title: "Thành công",
          description: "Sản phẩm đã được cập nhật",
        })
        router.push("/admin/products")
        router.refresh()
      } else {
        // Show more detailed error for validation errors
        let errorMessage = result.error?.message || "Không thể cập nhật sản phẩm"

        if (response.status === 422 && result.error?.details) {
          // Format validation errors
          const validationErrors = result.error.details.map((err: any) =>
            `${err.path.join('.')}: ${err.message}`
          ).join(', ')
          errorMessage = `Lỗi xác thực: ${validationErrors}`
        }

        console.error('API Error:', result)

        toast({
          title: "Lỗi",
          description: errorMessage,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Error updating product:', error)
      toast({
        title: "Lỗi kết nối",
        description: "Không thể kết nối tới server",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/products">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Chỉnh sửa sản phẩm</h1>
          <p className="text-muted-foreground">Cập nhật thông tin sản phẩm</p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Information */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Thông tin cơ bản</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tên sản phẩm *</FormLabel>
                        <FormControl>
                          <Input placeholder="Sữa Enfamil A+ 1 - 900g" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="shortDescription"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mô tả ngắn</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Mô tả ngắn gọn về sản phẩm (tối đa 500 ký tự)"
                            className="min-h-20"
                            value={field.value ?? ''}
                            onChange={field.onChange}
                          />
                        </FormControl>
                        <FormDescription>Hiển thị trong kết quả tìm kiếm và danh sách sản phẩm</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mô tả chi tiết *</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Nhập mô tả chi tiết về sản phẩm..." className="min-h-32" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="brand"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Thương hiệu *</FormLabel>
                          <FormControl>
                            <Input placeholder="Enfamil" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="origin"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Xuất xứ *</FormLabel>
                          <FormControl>
                            <Input placeholder="Mỹ" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="sku"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mã SKU</FormLabel>
                        <FormControl>
                          <Input placeholder="ENF-A1-900" value={field.value ?? ''} onChange={field.onChange} />
                        </FormControl>
                        <FormDescription>Mã sản phẩm duy nhất</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Hình ảnh sản phẩm *</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Upload from device */}
                  <div
                    className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer"
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById('file-upload-edit')?.click()}
                  >
                    <input
                      id="file-upload-edit"
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                      disabled={isUploadingImages}
                    />
                    {isUploadingImages ? (
                      <>
                        <Loader2 className="h-12 w-12 mx-auto mb-4 text-primary animate-spin" />
                        <p className="text-sm text-muted-foreground">Đang upload ảnh...</p>
                      </>
                    ) : (
                      <>
                        <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                        <p className="text-sm font-medium text-foreground mb-2">
                          Kéo thả ảnh vào đây hoặc click để chọn
                        </p>
                        <p className="text-xs text-muted-foreground">
                          PNG, JPG, WEBP (tối đa 5MB mỗi ảnh)
                        </p>
                      </>
                    )}
                  </div>

                  {/* Or add by URL */}
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-background px-2 text-muted-foreground">Hoặc</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Input
                      placeholder="Nhập URL ảnh từ internet"
                      value={imageInputValue}
                      onChange={(e) => setImageInputValue(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddImage())}
                      disabled={isUploadingImages}
                    />
                    <Button
                      type="button"
                      onClick={handleAddImage}
                      variant="secondary"
                      disabled={isUploadingImages}
                    >
                      Thêm URL
                    </Button>
                  </div>

                  {/* Image preview grid */}
                  {imageUrls.length > 0 && (
                    <div className="grid grid-cols-3 gap-4 mt-4">
                      {imageUrls.map((url, index) => (
                        <div key={index} className="relative group aspect-square rounded-lg overflow-hidden border border-border">
                          <Image
                            src={url}
                            alt={`Product image ${index + 1}`}
                            fill
                            className="object-cover"
                          />
                          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              type="button"
                              size="icon"
                              variant="destructive"
                              className="h-6 w-6"
                              onClick={() => handleRemoveImage(index)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                          {index === 0 && (
                            <div className="absolute bottom-0 left-0 right-0 bg-primary/90 text-primary-foreground text-xs py-1 text-center">
                              Ảnh chính
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Phân loại</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Danh mục *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value} disabled={loadingCategories}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={loadingCategories ? "Đang tải..." : "Chọn danh mục"} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.map((cat) => (
                              <SelectItem key={cat.id} value={cat.id}>
                                {cat.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="ageGroup"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Độ tuổi *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Chọn độ tuổi" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="0-6">0-6 tháng</SelectItem>
                            <SelectItem value="6-12">6-12 tháng</SelectItem>
                            <SelectItem value="1-3">1-3 tuổi</SelectItem>
                            <SelectItem value="3+">Trên 3 tuổi</SelectItem>
                            <SelectItem value="all">Mọi lứa tuổi</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Giá & Tồn kho</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Giá bán *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="485000"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormDescription>Đơn vị: VNĐ</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="originalPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Giá gốc</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="520000"
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
                          />
                        </FormControl>
                        <FormDescription>Để trống nếu không có giảm giá</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="stock"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Số lượng tồn kho *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="50"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Cài đặt</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="featured"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Sản phẩm nổi bật</FormLabel>
                          <FormDescription>
                            Hiển thị sản phẩm này trong danh sách nổi bật
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Kích hoạt</FormLabel>
                          <FormDescription>
                            Cho phép hiển thị sản phẩm trên website
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Debug Panel - Hiển thị validation errors */}
          {Object.keys(form.formState.errors).length > 0 && (
            <div className="bg-destructive/10 border border-destructive rounded-lg p-4">
              <h3 className="font-semibold text-destructive mb-2">Lỗi validation:</h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                {Object.entries(form.formState.errors).map(([field, error]: [string, any]) => (
                  <li key={field} className="text-destructive">
                    <strong>{field}:</strong> {error?.message || JSON.stringify(error)}
                  </li>
                ))}
              </ul>
              <div className="mt-4 text-xs">
                <strong>Images value:</strong> {JSON.stringify(form.getValues('images'))}
              </div>
              <div className="mt-2 text-xs">
                <strong>Image URLs count:</strong> {imageUrls.length}
              </div>
              <div className="mt-2 text-xs">
                <strong>Form valid:</strong> {form.formState.isValid ? 'Yes' : 'No'}
              </div>
              <div className="mt-2 text-xs">
                <strong>Form dirty:</strong> {form.formState.isDirty ? 'Yes' : 'No'}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-6 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ cursor: isSubmitting ? 'not-allowed' : 'pointer' }}
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting ? "Đang cập nhật..." : "Cập nhật sản phẩm"}
            </button>
            <button
              type="button"
              onClick={() => router.push("/admin/products")}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground h-10 px-6 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ cursor: isSubmitting ? 'not-allowed' : 'pointer' }}
            >
              Hủy
            </button>
          </div>
        </form>
      </Form>
    </div>
  )
}
