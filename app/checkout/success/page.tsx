"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle2 } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"

function SuccessContent() {
  const searchParams = useSearchParams()
  const orderNumber = searchParams.get("orderNumber") || "N/A"

  return (
    <div className="container mx-auto px-4 py-16">
      <Card className="max-w-2xl mx-auto text-center">
          <CardContent className="pt-12 pb-8">
            <div className="h-20 w-20 mx-auto mb-6 rounded-full bg-secondary/20 flex items-center justify-center">
              <CheckCircle2 className="h-12 w-12 text-secondary-foreground" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-4">Đặt hàng thành công!</h1>
            <p className="text-muted-foreground mb-2">Cảm ơn bạn đã đặt hàng tại Sữa Mẹ Việt</p>
            <p className="text-muted-foreground mb-8">
              Chúng tôi sẽ liên hệ với bạn để xác nhận đơn hàng trong thời gian sớm nhất
            </p>

            <div className="bg-muted/50 rounded-lg p-6 mb-8">
              <p className="text-sm text-muted-foreground mb-2">Mã đơn hàng</p>
              <p className="text-2xl font-bold text-primary-foreground">{orderNumber}</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link href="/account">Xem đơn hàng</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/products">Tiếp tục mua sắm</Link>
              </Button>
            </div>
          </CardContent>
      </Card>
    </div>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={
      <div className="container mx-auto px-4 py-16">
        <Card className="max-w-2xl mx-auto text-center">
          <CardContent className="pt-12 pb-8">
            <p>Đang tải...</p>
          </CardContent>
        </Card>
      </div>
    }>
      <SuccessContent />
    </Suspense>
  )
}
