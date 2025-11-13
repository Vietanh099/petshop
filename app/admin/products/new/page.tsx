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
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { ArrowLeft, Upload, X, Loader2 } from "lucide-react"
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
  // If productType is 'pet', petInfo is required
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

export default function NewProductPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [imageUrls, setImageUrls] = useState<string[]>([])
  const [imageInputValue, setImageInputValue] = useState("")
  const [isUploadingImages, setIsUploadingImages] = useState(false)

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    mode: "onChange",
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

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories?active=true', {
          credentials: 'include',
        })
        if (response.ok) {
          const result = await response.json()
          setCategories(result.data?.categories || [])
        } else {
          toast({
            title: "Lỗi tải danh mục",
            description: "Không thể tải danh sách danh mục",
            variant: "destructive",
          })
        }
      } catch (error) {
        console.error('Error fetching categories:', error)
        toast({
          title: "Lỗi kết nối",
          description: "Không thể kết nối tới server",
          variant: "destructive",
        })
      } finally {
        setLoadingCategories(false)
      }
    }

    fetchCategories()
  }, [])

  // Add image URL
  const handleAddImage = () => {
    if (!imageInputValue.trim()) return

    try {
      new URL(imageInputValue) // Validate URL
      const newImages = [...imageUrls, imageInputValue]
      setImageUrls(newImages)

      // Update form
      const productName = form.getValues('name')
      const images = newImages.map((url, idx) => ({
        url: url,
        alt: productName && productName.trim() ? productName : 'Product image',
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

    const productName = form.getValues('name')
    const images = newImages.map((url, idx) => ({
      url: url,
      alt: productName && productName.trim() ? productName : 'Product image',
      isPrimary: idx === 0
    }))
    form.setValue('images', images, { shouldValidate: true })
  }

  // Upload images from device
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    // Validate files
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

        // Update form
        const productName = form.getValues('name')
        const images = allUrls.map((url, idx) => ({
          url: url,
          alt: productName && productName.trim() ? productName : 'Product image',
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

  // Handle drag and drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const files = e.dataTransfer.files
    if (!files || files.length === 0) return

    // Create a fake input event to reuse handleFileUpload
    const input = document.createElement('input')
    input.type = 'file'
    input.multiple = true

    // Transfer files to input
    const dataTransfer = new DataTransfer()
    for (let i = 0; i < files.length; i++) {
      dataTransfer.items.add(files[i])
    }
    input.files = dataTransfer.files

    // Trigger upload
    const event = { target: input } as React.ChangeEvent<HTMLInputElement>
    await handleFileUpload(event)
  }

  const onSubmit = async (data: ProductFormData) => {
    console.log('=== SUBMITTING DATA ===')
    console.log('Data to submit:', JSON.stringify(data, null, 2))

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(data),
      })

      const result = await response.json()
      console.log('=== API RESPONSE ===')
      console.log('Status:', response.status)
      console.log('Result:', result)

      if (response.ok) {
        toast({
          title: "Thành công",
          description: "Sản phẩm đã được tạo thành công",
        })
        router.push("/admin/products")
        router.refresh()
      } else {
        console.error('API Error:', result)
        toast({
          title: "Lỗi",
          description: result.error?.message || JSON.stringify(result.error?.details) || "Không thể tạo sản phẩm",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Error creating product:', error)
      toast({
        title: "Lỗi kết nối",
        description: "Không thể kết nối tới server",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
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
          <h1 className="text-3xl font-bold text-foreground">Thêm sản phẩm mới</h1>
          <p className="text-muted-foreground">Nhập thông tin sản phẩm thú cưng mới</p>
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
                          <Input placeholder="Golden Retriever con - 3 tháng tuổi" {...field} />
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
                          <Textarea placeholder="Mô tả ngắn gọn về sản phẩm (tối đa 500 ký tự)" className="min-h-20" {...field} />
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
                            <Input placeholder="Royal Canin, Pedigree..." {...field} />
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
                            <Input placeholder="Việt Nam, Pháp..." {...field} />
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
                          <Input placeholder="PET-DOG-001" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormDescription>Mã sản phẩm duy nhất (để trống để tự động tạo)</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Conditional Fields: Pet Info or Suitable For */}
              {productType === 'pet' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Thông tin thú cưng</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="petInfo.species"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Loài *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Chọn loài" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="dog">Chó</SelectItem>
                              <SelectItem value="cat">Mèo</SelectItem>
                              <SelectItem value="bird">Chim</SelectItem>
                              <SelectItem value="hamster">Hamster</SelectItem>
                              <SelectItem value="rabbit">Thỏ</SelectItem>
                              <SelectItem value="fish">Cá</SelectItem>
                              <SelectItem value="reptile">Bò sát</SelectItem>
                              <SelectItem value="other">Khác</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="petInfo.breed"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Giống</FormLabel>
                            <FormControl>
                              <Input placeholder="Golden Retriever, Mèo Ba Tư..." {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="petInfo.age"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tuổi</FormLabel>
                            <FormControl>
                              <Input placeholder="3 tháng, 1 năm..." {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="petInfo.gender"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Giới tính</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Chọn giới tính" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="male">Đực</SelectItem>
                                <SelectItem value="female">Cái</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="petInfo.color"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Màu sắc</FormLabel>
                            <FormControl>
                              <Input placeholder="Vàng, Trắng đen..." {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="petInfo.size"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Kích thước</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Chọn kích thước" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="small">Nhỏ</SelectItem>
                                <SelectItem value="medium">Vừa</SelectItem>
                                <SelectItem value="large">Lớn</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="petInfo.weight"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Cân nặng (kg)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="0.1"
                                placeholder="5.5"
                                {...field}
                                onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                value={field.value || ''}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="petInfo.healthStatus"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tình trạng sức khỏe</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Khỏe mạnh, đã tiêm phòng đầy đủ..." className="min-h-20" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="petInfo.vaccinated"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Đã tiêm phòng</FormLabel>
                            <FormDescription>
                              Thú cưng đã được tiêm phòng đầy đủ
                            </FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="petInfo.temperament"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tính cách</FormLabel>
                          <FormControl>
                            <Input placeholder="Hiền lành, năng động, thân thiện..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="petInfo.specialNeeds"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nhu cầu đặc biệt</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Nếu có nhu cầu chăm sóc đặc biệt..." className="min-h-20" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              )}

              {productType && productType !== 'pet' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Phù hợp cho</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="suitableFor.species"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Loài thú cưng *</FormLabel>
                          <FormDescription>Chọn tất cả loài phù hợp</FormDescription>
                          <div className="grid grid-cols-2 gap-3 mt-2">
                            {['dog', 'cat', 'bird', 'hamster', 'rabbit', 'fish', 'reptile', 'all'].map((species) => (
                              <FormItem key={species} className="flex flex-row items-start space-x-3 space-y-0">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(species as any)}
                                    onCheckedChange={(checked) => {
                                      const current = field.value || []
                                      if (checked) {
                                        field.onChange([...current, species])
                                      } else {
                                        field.onChange(current.filter((s) => s !== species))
                                      }
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal">
                                  {species === 'dog' ? 'Chó' :
                                   species === 'cat' ? 'Mèo' :
                                   species === 'bird' ? 'Chim' :
                                   species === 'hamster' ? 'Hamster' :
                                   species === 'rabbit' ? 'Thỏ' :
                                   species === 'fish' ? 'Cá' :
                                   species === 'reptile' ? 'Bò sát' :
                                   'Tất cả'}
                                </FormLabel>
                              </FormItem>
                            ))}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="suitableFor.petSize"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Kích thước thú cưng</FormLabel>
                          <FormDescription>Chọn kích thước phù hợp (nếu áp dụng)</FormDescription>
                          <div className="flex gap-3 mt-2">
                            {['small', 'medium', 'large', 'all'].map((size) => (
                              <FormItem key={size} className="flex flex-row items-start space-x-3 space-y-0">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(size as any)}
                                    onCheckedChange={(checked) => {
                                      const current = field.value || []
                                      if (checked) {
                                        field.onChange([...current, size])
                                      } else {
                                        field.onChange(current.filter((s) => s !== size))
                                      }
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal">
                                  {size === 'small' ? 'Nhỏ' :
                                   size === 'medium' ? 'Vừa' :
                                   size === 'large' ? 'Lớn' :
                                   'Tất cả'}
                                </FormLabel>
                              </FormItem>
                            ))}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="suitableFor.petAge"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Độ tuổi thú cưng</FormLabel>
                          <FormDescription>Chọn độ tuổi phù hợp (nếu áp dụng)</FormDescription>
                          <div className="grid grid-cols-2 gap-3 mt-2">
                            {['puppy', 'kitten', 'junior', 'adult', 'senior', 'all'].map((age) => (
                              <FormItem key={age} className="flex flex-row items-start space-x-3 space-y-0">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(age as any)}
                                    onCheckedChange={(checked) => {
                                      const current = field.value || []
                                      if (checked) {
                                        field.onChange([...current, age])
                                      } else {
                                        field.onChange(current.filter((a) => a !== age))
                                      }
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal">
                                  {age === 'puppy' ? 'Chó con' :
                                   age === 'kitten' ? 'Mèo con' :
                                   age === 'junior' ? 'Trẻ' :
                                   age === 'adult' ? 'Trưởng thành' :
                                   age === 'senior' ? 'Già' :
                                   'Tất cả'}
                                </FormLabel>
                              </FormItem>
                            ))}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              )}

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
                    onClick={() => document.getElementById('file-upload')?.click()}
                  >
                    <input
                      id="file-upload"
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

                  {/* Show validation error */}
                  {form.formState.errors.images && (
                    <p className="text-sm text-destructive mt-2">
                      {form.formState.errors.images.message || 'Cần ít nhất 1 ảnh sản phẩm'}
                    </p>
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
                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={loadingCategories}>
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
                    name="productType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Loại sản phẩm *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Chọn loại sản phẩm" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="pet">Thú cưng</SelectItem>
                            <SelectItem value="food">Thức ăn</SelectItem>
                            <SelectItem value="toy">Đồ chơi</SelectItem>
                            <SelectItem value="cage">Chuồng & nơi ở</SelectItem>
                            <SelectItem value="clothing">Quần áo</SelectItem>
                            <SelectItem value="accessory">Phụ kiện</SelectItem>
                            <SelectItem value="healthcare">Y tế & sức khỏe</SelectItem>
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
                            placeholder="15000000"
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
                            placeholder="18000000"
                            {...field}
                            value={field.value || ''}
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
                            placeholder="5"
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
              {isSubmitting ? "Đang lưu..." : "Thêm sản phẩm"}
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
