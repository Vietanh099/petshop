import { RotateCcw, CheckCircle, XCircle, Clock, Phone } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function ReturnsPage() {
  return (
    <>
      {/* Hero section */}
      <div className="bg-primary/5 border-b border-border">
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-4xl font-bold text-primary-foreground mb-4 text-balance">Chính sách đổi trả</h1>
          <p className="text-muted-foreground text-lg max-w-2xl text-pretty">
            Cam kết đổi trả hàng dễ dàng, bảo vệ quyền lợi khách hàng
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Main policy */}
        <Card className="mb-16 bg-primary/5 border-primary/20">
          <CardContent className="p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="h-16 w-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                <RotateCcw className="h-8 w-8" />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-2">Đổi trả trong 7 ngày</h2>
                <p className="text-muted-foreground">Miễn phí đổi trả với mọi lý do hợp lệ</p>
              </div>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Chúng tôi cam kết đổi trả sản phẩm trong vòng 7 ngày kể từ ngày nhận hàng nếu sản phẩm có lỗi từ nhà sản
              xuất, không đúng mô tả hoặc bị hư hỏng trong quá trình vận chuyển.
            </p>
          </CardContent>
        </Card>

        {/* Conditions */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold mb-6">Điều kiện đổi trả</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start gap-3 mb-4">
                  <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-bold mb-2">Được chấp nhận đổi trả</h3>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>• Sản phẩm bị lỗi từ nhà sản xuất</li>
                      <li>• Sản phẩm không đúng mô tả</li>
                      <li>• Sản phẩm bị hư hỏng trong vận chuyển</li>
                      <li>• Giao nhầm sản phẩm</li>
                      <li>• Sản phẩm còn nguyên tem, mác, bao bì</li>
                      <li>• Chưa qua sử dụng</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-start gap-3 mb-4">
                  <XCircle className="h-6 w-6 text-red-600 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-bold mb-2">Không được chấp nhận</h3>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>• Sản phẩm đã qua sử dụng</li>
                      <li>• Sản phẩm bị rách bao bì, mất tem mác</li>
                      <li>• Sản phẩm đã quá 7 ngày kể từ ngày nhận</li>
                      <li>• Không có hóa đơn mua hàng</li>
                      <li>• Sản phẩm khuyến mãi, giảm giá đặc biệt</li>
                      <li>• Thay đổi ý định mua hàng</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Process */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold mb-6">Quy trình đổi trả</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                step: "1",
                title: "Liên hệ",
                desc: "Gọi hotline hoặc gửi email thông báo đổi trả",
                icon: Phone,
              },
              {
                step: "2",
                title: "Xác nhận",
                desc: "Chúng tôi xác nhận và hướng dẫn đổi trả",
                icon: CheckCircle,
              },
              {
                step: "3",
                title: "Gửi hàng",
                desc: "Đóng gói và gửi sản phẩm về cho chúng tôi",
                icon: RotateCcw,
              },
              {
                step: "4",
                title: "Hoàn tiền",
                desc: "Kiểm tra và hoàn tiền trong 3-5 ngày",
                icon: Clock,
              },
            ].map((item, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="h-12 w-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xl mb-4">
                    {item.step}
                  </div>
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <item.icon className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <h3 className="font-bold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Important notes */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold mb-6">Lưu ý quan trọng</h2>
          <div className="space-y-4">
            <Alert>
              <AlertDescription className="text-sm leading-relaxed">
                <strong>Thời gian xử lý:</strong> Sau khi nhận được sản phẩm đổi trả, chúng tôi sẽ kiểm tra và xử lý
                trong vòng 2-3 ngày làm việc.
              </AlertDescription>
            </Alert>
            <Alert>
              <AlertDescription className="text-sm leading-relaxed">
                <strong>Phí vận chuyển:</strong> Nếu lỗi từ nhà sản xuất hoặc shop, chúng tôi sẽ chịu phí vận chuyển.
                Nếu khách hàng đổi ý, khách hàng chịu phí vận chuyển.
              </AlertDescription>
            </Alert>
            <Alert>
              <AlertDescription className="text-sm leading-relaxed">
                <strong>Hoàn tiền:</strong> Tiền sẽ được hoàn lại qua tài khoản ngân hàng hoặc ví điện tử trong vòng 3-5
                ngày làm việc sau khi xác nhận đổi trả.
              </AlertDescription>
            </Alert>
            <Alert>
              <AlertDescription className="text-sm leading-relaxed">
                <strong>Bảo quản hóa đơn:</strong> Vui lòng giữ lại hóa đơn mua hàng để thuận tiện cho việc đổi trả.
              </AlertDescription>
            </Alert>
          </div>
        </div>

        {/* Contact */}
        <Card className="bg-muted/50">
          <CardContent className="p-8 text-center">
            <Phone className="h-12 w-12 text-primary-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4">Cần hỗ trợ đổi trả?</h2>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Liên hệ với chúng tôi để được tư vấn và hỗ trợ đổi trả nhanh chóng
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="tel:1900xxxx"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
              >
                <Phone className="h-5 w-5" />
                Hotline: 1900 xxxx
              </a>
              <a
                href="mailto:info@suameviet.vn"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-border rounded-lg font-medium hover:bg-muted transition-colors"
              >
                Email: info@suameviet.vn
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
