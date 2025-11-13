"use client"

import Link from "next/link"
import { ShoppingCart, Search, User, Menu, Heart, Phone, LogOut, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useState, useEffect } from "react"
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
import { useRouter, usePathname } from "next/navigation"
import useSWR from "swr"
import { SafeLogo } from "@/components/safe-logo"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function Header() {
  const { totalItems } = useCart()
  const { user, logout } = useAuth()
  const { wishlist } = useWishlist()
  const router = useRouter()
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { data: settingsData } = useSWR('/api/settings', fetcher, {
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
    dedupingInterval: 2000,
  })
  const settings = settingsData?.data?.settings

  // Close menu when route changes
  useEffect(() => {
    setIsMenuOpen(false)
  }, [pathname])

  // Prevent body scroll when menu is open on mobile
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isMenuOpen])

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  const closeMenu = () => {
    setIsMenuOpen(false)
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
                className="flex items-center gap-2 text-foreground hover:text-primary transition-colors"
              >
                <Phone className="h-4 w-4" />
                <span className="hidden sm:inline font-medium">Hotline: {settings?.hotline || '1900 xxxx'}</span>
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
              companyName={settings?.companyName || 'Pet Shop'}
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
                  <Button variant="ghost" size="icon" className="hidden md:flex">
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
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label={isMenuOpen ? "Đóng menu" : "Mở menu"}
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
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
      </div>

      {/* Desktop Navigation */}
      <nav className="hidden md:block border-t border-border" aria-label="Menu điều hướng chính">
        <div className="container mx-auto px-4 py-4">
          <ul className="flex items-center gap-6">
            <li>
              <Link
                href="/"
                className="text-foreground hover:text-primary transition-colors font-medium relative group"
              >
                Trang chủ
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300"></span>
              </Link>
            </li>
            <li>
              <Link
                href="/products"
                className="text-foreground hover:text-primary transition-colors font-medium relative group"
              >
                Sản phẩm
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300"></span>
              </Link>
            </li>
            <li>
              <Link
                href="/products?productType=pet"
                className="text-foreground hover:text-primary transition-colors relative group"
              >
                Thú cưng
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300"></span>
              </Link>
            </li>
            <li>
              <Link
                href="/products?productType=food"
                className="text-foreground hover:text-primary transition-colors relative group"
              >
                Thức ăn
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300"></span>
              </Link>
            </li>
            <li>
              <Link
                href="/products?productType=accessory"
                className="text-foreground hover:text-primary transition-colors relative group"
              >
                Phụ kiện
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300"></span>
              </Link>
            </li>
            <li>
              <Link
                href="/blog"
                className="text-foreground hover:text-primary transition-colors relative group"
              >
                Tin tức
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300"></span>
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="text-foreground hover:text-primary transition-colors relative group"
              >
                Liên hệ
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300"></span>
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* Mobile Navigation - Must be after backdrop for correct stacking */}
      {isMenuOpen && (
        <>
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-30 md:hidden"
            onClick={closeMenu}
            aria-hidden="true"
          />

          {/* Navigation Menu */}
          <nav
            className="md:hidden fixed left-0 right-0 top-[140px] z-50 bg-card/95 backdrop-blur-md shadow-lg overflow-y-auto max-h-[calc(100vh-140px)]"
            aria-label="Menu điều hướng mobile"
          >
        <div className="container mx-auto px-4">
          <ul className="flex flex-col gap-1 py-4">
            <li>
              <Link
                href="/"
                onClick={closeMenu}
                className="block py-3 px-4 text-foreground hover:text-primary hover:bg-muted/50 transition-colors font-medium rounded-lg"
              >
                Trang chủ
              </Link>
            </li>
            <li>
              <Link
                href="/products"
                onClick={closeMenu}
                className="block py-3 px-4 text-foreground hover:text-primary hover:bg-muted/50 transition-colors font-medium rounded-lg"
              >
                Sản phẩm
              </Link>
            </li>
            <li>
              <Link
                href="/products?productType=pet"
                onClick={closeMenu}
                className="block py-3 px-4 text-foreground hover:text-primary hover:bg-muted/50 transition-colors rounded-lg"
              >
                Thú cưng
              </Link>
            </li>
            <li>
              <Link
                href="/products?productType=food"
                onClick={closeMenu}
                className="block py-3 px-4 text-foreground hover:text-primary hover:bg-muted/50 transition-colors rounded-lg"
              >
                Thức ăn
              </Link>
            </li>
            <li>
              <Link
                href="/products?productType=accessory"
                onClick={closeMenu}
                className="block py-3 px-4 text-foreground hover:text-primary hover:bg-muted/50 transition-colors rounded-lg"
              >
                Phụ kiện
              </Link>
            </li>
            <li>
              <Link
                href="/blog"
                onClick={closeMenu}
                className="block py-3 px-4 text-foreground hover:text-primary hover:bg-muted/50 transition-colors rounded-lg"
              >
                Tin tức
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                onClick={closeMenu}
                className="block py-3 px-4 text-foreground hover:text-primary hover:bg-muted/50 transition-colors rounded-lg"
              >
                Liên hệ
              </Link>
            </li>

            {/* User Section - Mobile Only */}
            {user && (
              <>
                <li className="mt-3 pt-3 border-t border-border">
                  <Link
                    href="/account?tab=wishlist"
                    onClick={closeMenu}
                    className="flex items-center gap-3 py-3 px-4 text-foreground hover:text-primary hover:bg-muted/50 transition-colors rounded-lg"
                  >
                    <Heart className="h-5 w-5" />
                    <span className="font-medium">Sản phẩm yêu thích</span>
                    {wishlist.length > 0 && (
                      <Badge variant="secondary" className="ml-auto">
                        {wishlist.length}
                      </Badge>
                    )}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/account"
                    onClick={closeMenu}
                    className="flex items-center gap-3 py-3 px-4 text-foreground hover:text-primary hover:bg-muted/50 transition-colors rounded-lg"
                  >
                    <User className="h-5 w-5" />
                    <span className="font-medium">Tài khoản của tôi</span>
                  </Link>
                </li>
                <li>
                  <button
                    onClick={() => {
                      handleLogout()
                      closeMenu()
                    }}
                    className="flex items-center gap-3 py-3 px-4 text-destructive hover:bg-destructive/10 transition-colors rounded-lg w-full text-left"
                  >
                    <LogOut className="h-5 w-5" />
                    <span className="font-medium">Đăng xuất</span>
                  </button>
                </li>
              </>
            )}

            {/* Auth Buttons - Mobile Only */}
            {!user && (
              <li className="mt-3 pt-3 border-t border-border">
                <div className="flex flex-col gap-3 px-4">
                  <Button size="lg" className="w-full" asChild>
                    <Link href="/auth/register" onClick={closeMenu}>Đăng ký</Link>
                  </Button>
                  <Button variant="outline" size="lg" className="w-full" asChild>
                    <Link href="/auth/login" onClick={closeMenu}>Đăng nhập</Link>
                  </Button>
                </div>
              </li>
            )}
          </ul>
        </div>
      </nav>
        </>
      )}
    </header>
  )
}
