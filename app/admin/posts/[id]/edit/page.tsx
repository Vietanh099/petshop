"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { ArrowLeft, Trash2 } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

const postSchema = z.object({
  title: z.string().min(10, "Tiêu đề phải có ít nhất 10 ký tự"),
  slug: z.string().min(5, "Slug phải có ít nhất 5 ký tự"),
  category: z.string().min(1, "Vui lòng chọn danh mục"),
  author: z.string().min(2, "Vui lòng nhập tên tác giả"),
  excerpt: z.string().min(50, "Mô tả ngắn phải có ít nhất 50 ký tự"),
  content: z.string().min(100, "Nội dung phải có ít nhất 100 ký tự"),
  status: z.enum(["draft", "published"]),
  image: z.string().url("Vui lòng nhập URL hình ảnh hợp lệ").optional().or(z.literal("")),
})

type PostFormData = z.infer<typeof postSchema>

export default function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [postId, setPostId] = useState<string>("")

  const form = useForm<PostFormData>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: "",
      slug: "",
      category: "",
      author: "",
      excerpt: "",
      content: "",
      status: "draft",
      image: "",
    },
  })

  useEffect(() => {
    const getParams = async () => {
      const { id } = await params
      setPostId(id)
    }
    
    getParams()
  }, [params])

  useEffect(() => {
    if (!postId) return
    
    // Simulate fetching post data
    const fetchPost = async () => {
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Mock data
      const mockPost = {
        title: "Dinh dưỡng cho bé 0-6 tháng tuổi",
        slug: "dinh-duong-cho-be-0-6-thang",
        category: "dinh-duong",
        author: "BS. Nguyễn Thị Lan",
        excerpt:
          "Giai đoạn 0-6 tháng tuổi là thời kỳ quan trọng trong sự phát triển của bé. Sữa mẹ là nguồn dinh dưỡng tốt nhất và duy nhất mà bé cần trong giai đoạn này.",
        content: "Sữa mẹ chứa đầy đủ các chất dinh dưỡng cần thiết cho sự phát triển toàn diện của bé...",
        status: "published" as const,
        image: "/placeholder.svg?height=400&width=800",
      }

      form.reset(mockPost)
      setIsLoading(false)
    }

    fetchPost()
  }, [postId, form])

  const onSubmit = async (data: PostFormData) => {
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))

    console.log("Updated post data:", data)

    toast({
      title: "Thành công!",
      description: "Bài viết đã được cập nhật.",
    })

    router.push("/admin/posts")
  }

  const handleDelete = async () => {
    if (!confirm("Bạn có chắc chắn muốn xóa bài viết này?")) return

    setIsDeleting(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))

    toast({
      title: "Đã xóa!",
      description: "Bài viết đã được xóa thành công.",
    })

    router.push("/admin/posts")
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Đang tải...</p>
        </div>
      </div>
    )
  }

  return (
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
        <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
          <Trash2 className="h-4 w-4 mr-2" />
          {isDeleting ? "Đang xóa..." : "Xóa bài viết"}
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
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="slug"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Slug (URL) *</FormLabel>
                        <FormControl>
                          <Input placeholder="dinh-duong-cho-be-0-6-thang" {...field} />
                        </FormControl>
                        <FormDescription>URL thân thiện cho bài viết</FormDescription>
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
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Trạng thái *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Chọn trạng thái" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="draft">Bản nháp</SelectItem>
                            <SelectItem value="published">Đã xuất bản</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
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
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Chọn danh mục" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="dinh-duong">Dinh dưỡng</SelectItem>
                            <SelectItem value="cham-soc">Chăm sóc bé</SelectItem>
                            <SelectItem value="suc-khoe">Sức khỏe</SelectItem>
                            <SelectItem value="kien-thuc">Kiến thức</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="author"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tác giả *</FormLabel>
                        <FormControl>
                          <Input placeholder="Nhập tên tác giả..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="image"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hình ảnh</FormLabel>
                        <FormControl>
                          <Input placeholder="https://example.com/image.jpg" {...field} />
                        </FormControl>
                        <FormDescription>URL hình ảnh đại diện</FormDescription>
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
  )
}
