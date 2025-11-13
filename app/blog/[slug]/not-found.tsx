import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { FileQuestion, Home, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function BlogPostNotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center py-12">
      <div className="container mx-auto px-4">
        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-12 text-center">
            <div className="mb-6 flex justify-center">
              <div className="h-24 w-24 rounded-full bg-muted flex items-center justify-center">
                <FileQuestion className="h-12 w-12 text-muted-foreground" />
              </div>
            </div>

            <h1 className="text-3xl font-bold text-foreground mb-4">
              Không tìm thấy bài viết
            </h1>

            <p className="text-muted-foreground mb-8 text-lg">
              Bài viết bạn đang tìm kiếm không tồn tại hoặc đã bị xóa.
              Vui lòng kiểm tra lại đường dẫn hoặc quay lại trang chủ.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild variant="default" size="lg">
                <Link href="/blog">
                  <ArrowLeft className="h-5 w-5 mr-2" />
                  Quay lại Blog
                </Link>
              </Button>

              <Button asChild variant="outline" size="lg">
                <Link href="/">
                  <Home className="h-5 w-5 mr-2" />
                  Trang chủ
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
