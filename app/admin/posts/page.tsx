"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Edit, Trash2, Eye } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

// Mock data
const mockPosts = [
  {
    id: "1",
    title: "Dinh dưỡng cho bé 0-6 tháng: Những điều mẹ cần biết",
    category: "Dinh dưỡng",
    author: "BS. Nguyễn Thị Lan",
    date: "15/10/2024",
    status: "published",
    views: 1250,
  },
  {
    id: "2",
    title: "Cách chọn sữa phù hợp với độ tuổi của bé",
    category: "Hướng dẫn",
    author: "Trần Minh Anh",
    date: "12/10/2024",
    status: "published",
    views: 980,
  },
  {
    id: "3",
    title: "Phát triển trí não cho bé từ 0-3 tuổi",
    category: "Phát triển",
    author: "BS. Lê Văn Minh",
    date: "10/10/2024",
    status: "published",
    views: 1450,
  },
  {
    id: "4",
    title: "Chăm sóc bé sơ sinh: Kinh nghiệm từ chuyên gia",
    category: "Chăm sóc",
    author: "Phạm Thu Hà",
    date: "08/10/2024",
    status: "draft",
    views: 0,
  },
]

export default function AdminPostsPage() {
  const [searchQuery, setSearchQuery] = useState("")

  const filteredPosts = mockPosts.filter((post) => post.title.toLowerCase().includes(searchQuery.toLowerCase()))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Quản lý bài viết</h1>
          <p className="text-muted-foreground">Quản lý nội dung blog và tin tức</p>
        </div>
        <Button asChild>
          <Link href="/admin/posts/new">
            <Plus className="h-4 w-4 mr-2" />
            Viết bài mới
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Tìm kiếm bài viết..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tiêu đề</TableHead>
                <TableHead>Danh mục</TableHead>
                <TableHead>Tác giả</TableHead>
                <TableHead>Ngày đăng</TableHead>
                <TableHead>Lượt xem</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPosts.map((post) => (
                <TableRow key={post.id}>
                  <TableCell>
                    <p className="font-medium text-foreground line-clamp-2 max-w-md">{post.title}</p>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{post.category}</Badge>
                  </TableCell>
                  <TableCell>{post.author}</TableCell>
                  <TableCell>{post.date}</TableCell>
                  <TableCell>{post.views.toLocaleString()}</TableCell>
                  <TableCell>
                    {post.status === "published" ? (
                      <Badge variant="success">Đã đăng</Badge>
                    ) : (
                      <Badge variant="outline">Nháp</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon-sm" asChild>
                        <Link href={`/blog/${post.id}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button variant="ghost" size="icon-sm" asChild>
                        <Link href={`/admin/posts/${post.id}/edit`}>
                          <Edit className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
