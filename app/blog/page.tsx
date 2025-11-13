"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Calendar, User, ArrowRight, Loader2 } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"

interface Post {
  id: string
  title: string
  slug: string
  excerpt: string
  category: string
  author: {
    fullName: string
  } | null
  featuredImage?: string
  publishedAt: string
  readingTime: number
  viewCount: number
}

const categories = ["Tất cả", "Chăm sóc thú cưng", "Dinh dưỡng", "Sức khỏe", "Huấn luyện", "Sản phẩm", "Tin tức"]

export default function BlogPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("Tất cả")
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const { toast } = useToast()

  useEffect(() => {
    fetchPosts()
  }, [page, selectedCategory])

  const fetchPosts = async () => {
    try {
      setLoading(true)
      let url = `/api/posts?page=${page}&limit=12`

      if (selectedCategory !== "Tất cả") {
        url += `&category=${encodeURIComponent(selectedCategory)}`
      }

      const response = await fetch(url)
      const data = await response.json()

      if (data.success) {
        setPosts(data.data || [])
        if (data.metadata?.pagination) {
          setTotalPages(data.metadata.pagination.totalPages)
        }
      } else {
        toast({
          title: "Lỗi",
          description: data.message || "Không thể tải danh sách bài viết",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Error fetching posts:', error)
      toast({
        title: "Lỗi",
        description: "Không thể kết nối đến server",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    })
  }

  const filteredPosts = posts.filter((post) =>
    post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    post.excerpt.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category)
    setPage(1) // Reset to first page when category changes
  }
  return (
    <>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/20 via-background to-secondary/20 py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
                Kiến thức chăm sóc thú cưng
              </h1>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Chia sẻ kiến thức, kinh nghiệm và bí quyết chăm sóc thú cưng từ các chuyên gia hàng đầu
              </p>
              <div className="relative max-w-xl mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Tìm kiếm bài viết..."
                  className="pl-12 h-12 bg-card border-border"
                  value={searchQuery}
                  onChange={handleSearch}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="border-b border-border bg-card/50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex gap-2 overflow-x-auto pb-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={category === selectedCategory ? "default" : "outline"}
                  className={category === selectedCategory ? "" : "bg-transparent"}
                  onClick={() => handleCategoryChange(category)}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </section>

        {/* Blog Posts */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            {loading ? (
              <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                  <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
                  <p className="text-muted-foreground">Đang tải bài viết...</p>
                </div>
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  {searchQuery ? "Không tìm thấy bài viết nào" : "Chưa có bài viết nào"}
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredPosts.map((post) => (
                  <Link key={post.slug} href={`/blog/${post.slug}`}>
                    <Card className="h-full hover:shadow-lg transition-all duration-300 overflow-hidden group">
                      <div className="relative aspect-video overflow-hidden bg-muted">
                        <Image
                          src={post.featuredImage || "/placeholder.svg"}
                          alt={post.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <Badge className="absolute top-4 left-4 bg-primary text-primary-foreground">
                          {post.category}
                        </Badge>
                      </div>
                      <CardContent className="p-6">
                        <h3 className="text-xl font-bold text-foreground mb-3 line-clamp-2 group-hover:text-primary transition-colors leading-relaxed">
                          {post.title}
                        </h3>
                        <p className="text-muted-foreground mb-4 line-clamp-3 leading-relaxed">{post.excerpt}</p>
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <div className="flex items-center gap-4">
                            <span className="flex items-center gap-1">
                              <User className="h-4 w-4" />
                              {post.author?.fullName || 'Admin'}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {formatDate(post.publishedAt)}
                            </span>
                          </div>
                        </div>
                        <div className="mt-2 text-sm text-muted-foreground">
                          {post.readingTime} phút đọc • {post.viewCount.toLocaleString('vi-VN')} lượt xem
                        </div>
                        <div className="mt-4 flex items-center text-primary font-medium group-hover:gap-2 transition-all">
                          Đọc thêm
                          <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}

            {/* Pagination */}
            {!loading && filteredPosts.length > 0 && totalPages > 1 && (
              <div className="mt-12 flex justify-center gap-2">
                <Button
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  Trước
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <Button
                    key={pageNum}
                    variant={page === pageNum ? "default" : "outline"}
                    onClick={() => setPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  disabled={page === totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  Sau
                </Button>
              </div>
            )}
          </div>
        </section>
    </>
  )
}
