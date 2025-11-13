"use client"

import { Shield, Lock, Eye, UserCheck, FileText, AlertCircle } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function PrivacyPage() {
  const { data: settingsData } = useSWR('/api/settings', fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
  })
  const settings = settingsData?.data?.settings

  const sections = [
    {
      icon: FileText,
      title: "Thông tin chúng tôi thu thập",
      content: [
        "Thông tin cá nhân: Họ tên, số điện thoại, email, địa chỉ giao hàng",
        "Thông tin đơn hàng: Lịch sử mua hàng, sản phẩm yêu thích",
        "Thông tin kỹ thuật: Địa chỉ IP, loại trình duyệt, thiết bị truy cập",
        "Cookies và dữ liệu theo dõi để cải thiện trải nghiệm người dùng",
      ],
    },
    {
      icon: Eye,
      title: "Mục đích sử dụng thông tin",
      content: [
        "Xử lý và giao hàng đơn hàng của bạn",
        "Gửi thông báo về đơn hàng, khuyến mãi, tin tức",
        "Cải thiện dịch vụ và trải nghiệm mua sắm",
        "Phân tích hành vi người dùng để tối ưu hóa website",
        "Bảo vệ quyền lợi của khách hàng và công ty",
      ],
    },
    {
      icon: Lock,
      title: "Bảo mật thông tin",
      content: [
        "Sử dụng công nghệ mã hóa SSL để bảo vệ dữ liệu",
        "Lưu trữ thông tin trên máy chủ an toàn, có tường lửa",
        "Chỉ nhân viên được ủy quyền mới có quyền truy cập",
        "Thường xuyên cập nhật và kiểm tra hệ thống bảo mật",
        "Không bán hoặc chia sẻ thông tin cho bên thứ ba",
      ],
    },
    {
      icon: UserCheck,
      title: "Quyền của khách hàng",
      content: [
        "Quyền truy cập và xem thông tin cá nhân",
        "Quyền yêu cầu chỉnh sửa thông tin không chính xác",
        "Quyền yêu cầu xóa thông tin cá nhân",
        "Quyền từ chối nhận email marketing",
        "Quyền khiếu nại về việc xử lý dữ liệu",
      ],
    },
  ]

  return (
    <>
      {/* Hero section */}
      <div className="bg-primary/5 border-b border-border">
        <div className="container mx-auto px-4 py-12">
          <div className="flex items-center gap-4 mb-4">
            <Shield className="h-12 w-12 text-primary" />
            <h1 className="text-4xl font-bold text-foreground text-balance">Chính sách bảo mật</h1>
          </div>
          <p className="text-muted-foreground text-lg max-w-2xl text-pretty">
            Pet Shop cam kết bảo vệ thông tin cá nhân và quyền riêng tư của khách hàng
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Introduction */}
        <Card className="mb-12">
          <CardContent className="p-8">
            <p className="text-muted-foreground leading-relaxed mb-4">
              Chính sách bảo mật này giải thích cách Pet Shop thu thập, sử dụng, lưu trữ và bảo vệ thông tin cá nhân
              của bạn khi bạn sử dụng website và dịch vụ của chúng tôi.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Bằng việc sử dụng website, bạn đồng ý với các điều khoản trong chính sách bảo mật này. Nếu bạn không đồng
              ý, vui lòng không sử dụng dịch vụ của chúng tôi.
            </p>
          </CardContent>
        </Card>

        {/* Main sections */}
        <div className="space-y-8 mb-12">
          {sections.map((section, index) => (
            <Card key={index}>
              <CardContent className="p-8">
                <div className="flex items-start gap-4 mb-6">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <section.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-4">{section.title}</h2>
                    <ul className="space-y-3">
                      {section.content.map((item, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                          <span className="text-muted-foreground leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Cookies */}
        <Card className="mb-12">
          <CardContent className="p-8">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-4">Cookies và công nghệ theo dõi</h2>
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  <p>
                    Chúng tôi sử dụng cookies và các công nghệ tương tự để cải thiện trải nghiệm của bạn trên website.
                    Cookies là các tệp văn bản nhỏ được lưu trữ trên thiết bị của bạn.
                  </p>
                  <p>
                    <strong className="text-foreground">Các loại cookies chúng tôi sử dụng:</strong>
                  </p>
                  <ul className="space-y-2 ml-4">
                    <li>• Cookies cần thiết: Để website hoạt động bình thường</li>
                    <li>• Cookies phân tích: Để hiểu cách người dùng sử dụng website</li>
                    <li>• Cookies marketing: Để hiển thị quảng cáo phù hợp</li>
                  </ul>
                  <p>
                    Bạn có thể tắt cookies trong cài đặt trình duyệt, nhưng điều này có thể ảnh hưởng đến trải nghiệm sử
                    dụng.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Third party */}
        <Card className="mb-12">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold mb-4">Chia sẻ thông tin với bên thứ ba</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>Chúng tôi chỉ chia sẻ thông tin của bạn với các bên thứ ba trong những trường hợp sau:</p>
              <ul className="space-y-2 ml-4">
                <li>• Đơn vị vận chuyển: Để giao hàng cho bạn</li>
                <li>• Cổng thanh toán: Để xử lý giao dịch</li>
                <li>• Dịch vụ phân tích: Để cải thiện website (Google Analytics, v.v.)</li>
                <li>• Cơ quan pháp luật: Khi có yêu cầu hợp pháp</li>
              </ul>
              <p>
                Chúng tôi đảm bảo rằng các bên thứ ba này tuân thủ các tiêu chuẩn bảo mật nghiêm ngặt và chỉ sử dụng
                thông tin cho mục đích đã thỏa thuận.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Updates */}
        <Card className="mb-12">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold mb-4">Cập nhật chính sách</h2>
            <p className="text-muted-foreground leading-relaxed">
              Chúng tôi có thể cập nhật chính sách bảo mật này theo thời gian. Mọi thay đổi sẽ được thông báo trên
              website và có hiệu lực ngay khi được đăng tải. Chúng tôi khuyến khích bạn thường xuyên xem lại chính sách
              này để cập nhật thông tin mới nhất.
            </p>
            <p className="text-muted-foreground mt-4">
              <strong className="text-foreground">Ngày cập nhật cuối:</strong> 01/01/2025
            </p>
          </CardContent>
        </Card>

        {/* Contact */}
        <Card className="bg-muted/50">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold mb-4">Liên hệ với chúng tôi</h2>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              Nếu bạn có bất kỳ câu hỏi nào về chính sách bảo mật hoặc muốn thực hiện quyền của mình, vui lòng liên hệ:
            </p>
            <div className="space-y-2 text-muted-foreground">
              <p>
                <strong className="text-foreground">Email:</strong> {settings?.email || 'info@petshop.vn'}
              </p>
              <p>
                <strong className="text-foreground">Hotline:</strong> {settings?.hotline || '1900 xxxx'}
              </p>
              <p>
                <strong className="text-foreground">Địa chỉ:</strong> {settings?.address || '123 Đường ABC, Quận 1, TP.HCM'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
