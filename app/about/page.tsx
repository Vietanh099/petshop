import Image from "next/image"
import { Heart, Award, Users, Leaf, Shield, Truck } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

export default function AboutPage() {
  const values = [
    {
      icon: Heart,
      title: "Tận tâm",
      description: "Chúng tôi luôn đặt sức khỏe và hạnh phúc của thú cưng lên hàng đầu",
    },
    {
      icon: Award,
      title: "Chất lượng",
      description: "Cam kết cung cấp sản phẩm chính hãng, an toàn cho thú cưng",
    },
    {
      icon: Shield,
      title: "An toàn",
      description: "Tất cả sản phẩm đều được kiểm định nghiêm ngặt về nguồn gốc",
    },
    {
      icon: Leaf,
      title: "Tự nhiên",
      description: "Ưu tiên thức ăn và sản phẩm từ thiên nhiên, lành tính",
    },
    {
      icon: Users,
      title: "Cộng đồng",
      description: "Xây dựng cộng đồng yêu thú cưng khỏe mạnh và hạnh phúc",
    },
    {
      icon: Truck,
      title: "Tiện lợi",
      description: "Giao hàng nhanh chóng, đảm bảo an toàn cho thú cưng",
    },
  ]

  const milestones = [
    {
      year: "2020",
      title: "Thành lập",
      description: "Pet Shop được thành lập với sứ mệnh mang đến sản phẩm chất lượng cho thú cưng",
    },
    { year: "2021", title: "Mở rộng", description: "Mở rộng danh mục sản phẩm và dịch vụ chăm sóc thú cưng" },
    { year: "2022", title: "Đối tác", description: "Hợp tác với các thương hiệu thú cưng hàng đầu thế giới" },
    { year: "2023", title: "Phát triển", description: "Ra mắt nền tảng thương mại điện tử hiện đại" },
    { year: "2024", title: "Cộng đồng", description: "Xây dựng cộng đồng 50,000+ khách hàng yêu thú cưng" },
  ]

  return (
    <>
      {/* Hero section */}
      <div className="bg-primary/5 border-b border-border">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl font-bold text-foreground mb-6 text-balance">Về Pet Shop</h1>
            <p className="text-xl text-muted-foreground leading-relaxed text-pretty">
              Chúng tôi là đối tác tin cậy của hàng ngàn gia đình Việt Nam trong hành trình chăm sóc và nuôi dưỡng thú cưng
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        {/* Story section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
          <div>
            <h2 className="text-3xl font-bold mb-6 text-balance">Câu chuyện của chúng tôi</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p className="text-pretty">
                Pet Shop được thành lập với mong muốn mang đến cho các chủ nuôi thú cưng tại Việt Nam những sản phẩm và
                dịch vụ chất lượng cao nhất cho những người bạn bốn chân yêu quý. Chúng tôi hiểu rằng, thú cưng không chỉ
                là vật nuôi mà còn là thành viên trong gia đình.
              </p>
              <p className="text-pretty">
                Với đội ngũ am hiểu về thú cưng và chăm sóc động vật, chúng tôi tỉ mỉ lựa chọn từng sản phẩm, từ thức ăn,
                đồ chơi đến phụ kiện, đảm bảo nguồn gốc xuất xứ rõ ràng, chất lượng được kiểm định nghiêm ngặt và an toàn
                cho sức khỏe của thú cưng.
              </p>
              <p className="text-pretty">
                Hơn cả một cửa hàng bán sản phẩm, Pet Shop mong muốn trở thành người bạn đồng hành đáng tin cậy, chia sẻ
                kiến thức và kinh nghiệm chăm sóc thú cưng cùng cộng đồng yêu động vật.
              </p>
            </div>
          </div>
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-muted">
            <Image src="/placeholder.svg?height=600&width=800" alt="Về chúng tôi" fill className="object-cover" />
          </div>
        </div>

        {/* Values */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4 text-balance">Giá trị cốt lõi</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto text-pretty">
              Những giá trị mà chúng tôi luôn hướng tới trong mọi hoạt động
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {values.map((value, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <value.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">{value.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Timeline */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4 text-balance">Hành trình phát triển</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto text-pretty">
              Những cột mốc quan trọng trong quá trình phát triển của Pet Shop
            </p>
          </div>
          <div className="max-w-4xl mx-auto">
            <div className="space-y-8">
              {milestones.map((milestone, index) => (
                <div key={index} className="flex gap-6">
                  <div className="flex flex-col items-center">
                    <div className="h-12 w-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold flex-shrink-0">
                      {milestone.year}
                    </div>
                    {index < milestones.length - 1 && <div className="w-0.5 flex-1 bg-border mt-2" />}
                  </div>
                  <Card className="flex-1">
                    <CardContent className="p-6">
                      <h3 className="font-bold text-lg mb-2">{milestone.title}</h3>
                      <p className="text-muted-foreground leading-relaxed">{milestone.description}</p>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-primary/5 rounded-2xl p-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">100K+</div>
              <div className="text-muted-foreground">Khách hàng tin tưởng</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">500+</div>
              <div className="text-muted-foreground">Sản phẩm chất lượng</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">50+</div>
              <div className="text-muted-foreground">Thương hiệu uy tín</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">4.8/5</div>
              <div className="text-muted-foreground">Đánh giá trung bình</div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
