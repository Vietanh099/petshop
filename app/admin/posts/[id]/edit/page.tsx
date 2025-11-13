"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { ImageUpload } from "@/components/image-upload"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { ArrowLeft, Trash2, Loader2 } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

const postSchema = z.object({
  title: z.string().min(10, "Tiêu đề phải có ít nhất 10 ký tự").max(200, "Tiêu đề không được vượt quá 200 ký tự"),
  category: z.string().min(1, "Vui lòng chọn danh mục"),
  excerpt: z.string().min(50, "Mô tả ngắn phải có ít nhất 50 ký tự").max(500, "Mô tả ngắn không được vượt quá 500 ký tự"),
  content: z.string().min(100, "Nội dung phải có ít nhất 100 ký tự"),
  tags: z.string().min(1, "Vui lòng nhập ít nhất một tag"),
  isPublished: z.boolean(),
  featuredImage: z.string().optional().or(z.literal("")),
})

type PostFormData = z.infer<typeof postSchema>

export default function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [postSlug, setPostSlug] = useState<string>("")
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const form = useForm<PostFormData>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: "",
      category: "",
      excerpt: "",
      content: "",
      tags: "",
      isPublished: false,
      featuredImage: "",
    },
  })

  useEffect(() => {
    const getParams = async () => {
      const { id } = await params
      setPostSlug(id)
    }

    getParams()
  }, [params])

  useEffect(() => {
    if (!postSlug) return

    const fetchPost = async () => {
      try {
        const response = await fetch(`/api/posts/${postSlug}`)
        const result = await response.json()

        if (result.success) {
          const post = result.data.post
          form.reset({
            title: post.title,
            category: post.category,
            excerpt: post.excerpt,
            content: post.content,
            tags: post.tags.join(', '),
            isPublished: post.isPublished,
            featuredImage: post.featuredImage || "",
          })
        } else {
          toast({
            title: "Lỗi",
            description: result.message || "Không thể tải bài viết",
            variant: "destructive",
          })
          router.push("/admin/posts")
        }
      } catch (error) {
        console.error('Error fetching post:', error)
        toast({
          title: "Lỗi",
          description: "Không thể kết nối đến server",
          variant: "destructive",
        })
        router.push("/admin/posts")
      } finally {
        setIsLoading(false)
      }
    }

    fetchPost()
  }, [postSlug, form, router, toast])

  const onSubmit = async (data: PostFormData) => {
    try {
      setIsSubmitting(true)

      // Convert tags string to array
      const tagsArray = data.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0)

      if (tagsArray.length === 0) {
        toast({
          title: "Lỗi",
          description: "Vui lòng nhập ít nhất một tag",
          variant: "destructive",
        })
        return
      }

      // Prepare data for API
      const postData = {
        title: data.title,
        excerpt: data.excerpt,
        content: data.content,
        category: data.category,
        tags: tagsArray,
        isPublished: data.isPublished,
        featuredImage: data.featuredImage || undefined,
      }

      const response = await fetch(`/api/posts/${postSlug}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(postData),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Thành công!",
          description: "Bài viết đã được cập nhật.",
        })
        router.push("/admin/posts")
      } else {
        toast({
          title: "Lỗi",
          description: result.message || "Không thể cập nhật bài viết",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Error updating post:', error)
      toast({
        title: "Lỗi",
        description: "Không thể kết nối đến server",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    try {
      setIsDeleting(true)

      const response = await fetch(`/api/posts/${postSlug}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Đã xóa!",
          description: "Bài viết đã được xóa thành công.",
        })
        router.push("/admin/posts")
      } else {
        toast({
          title: "Lỗi",
          description: result.message || "Không thể xóa bài viết",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Error deleting post:', error)
      toast({
        title: "Lỗi",
        description: "Không thể kết nối đến server",
        variant: "destructive",
      })
    } finally {
      setIsDeleting(false)
      setShowDeleteDialog(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Đang tải...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/admin/posts">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Chỉnh sửa bài viết</h1>
              <p className="text-muted-foreground">Cập nhật thông tin bài viết</p>
            </div>
          </div>
          <Button variant="destructive" onClick={() => setShowDeleteDialog(true)}>
            <Trash2 className="h-4 w-4 mr-2" />
            Xóa bài viết
          </Button>
        </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Nội dung bài viết</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tiêu đề *</FormLabel>
                        <FormControl>
                          <Input placeholder="Nhập tiêu đề bài viết..." {...field} />
                        </FormControl>
                        <FormDescription>Slug (URL) sẽ được tự động tạo từ tiêu đề nếu thay đổi</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="excerpt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mô tả ngắn *</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Nhập mô tả ngắn cho bài viết..."
                            className="min-h-[100px]"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>Mô tả ngắn hiển thị trong danh sách bài viết</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nội dung *</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Nhập nội dung bài viết..." className="min-h-[400px]" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Xuất bản</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="isPublished"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                        <FormControl>
                          <input
                            type="checkbox"
                            checked={field.value}
                            onChange={field.onChange}
                            className="h-4 w-4 rounded border-gray-300"
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Xuất bản</FormLabel>
                          <FormDescription>
                            Bỏ chọn để lưu dưới dạng bản nháp
                          </FormDescription>
                        </div>
                      </FormItem>
                    )}
                  />

                  <div className="flex gap-2">
                    <Button type="submit" disabled={isSubmitting} className="flex-1">
                      {isSubmitting ? "Đang lưu..." : "Cập nhật"}
                    </Button>
                    <Button type="button" variant="outline" asChild>
                      <Link href="/admin/posts">Hủy</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Thông tin bài viết</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Danh mục *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Chọn danh mục" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Kiến thức nuôi con">Kiến thức nuôi con</SelectItem>
                            <SelectItem value="Dinh dưỡng">Dinh dưỡng</SelectItem>
                            <SelectItem value="Sức khỏe">Sức khỏe</SelectItem>
                            <SelectItem value="Làm mẹ">Làm mẹ</SelectItem>
                            <SelectItem value="Sản phẩm">Sản phẩm</SelectItem>
                            <SelectItem value="Tin tức">Tin tức</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="tags"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tags *</FormLabel>
                        <FormControl>
                          <Input placeholder="dinh dưỡng, chăm sóc bé, sức khỏe" {...field} />
                        </FormControl>
                        <FormDescription>Nhập các tag cách nhau bởi dấu phẩy</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="featuredImage"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <ImageUpload
                            value={field.value}
                            onChange={field.onChange}
                            label="Hình ảnh đại diện"
                            description="Tải lên hình ảnh cho bài viết (JPEG, PNG, WebP, GIF - tối đa 5MB)"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </Form>
      </div>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa bài viết</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa bài viết này? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Đang xóa...
                </>
              ) : (
                "Xóa"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
