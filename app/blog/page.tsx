import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Calendar, User, ArrowRight } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

// Mock data
const blogPosts = [
  {
    slug: "dinh-duong-cho-be-0-6-thang",
    title: "Dinh dưỡng cho bé 0-6 tháng: Những điều mẹ cần biết",
    excerpt:
      "Giai đoạn 0-6 tháng là thời kỳ quan trọng nhất trong sự phát triển của bé. Cùng tìm hiểu về dinh dưỡng phù hợp cho bé trong giai đoạn này.",
    image: "/placeholder.svg?height=400&width=600",
    category: "Dinh dưỡng",
    author: "BS. Nguyễn Thị Lan",
    date: "15/10/2024",
    readTime: "5 phút đọc",
  },
  {
    slug: "cach-chon-sua-phu-hop",
    title: "Cách chọn sữa phù hợp với độ tuổi của bé",
    excerpt:
      "Việc lựa chọn sữa phù hợp với từng độ tuổi của bé là vô cùng quan trọng. Bài viết này sẽ giúp mẹ hiểu rõ hơn về các loại sữa và cách chọn lựa.",
    image: "/placeholder.svg?height=400&width=600",
    category: "Hướng dẫn",
    author: "Trần Minh Anh",
    date: "12/10/2024",
    readTime: "7 phút đọc",
  },
  {
    slug: "phat-trien-tri-nao-cho-be",
    title: "Phát triển trí não cho bé từ 0-3 tuổi",
    excerpt:
      "Giai đoạn 0-3 tuổi là thời kỳ vàng để phát triển trí não cho bé. Cùng khám phá những phương pháp hiệu quả nhất.",
    image: "/placeholder.svg?height=400&width=600",
    category: "Phát triển",
    author: "BS. Lê Văn Minh",
    date: "10/10/2024",
    readTime: "6 phút đọc",
  },
  {
    slug: "cham-soc-be-so-sinh",
    title: "Chăm sóc bé sơ sinh: Kinh nghiệm từ chuyên gia",
    excerpt:
      "Những ngày đầu chăm sóc bé sơ sinh luôn là thử thách với các bậc phụ huynh. Hãy cùng học hỏi kinh nghiệm từ các chuyên gia.",
    image: "/placeholder.svg?height=400&width=600",
    category: "Chăm sóc",
    author: "Phạm Thu Hà",
    date: "08/10/2024",
    readTime: "8 phút đọc",
  },
  {
    slug: "tang-cuong-mien-dich-cho-be",
    title: "Tăng cường miễn dịch cho bé trong mùa đông",
    excerpt: "Mùa đông là thời điểm bé dễ bị ốm. Cùng tìm hiểu cách tăng cường hệ miễn dịch để bảo vệ sức khỏe cho bé.",
    image: "/placeholder.svg?height=400&width=600",
    category: "Sức khỏe",
    author: "BS. Hoàng Minh Tuấn",
    date: "05/10/2024",
    readTime: "5 phút đọc",
  },
  {
    slug: "thuc-don-an-dam-cho-be",
    title: "Thực đơn ăn dặm khoa học cho bé 6-12 tháng",
    excerpt:
      "Ăn dặm đúng cách giúp bé phát triển toàn diện. Khám phá thực đơn ăn dặm khoa học và phù hợp với bé 6-12 tháng.",
    image: "/placeholder.svg?height=400&width=600",
    category: "Dinh dưỡng",
    author: "Nguyễn Thị Mai",
    date: "01/10/2024",
    readTime: "10 phút đọc",
  },
]

const categories = ["Tất cả", "Dinh dưỡng", "Hướng dẫn", "Phát triển", "Chăm sóc", "Sức khỏe"]

export default function BlogPage() {
  return (
    <>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/20 via-background to-secondary/20 py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
                Kiến thức nuôi dạy con
              </h1>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Chia sẻ kiến thức, kinh nghiệm và bí quyết chăm sóc bé từ các chuyên gia hàng đầu
              </p>
              <div className="relative max-w-xl mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input type="search" placeholder="Tìm kiếm bài viết..." className="pl-12 h-12 bg-card border-border" />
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
                  variant={category === "Tất cả" ? "default" : "outline"}
                  className={category === "Tất cả" ? "" : "bg-transparent"}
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
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {blogPosts.map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}`}>
                  <Card className="h-full hover:shadow-lg transition-all duration-300 overflow-hidden group">
                    <div className="relative aspect-video overflow-hidden bg-muted">
                      <Image
                        src={post.image || "/placeholder.svg"}
                        alt={post.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <Badge className="absolute top-4 left-4 bg-primary text-primary-foreground">
                        {post.category}
                      </Badge>
                    </div>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-bold text-foreground mb-3 line-clamp-2 group-hover:text-primary-foreground transition-colors leading-relaxed">
                        {post.title}
                      </h3>
                      <p className="text-muted-foreground mb-4 line-clamp-3 leading-relaxed">{post.excerpt}</p>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <User className="h-4 w-4" />
                            {post.author}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {post.date}
                          </span>
                        </div>
                      </div>
                      <div className="mt-4 flex items-center text-primary-foreground font-medium group-hover:gap-2 transition-all">
                        Đọc thêm
                        <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-12 flex justify-center gap-2">
              <Button variant="outline" disabled>
                Trước
              </Button>
              <Button variant="default">1</Button>
              <Button variant="outline">2</Button>
              <Button variant="outline">3</Button>
              <Button variant="outline">Sau</Button>
            </div>
          </div>
        </section>
    </>
  )
}
