"use client"

import Link from "next/link"
import { ShoppingCart, Search, User, Menu, Heart, Phone, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useState } from "react"
import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { useWishlist } from "@/lib/hooks/use-wishlist"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { SafeLogo } from "@/components/safe-logo"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function Header() {
  const { totalItems } = useCart()
  const { user, logout } = useAuth()
  const { wishlist } = useWishlist()
  const router = useRouter()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { data: settingsData } = useSWR('/api/settings', fetcher, {
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
    dedupingInterval: 2000,
  })
  const settings = settingsData?.data?.settings

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      {/* Top bar with contact info */}
      <div className="bg-primary/10 border-b border-primary/20">
        <div className="container mx-auto px-4 py-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-4">
              <a
                href={`tel:${settings?.hotline || '1900xxxx'}`}
                className="flex items-center gap-2 text-foreground hover:text-primary-foreground transition-colors"
              >
                <Phone className="h-4 w-4" />
                <span className="hidden sm:inline">Hotline: {settings?.hotline || '1900 xxxx'}</span>
              </a>
            </div>
            <div className="flex items-center gap-4">
              {user?.role === "admin" && (
                <Link href="/admin" className="text-muted-foreground hover:text-foreground transition-colors text-xs">
                  Quản trị
                </Link>
              )}
              {user?.role === "staff" && (
                <Link href="/staff" className="text-muted-foreground hover:text-foreground transition-colors text-xs">
                  Nhân viên
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Logo - Using SafeLogo with fallback */}
          <Link href="/" className="flex items-center">
            <SafeLogo
              logo={settings?.logo}
              logoDark={settings?.logoDark}
              companyName={settings?.companyName || 'Sữa Mẹ Việt'}
              size="md"
              variant="full"
              fallbackText="SM"
              priority
            />
          </Link>

          {/* Search bar - desktop */}
          <div className="hidden md:flex flex-1 max-w-xl">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Tìm kiếm sản phẩm..."
                className="pl-10 bg-muted/50 border-border focus:bg-card"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="relative hidden md:flex" asChild>
              <Link href="/account?tab=wishlist">
                <Heart className="h-5 w-5" />
                {wishlist.length > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-secondary text-secondary-foreground">
                    {wishlist.length}
                  </Badge>
                )}
              </Link>
            </Button>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.fullName}</p>
                      <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/account">Tài khoản của tôi</Link>
                  </DropdownMenuItem>
                  {user.role === "admin" && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin">Quản trị</Link>
                    </DropdownMenuItem>
                  )}
                  {user.role === "staff" && (
                    <DropdownMenuItem asChild>
                      <Link href="/staff">Bảng điều khiển nhân viên</Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    Đăng xuất
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/auth/login">Đăng nhập</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/auth/register">Đăng ký</Link>
                </Button>
              </div>
            )}

            <Button variant="ghost" size="icon" className="relative" asChild>
              <Link href="/cart">
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-secondary text-secondary-foreground">
                    {totalItems}
                  </Badge>
                )}
              </Link>
            </Button>
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Search bar - mobile */}
        <div className="md:hidden mt-4">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input type="search" placeholder="Tìm kiếm sản phẩm..." className="pl-10 bg-muted/50 border-border" />
          </div>
        </div>

        {/* Navigation */}
        <nav className={`${isMenuOpen ? "block" : "hidden"} md:block mt-4 border-t border-border pt-4`}>
          <ul className="flex flex-col md:flex-row md:items-center gap-2 md:gap-6">
            <li>
              <Link
                href="/"
                className="block py-2 text-foreground hover:text-primary-foreground transition-colors font-medium"
              >
                Trang chủ
              </Link>
            </li>
            <li>
              <Link
                href="/products"
                className="block py-2 text-foreground hover:text-primary-foreground transition-colors font-medium"
              >
                Sản phẩm
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=sua-bot"
                className="block py-2 text-foreground hover:text-primary-foreground transition-colors"
              >
                Sữa bột
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=dinh-duong"
                className="block py-2 text-foreground hover:text-primary-foreground transition-colors"
              >
                Dinh dưỡng
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=do-dung"
                className="block py-2 text-foreground hover:text-primary-foreground transition-colors"
              >
                Đồ dùng
              </Link>
            </li>
            <li>
              <Link href="/blog" className="block py-2 text-foreground hover:text-primary-foreground transition-colors">
                Tin tức
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="block py-2 text-foreground hover:text-primary-foreground transition-colors"
              >
                Liên hệ
              </Link>
            </li>
            {user && (
              <li className="md:hidden">
                <Link
                  href="/account?tab=wishlist"
                  className="flex items-center gap-2 py-2 text-foreground hover:text-primary-foreground transition-colors"
                >
                  <Heart className="h-4 w-4" />
                  Sản phẩm yêu thích
                  {wishlist.length > 0 && (
                    <Badge variant="secondary" className="ml-auto">
                      {wishlist.length}
                    </Badge>
                  )}
                </Link>
              </li>
            )}
            {!user && (
              <li className="md:hidden flex gap-2 pt-2 border-t border-border">
                <Button variant="outline" size="sm" className="flex-1 bg-transparent" asChild>
                  <Link href="/auth/login">Đăng nhập</Link>
                </Button>
                <Button size="sm" className="flex-1" asChild>
                  <Link href="/auth/register">Đăng ký</Link>
                </Button>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  )
}
