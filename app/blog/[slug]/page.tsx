import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Calendar, User, Clock, Facebook, Twitter, LinkIcon, ArrowLeft } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

// Mock data
const blogPost = {
  slug: "dinh-duong-cho-be-0-6-thang",
  title: "Dinh dưỡng cho bé 0-6 tháng: Những điều mẹ cần biết",
  excerpt:
    "Giai đoạn 0-6 tháng là thời kỳ quan trọng nhất trong sự phát triển của bé. Cùng tìm hiểu về dinh dưỡng phù hợp cho bé trong giai đoạn này.",
  image: "/placeholder.svg?height=600&width=1200",
  category: "Dinh dưỡng",
  author: "BS. Nguyễn Thị Lan",
  date: "15/10/2024",
  readTime: "5 phút đọc",
  content: `
    <h2>Tầm quan trọng của dinh dưỡng giai đoạn 0-6 tháng</h2>
    <p>Giai đoạn từ 0-6 tháng tuổi là thời kỳ phát triển nhanh nhất trong đời người. Trong 6 tháng đầu đời, trọng lượng của bé tăng gấp đôi và chiều cao tăng khoảng 15-20cm. Đây là lúc não bộ phát triển mạnh mẽ nhất, tạo nền tảng cho sự phát triển trí tuệ sau này.</p>

    <h2>Sữa mẹ - Nguồn dinh dưỡng tốt nhất</h2>
    <p>Sữa mẹ là nguồn dinh dưỡng hoàn hảo và tự nhiên nhất cho bé trong 6 tháng đầu đời. Sữa mẹ chứa đầy đủ các chất dinh dưỡng cần thiết như protein, chất béo, vitamin và khoáng chất với tỷ lệ cân đối phù hợp với nhu cầu của bé.</p>

    <h3>Lợi ích của sữa mẹ:</h3>
    <ul>
      <li>Cung cấp kháng thể giúp tăng cường hệ miễn dịch</li>
      <li>Dễ tiêu hóa và hấp thu</li>
      <li>Giảm nguy cơ dị ứng và nhiễm trùng</li>
      <li>Tạo mối liên kết tình cảm giữa mẹ và con</li>
      <li>Giúp phát triển não bộ tối ưu</li>
    </ul>

    <h2>Khi nào cần bổ sung sữa công thức?</h2>
    <p>Trong một số trường hợp, mẹ không thể cho con bú hoàn toàn bằng sữa mẹ, việc bổ sung sữa công thức là cần thiết. Tuy nhiên, cần lựa chọn loại sữa phù hợp với độ tuổi và tình trạng sức khỏe của bé.</p>

    <h3>Tiêu chí chọn sữa công thức:</h3>
    <ul>
      <li>Phù hợp với độ tuổi (0-6 tháng)</li>
      <li>Có nguồn gốc rõ ràng, uy tín</li>
      <li>Chứa DHA, ARA hỗ trợ phát triển não bộ</li>
      <li>Có Prebiotics/Probiotics tốt cho tiêu hóa</li>
      <li>Không gây dị ứng cho bé</li>
    </ul>

    <h2>Dấu hiệu bé đủ dinh dưỡng</h2>
    <p>Để biết bé có được cung cấp đủ dinh dưỡng hay không, mẹ có thể quan sát các dấu hiệu sau:</p>
    <ul>
      <li>Bé tăng cân đều đặn theo biểu đồ tăng trưởng</li>
      <li>Bé có 6-8 tã ướt mỗi ngày</li>
      <li>Bé tỉnh táo, vui vẻ và phát triển bình thường</li>
      <li>Da bé hồng hào, không khô</li>
      <li>Bé ngủ ngon và đủ giấc</li>
    </ul>

    <h2>Lời khuyên từ chuyên gia</h2>
    <p>Mỗi bé là một cá thể riêng biệt với nhu cầu dinh dưỡng khác nhau. Hãy luôn theo dõi sát sao sự phát triển của bé và tham khảo ý kiến bác sĩ khi có bất kỳ thắc mắc nào về dinh dưỡng cho bé.</p>
  `,
}

const relatedPosts = [
  {
    slug: "cach-chon-sua-phu-hop",
    title: "Cách chọn sữa phù hợp với độ tuổi của bé",
    image: "/placeholder.svg?height=200&width=300",
    category: "Hướng dẫn",
  },
  {
    slug: "phat-trien-tri-nao-cho-be",
    title: "Phát triển trí não cho bé từ 0-3 tuổi",
    image: "/placeholder.svg?height=200&width=300",
    category: "Phát triển",
  },
  {
    slug: "cham-soc-be-so-sinh",
    title: "Chăm sóc bé sơ sinh: Kinh nghiệm từ chuyên gia",
    image: "/placeholder.svg?height=200&width=300",
    category: "Chăm sóc",
  },
]

export default function BlogPostPage() {
  return (
    <>
      {/* Back Button */}
      <div className="border-b border-border bg-card/50">
          <div className="container mx-auto px-4 py-4">
            <Button variant="ghost" asChild>
              <Link href="/blog">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Quay lại
              </Link>
            </Button>
          </div>
        </div>

        <article className="py-12">
          <div className="container mx-auto px-4 max-w-4xl">
            {/* Header */}
            <div className="mb-8">
              <Badge className="mb-4 bg-primary text-primary-foreground">{blogPost.category}</Badge>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 text-balance leading-tight">
                {blogPost.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-muted-foreground mb-6">
                <span className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  {blogPost.author}
                </span>
                <span className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {blogPost.date}
                </span>
                <span className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  {blogPost.readTime}
                </span>
              </div>

              {/* Share Buttons */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground mr-2">Chia sẻ:</span>
                <Button variant="outline" size="icon-sm">
                  <Facebook className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon-sm">
                  <Twitter className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon-sm">
                  <LinkIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Featured Image */}
            <div className="relative aspect-video rounded-xl overflow-hidden mb-12 bg-muted">
              <Image
                src={blogPost.image || "/placeholder.svg"}
                alt={blogPost.title}
                fill
                className="object-cover"
                priority
              />
            </div>

            {/* Content */}
            <div
              className="prose prose-lg max-w-none
                prose-headings:text-foreground prose-headings:font-bold
                prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-6
                prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-4
                prose-p:text-muted-foreground prose-p:leading-relaxed prose-p:mb-6
                prose-ul:text-muted-foreground prose-ul:leading-relaxed
                prose-li:mb-2
                prose-strong:text-foreground"
              dangerouslySetInnerHTML={{ __html: blogPost.content }}
            />

            <Separator className="my-12" />

            {/* Author Info */}
            <Card className="bg-muted/50">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="h-16 w-16 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl flex-shrink-0">
                    NL
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground mb-2">{blogPost.author}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Bác sĩ chuyên khoa Nhi với hơn 15 năm kinh nghiệm trong lĩnh vực dinh dưỡng và chăm sóc trẻ em.
                      Tốt nghiệp Đại học Y Hà Nội và có nhiều công trình nghiên cứu về sức khỏe trẻ em.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </article>

        {/* Related Posts */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-foreground mb-8 text-center">Bài viết liên quan</h2>
            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {relatedPosts.map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}`}>
                  <Card className="h-full hover:shadow-lg transition-all duration-300 overflow-hidden group">
                    <div className="relative aspect-video overflow-hidden bg-muted">
                      <Image
                        src={post.image || "/placeholder.svg"}
                        alt={post.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground">
                        {post.category}
                      </Badge>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-foreground line-clamp-2 group-hover:text-primary-foreground transition-colors leading-relaxed">
                        {post.title}
                      </h3>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
    </>
  )
}
