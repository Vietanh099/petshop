"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, Package, ShoppingCart, Users, FileText, Settings, LogOut, Home, FolderTree } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SafeLogo } from "@/components/safe-logo"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

const menuItems = [
  { icon: LayoutDashboard, label: "Tổng quan", href: "/admin" },
  { icon: Package, label: "Sản phẩm", href: "/admin/products" },
  { icon: FolderTree, label: "Danh mục", href: "/admin/categories" },
  { icon: ShoppingCart, label: "Đơn hàng", href: "/admin/orders" },
  { icon: Users, label: "Khách hàng", href: "/admin/customers" },
  { icon: FileText, label: "Bài viết", href: "/admin/posts" },
  { icon: Settings, label: "Cài đặt", href: "/admin/settings" },
]

export function AdminSidebar() {
  const pathname = usePathname()

  // Fetch settings to get logo
  const { data: settingsData } = useSWR('/api/settings', fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
    dedupingInterval: 60000, // Cache for 1 minute
  })
  const settings = settingsData?.data?.settings

  return (
    <div className="flex flex-col h-full bg-card border-r border-border">
      {/* Logo - Using SafeLogo with fallback */}
      <div className="p-6 border-b border-border">
        <Link href="/admin" className="flex items-center gap-2 text-xl font-bold">
          <SafeLogo
            logo={settings?.logo}
            logoDark={settings?.logoDark}
            companyName="Admin Panel"
            size="md"
            variant="full"
            fallbackText="SM"
          />
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href))

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border space-y-2">
        <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
          <Link href="/">
            <Home className="h-4 w-4 mr-2" />
            Về trang chủ
          </Link>
        </Button>
        <Button variant="ghost" className="w-full justify-start text-destructive hover:text-destructive">
          <LogOut className="h-4 w-4 mr-2" />
          Đăng xuất
        </Button>
      </div>
    </div>
  )
}
