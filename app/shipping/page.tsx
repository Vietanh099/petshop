"use client"

import { Truck, Package, Clock, MapPin, Phone } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function ShippingPage() {
  const { data: settingsData } = useSWR('/api/settings', fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
  })
  const settings = settingsData?.data?.settings

  const shippingMethods = [
    {
      icon: Truck,
      title: "Giao hàng tiêu chuẩn",
      time: "3-5 ngày làm việc",
      fee: "30.000đ",
      description: "Áp dụng cho đơn hàng dưới 500.000đ",
    },
    {
      icon: Package,
      title: "Giao hàng nhanh",
      time: "1-2 ngày làm việc",
      fee: "50.000đ",
      description: "Giao hàng trong nội thành các thành phố lớn",
    },
    {
      icon: Clock,
      title: "Giao hàng hỏa tốc",
      time: "Trong ngày",
      fee: "80.000đ",
      description: "Đặt hàng trước 10h sáng, giao trong ngày",
    },
  ]

  return (
    <>
      {/* Hero section */}
      <div className="bg-primary/5 border-b border-border">
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-4xl font-bold text-foreground mb-4 text-balance">Chính sách giao hàng</h1>
          <p className="text-muted-foreground text-lg max-w-2xl text-pretty">
            Thông tin chi tiết về dịch vụ giao hàng và vận chuyển của Pet Shop
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Shipping methods */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold mb-6">Phương thức giao hàng</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {shippingMethods.map((method, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <method.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">{method.title}</h3>
                  <div className="text-2xl font-bold text-primary mb-2">{method.fee}</div>
                  <p className="text-sm text-muted-foreground mb-2">{method.time}</p>
                  <p className="text-sm text-muted-foreground">{method.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Free shipping */}
        <Card className="mb-16 bg-primary/5 border-primary/20">
          <CardContent className="p-8">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-16 w-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                <Truck className="h-8 w-8" />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-2">Miễn phí giao hàng</h2>
                <p className="text-muted-foreground">Cho đơn hàng từ 500.000đ trở lên</p>
              </div>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Áp dụng cho tất cả các đơn hàng có giá trị từ 500.000đ trở lên trên toàn quốc. Thời gian giao hàng từ 3-5
              ngày làm việc tùy theo khu vực.
            </p>
          </CardContent>
        </Card>

        {/* Shipping areas */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold mb-6">Khu vực giao hàng</h2>
          <Card>
            <CardContent className="p-6">
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="h-5 w-5 text-primary" />
                    <h3 className="font-bold">Nội thành các thành phố lớn</h3>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Hà Nội, TP.HCM, Đà Nẵng, Cần Thơ, Hải Phòng - Giao hàng trong 1-2 ngày làm việc
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="h-5 w-5 text-primary" />
                    <h3 className="font-bold">Các tỉnh thành khác</h3>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Giao hàng toàn quốc - Thời gian từ 3-5 ngày làm việc tùy theo khu vực
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="h-5 w-5 text-primary" />
                    <h3 className="font-bold">Vùng sâu, vùng xa</h3>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Thời gian giao hàng có thể kéo dài từ 5-7 ngày làm việc. Vui lòng liên hệ để được tư vấn cụ thể.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Process */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold mb-6">Quy trình giao hàng</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                step: "1",
                title: "Xác nhận đơn hàng",
                desc: "Chúng tôi sẽ gọi điện xác nhận đơn hàng trong vòng 2 giờ",
              },
              { step: "2", title: "Đóng gói", desc: "Sản phẩm được đóng gói cẩn thận, đảm bảo an toàn" },
              { step: "3", title: "Vận chuyển", desc: "Đơn hàng được giao cho đơn vị vận chuyển uy tín" },
              { step: "4", title: "Giao hàng", desc: "Nhận hàng và thanh toán (nếu chọn COD)" },
            ].map((item, index) => (
              <Card key={index}>
                <CardContent className="p-6 text-center">
                  <div className="h-12 w-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xl mx-auto mb-4">
                    {item.step}
                  </div>
                  <h3 className="font-bold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Contact */}
        <Card className="bg-muted/50">
          <CardContent className="p-8 text-center">
            <Phone className="h-12 w-12 text-primary mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4">Cần hỗ trợ?</h2>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Nếu bạn có bất kỳ thắc mắc nào về giao hàng, vui lòng liên hệ với chúng tôi
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href={`tel:${settings?.hotline || '1900xxxx'}`}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
              >
                <Phone className="h-5 w-5" />
                Hotline: {settings?.hotline || '1900 xxxx'}
              </a>
              <a
                href={`mailto:${settings?.email || 'info@petshop.vn'}`}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-border rounded-lg font-medium hover:bg-muted transition-colors"
              >
                Email: {settings?.email || 'info@petshop.vn'}
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
