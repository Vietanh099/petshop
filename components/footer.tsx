"use client"

import Link from "next/link"
import { Facebook, Instagram, Youtube, Mail, Phone, MapPin } from "lucide-react"
import useSWR from "swr"
import { SafeLogo } from "@/components/safe-logo"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

const socialIcons: { [key: string]: any } = {
  facebook: Facebook,
  instagram: Instagram,
  youtube: Youtube,
}

export function Footer() {
  const { data: settingsData } = useSWR('/api/settings', fetcher, {
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
    dedupingInterval: 2000,
  })
  const settings = settingsData?.data?.settings

  return (
    <footer className="bg-card border-t border-border mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company info with logo */}
          <div>
            <div className="mb-4">
              <SafeLogo
                logo={settings?.logo}
                logoDark={settings?.logoDark}
                companyName={settings?.companyName || 'Sữa Mẹ Việt'}
                size="md"
                variant="full"
                fallbackText="SM"
              />
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed mb-4">
              {settings?.footerDescription || 'Cung cấp sản phẩm dinh dưỡng chất lượng cao cho mẹ và bé, với cam kết về nguồn gốc và an toàn.'}
            </p>
            <div className="flex gap-3">
              {settings?.socialMedia && settings.socialMedia.length > 0 ? (
                settings.socialMedia.map((social: any, index: number) => {
                  const IconComponent = socialIcons[social.platform?.toLowerCase()] || Facebook
                  return (
                    <a
                      key={index}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
                    >
                      <IconComponent className="h-4 w-4 text-primary-foreground" />
                    </a>
                  )
                })
              ) : (
                <>
                  <a
                    href="#"
                    className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
                  >
                    <Facebook className="h-4 w-4 text-primary-foreground" />
                  </a>
                  <a
                    href="#"
                    className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
                  >
                    <Instagram className="h-4 w-4 text-primary-foreground" />
                  </a>
                  <a
                    href="#"
                    className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
                  >
                    <Youtube className="h-4 w-4 text-primary-foreground" />
                  </a>
                </>
              )}
            </div>
          </div>

          {/* Dynamic footer columns */}
          {settings?.footerColumns && settings.footerColumns.length > 0 ? (
            settings.footerColumns.slice(0, 2).map((column: any, index: number) => (
              <div key={index}>
                <h3 className="font-bold text-lg mb-4 text-foreground">{column.title}</h3>
                <ul className="space-y-2">
                  {column.links.map((link: any, linkIndex: number) => (
                    <li key={linkIndex}>
                      <Link
                        href={link.url}
                        className="text-muted-foreground hover:text-primary-foreground transition-colors text-sm"
                      >
                        {link.text}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          ) : (
            <>
              {/* Quick links */}
              <div>
                <h3 className="font-bold text-lg mb-4 text-foreground">Liên kết</h3>
                <ul className="space-y-2">
                  <li>
                    <Link
                      href="/about"
                      className="text-muted-foreground hover:text-primary-foreground transition-colors text-sm"
                    >
                      Về chúng tôi
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/products"
                      className="text-muted-foreground hover:text-primary-foreground transition-colors text-sm"
                    >
                      Sản phẩm
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/blog"
                      className="text-muted-foreground hover:text-primary-foreground transition-colors text-sm"
                    >
                      Tin tức
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/contact"
                      className="text-muted-foreground hover:text-primary-foreground transition-colors text-sm"
                    >
                      Liên hệ
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Customer support */}
              <div>
                <h3 className="font-bold text-lg mb-4 text-foreground">Hỗ trợ</h3>
                <ul className="space-y-2">
                  <li>
                    <Link
                      href="/shipping"
                      className="text-muted-foreground hover:text-primary-foreground transition-colors text-sm"
                    >
                      Chính sách giao hàng
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/returns"
                      className="text-muted-foreground hover:text-primary-foreground transition-colors text-sm"
                    >
                      Đổi trả hàng
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/privacy"
                      className="text-muted-foreground hover:text-primary-foreground transition-colors text-sm"
                    >
                      Chính sách bảo mật
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/terms"
                      className="text-muted-foreground hover:text-primary-foreground transition-colors text-sm"
                    >
                      Điều khoản sử dụng
                    </Link>
                  </li>
                </ul>
              </div>
            </>
          )}

          {/* Contact */}
          <div>
            <h3 className="font-bold text-lg mb-4 text-foreground">Liên hệ</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm">
                <MapPin className="h-4 w-4 text-primary-foreground mt-0.5 flex-shrink-0" />
                <span className="text-muted-foreground">
                  {settings?.address || '123 Đường ABC, Quận 1, TP.HCM'}
                </span>
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-primary-foreground flex-shrink-0" />
                <a
                  href={`tel:${settings?.hotline || '1900xxxx'}`}
                  className="text-muted-foreground hover:text-primary-foreground transition-colors"
                >
                  {settings?.hotline || '1900 xxxx'}
                </a>
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-primary-foreground flex-shrink-0" />
                <a
                  href={`mailto:${settings?.email || 'info@suameviet.vn'}`}
                  className="text-muted-foreground hover:text-primary-foreground transition-colors"
                >
                  {settings?.email || 'info@suameviet.vn'}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>{settings?.footerCopyright || '© 2025 Sữa Mẹ Việt. Tất cả quyền được bảo lưu.'}</p>
        </div>
      </div>
    </footer>
  )
}
