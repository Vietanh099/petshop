import type React from "react"
import type { Metadata } from "next"
import { Nunito, Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { CartProvider } from "@/lib/cart-context"
import { AuthProvider } from "@/lib/auth-context"
import { Toaster } from "@/components/ui/toaster"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { DynamicFavicon } from "@/components/dynamic-favicon"
import { ScrollToTop } from "@/components/scroll-to-top"
import { cn } from "@/lib/utils"

const nunito = Nunito({
  subsets: ["latin", "vietnamese"],
  variable: "--font-heading",
  display: "swap",
})

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-body",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Pet Shop - Người bạn đồng hành thú cưng",
  description: "Chuyên cung cấp thú cưng, thức ăn và phụ kiện chính hãng từ các thương hiệu uy tín",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className={cn(inter.variable, nunito.variable, inter.className, "antialiased")}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <DynamicFavicon />
          <ScrollToTop />
          <AuthProvider>
            <CartProvider>
              <Header />
              <main className="flex-1">
                {children}
              </main>
              <Footer />
              <Toaster />
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
