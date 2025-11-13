"use client"

import { FileText, CheckCircle, XCircle, AlertTriangle, Scale } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function TermsPage() {
  const { data: settingsData } = useSWR('/api/settings', fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
  })
  const settings = settingsData?.data?.settings

  return (
    <>
      {/* Hero section */}
      <div className="bg-primary/5 border-b border-border">
        <div className="container mx-auto px-4 py-12">
          <div className="flex items-center gap-4 mb-4">
            <FileText className="h-12 w-12 text-primary" />
            <h1 className="text-4xl font-bold text-foreground text-balance">Điều khoản sử dụng</h1>
          </div>
          <p className="text-muted-foreground text-lg max-w-2xl text-pretty">
            Các điều khoản và điều kiện sử dụng dịch vụ của Pet Shop
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Introduction */}
        <Card className="mb-12">
          <CardContent className="p-8">
            <p className="text-muted-foreground leading-relaxed mb-4">
              Chào mừng bạn đến với Pet Shop. Bằng việc truy cập và sử dụng website này, bạn đồng ý tuân thủ và chịu
              ràng buộc bởi các điều khoản và điều kiện sử dụng sau đây.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Nếu bạn không đồng ý với bất kỳ phần nào của các điều khoản này, vui lòng không sử dụng website và dịch vụ
              của chúng tôi.
            </p>
          </CardContent>
        </Card>

        {/* Account terms */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="flex items-start gap-4 mb-6">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <CheckCircle className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-4">Tài khoản người dùng</h2>
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  <p>Khi tạo tài khoản trên Pet Shop, bạn cam kết:</p>
                  <ul className="space-y-2 ml-4">
                    <li>• Cung cấp thông tin chính xác, đầy đủ và cập nhật</li>
                    <li>• Bảo mật thông tin đăng nhập và chịu trách nhiệm về mọi hoạt động dưới tài khoản của bạn</li>
                    <li>• Thông báo ngay cho chúng tôi nếu phát hiện việc sử dụng trái phép tài khoản</li>
                    <li>• Không chia sẻ tài khoản cho người khác sử dụng</li>
                    <li>• Tuân thủ các quy định pháp luật hiện hành</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Product and pricing */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="flex items-start gap-4 mb-6">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Scale className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-4">Sản phẩm và giá cả</h2>
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  <p>Về sản phẩm và giá cả trên website:</p>
                  <ul className="space-y-2 ml-4">
                    <li>• Chúng tôi cố gắng hiển thị hình ảnh và mô tả sản phẩm chính xác nhất</li>
                    <li>• Giá cả có thể thay đổi mà không cần thông báo trước</li>
                    <li>• Chúng tôi có quyền từ chối hoặc hủy đơn hàng nếu phát hiện lỗi về giá</li>
                    <li>• Sản phẩm có thể hết hàng mà không kịp cập nhật trên website</li>
                    <li>• Màu sắc thực tế có thể khác một chút so với hình ảnh do màn hình hiển thị</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Orders and payment */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="flex items-start gap-4 mb-6">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-4">Đặt hàng và thanh toán</h2>
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  <p>Khi đặt hàng, bạn đồng ý:</p>
                  <ul className="space-y-2 ml-4">
                    <li>• Cung cấp thông tin giao hàng chính xác và đầy đủ</li>
                    <li>• Thanh toán đầy đủ theo phương thức đã chọn</li>
                    <li>• Nhận hàng trong thời gian quy định</li>
                    <li>• Kiểm tra hàng trước khi nhận và ký xác nhận</li>
                    <li>• Chịu trách nhiệm về đơn hàng sau khi đã ký nhận</li>
                  </ul>
                  <p className="mt-4">
                    <strong className="text-foreground">Hủy đơn hàng:</strong> Bạn có thể hủy đơn hàng trước khi hàng
                    được giao cho đơn vị vận chuyển. Sau thời điểm này, vui lòng tham khảo chính sách đổi trả.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prohibited uses */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="flex items-start gap-4 mb-6">
              <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-4">Hành vi bị cấm</h2>
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  <p>Bạn không được phép:</p>
                  <ul className="space-y-2 ml-4">
                    <li>• Sử dụng website cho mục đích bất hợp pháp</li>
                    <li>• Đăng tải nội dung vi phạm pháp luật, xúc phạm, hoặc không phù hợp</li>
                    <li>• Cố gắng truy cập trái phép vào hệ thống</li>
                    <li>• Sao chép, sửa đổi, hoặc phân phối nội dung mà không có sự cho phép</li>
                    <li>• Sử dụng robot, spider, hoặc công cụ tự động để truy cập website</li>
                    <li>• Gây cản trở hoặc làm gián đoạn hoạt động của website</li>
                    <li>• Mạo danh người khác hoặc tổ chức</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Intellectual property */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold mb-4">Quyền sở hữu trí tuệ</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                Tất cả nội dung trên website này, bao gồm văn bản, hình ảnh, logo, biểu tượng, video, và phần mềm, đều
                thuộc quyền sở hữu của Pet Shop hoặc các bên cấp phép và được bảo vệ bởi luật sở hữu trí tuệ.
              </p>
              <p>
                Bạn không được sao chép, sửa đổi, phân phối, hoặc sử dụng bất kỳ nội dung nào từ website này cho mục
                đích thương mại mà không có sự cho phép bằng văn bản từ chúng tôi.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Limitation of liability */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="flex items-start gap-4 mb-6">
              <div className="h-12 w-12 rounded-full bg-yellow-100 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-4">Giới hạn trách nhiệm</h2>
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  <p>Pet Shop không chịu trách nhiệm cho:</p>
                  <ul className="space-y-2 ml-4">
                    <li>• Thiệt hại gián tiếp, ngẫu nhiên, hoặc do hậu quả từ việc sử dụng website</li>
                    <li>• Lỗi, gián đoạn, hoặc sự cố kỹ thuật của website</li>
                    <li>• Mất mát dữ liệu hoặc thông tin</li>
                    <li>• Hành vi của bên thứ ba (đơn vị vận chuyển, cổng thanh toán, v.v.)</li>
                    <li>• Sử dụng sai mục đích hoặc không đúng cách sản phẩm</li>
                  </ul>
                  <p className="mt-4">
                    Trách nhiệm tối đa của chúng tôi đối với bạn sẽ không vượt quá giá trị đơn hàng mà bạn đã thanh
                    toán.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Changes to terms */}
        <Card className="mb-12">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold mb-4">Thay đổi điều khoản</h2>
            <p className="text-muted-foreground leading-relaxed">
              Chúng tôi có quyền thay đổi, sửa đổi, hoặc cập nhật các điều khoản này bất kỳ lúc nào. Các thay đổi sẽ có
              hiệu lực ngay khi được đăng tải trên website. Việc bạn tiếp tục sử dụng website sau khi có thay đổi đồng
              nghĩa với việc bạn chấp nhận các điều khoản mới.
            </p>
            <p className="text-muted-foreground mt-4">
              <strong className="text-foreground">Ngày cập nhật cuối:</strong> 01/01/2025
            </p>
          </CardContent>
        </Card>

        {/* Contact */}
        <Card className="bg-muted/50">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold mb-4">Liên hệ</h2>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              Nếu bạn có bất kỳ câu hỏi nào về các điều khoản sử dụng này, vui lòng liên hệ:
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
