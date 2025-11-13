"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, Save, Plus, Trash2, Settings as SettingsIcon } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useSWRConfig } from "swr"
import { BrandingSettings } from "@/components/admin/branding-settings"

interface LogoData {
  url: string
  alt?: string
  width?: number
  height?: number
  mimeType?: string
}

interface Settings {
  logo?: LogoData
  favicon?: LogoData
  logoDark?: LogoData
  companyName: string
  hotline: string
  email: string
  address: string
  workingHours: string
  socialMedia: {
    platform: string
    url: string
    icon?: string
  }[]
  footerColumns: {
    title: string
    links: {
      text: string
      url: string
    }[]
  }[]
  footerCopyright: string
  footerDescription: string
  siteTitle: string
  siteDescription: string
  siteKeywords: string[]
  freeShippingThreshold: number
  lowStockThreshold: number
  enableReviews: boolean
  enableWishlist: boolean
  enableLoyaltyProgram: boolean
  notificationEmail: string
  emailNotificationsEnabled: boolean
  maintenanceMode: boolean
  maintenanceMessage: string
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()
  const { mutate } = useSWRConfig()

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/settings', {
        credentials: 'include'
      })

      if (response.ok) {
        const data = await response.json()
        setSettings(data.data.settings)
      } else {
        toast({
          title: "Lỗi",
          description: "Không thể tải cấu hình",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error)
      toast({
        title: "Lỗi",
        description: "Đã xảy ra lỗi khi tải dữ liệu",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!settings) return

    setSaving(true)
    try {
      // Only send fields that are part of the update schema
      const updateData = {
        logo: settings.logo,
        favicon: settings.favicon,
        logoDark: settings.logoDark,
        companyName: settings.companyName,
        hotline: settings.hotline,
        email: settings.email,
        address: settings.address,
        workingHours: settings.workingHours,
        socialMedia: settings.socialMedia,
        footerColumns: settings.footerColumns,
        footerCopyright: settings.footerCopyright,
        footerDescription: settings.footerDescription,
        siteTitle: settings.siteTitle,
        siteDescription: settings.siteDescription,
        siteKeywords: settings.siteKeywords,
        freeShippingThreshold: settings.freeShippingThreshold,
        lowStockThreshold: settings.lowStockThreshold,
        enableReviews: settings.enableReviews,
        enableWishlist: settings.enableWishlist,
        enableLoyaltyProgram: settings.enableLoyaltyProgram,
        notificationEmail: settings.notificationEmail,
        emailNotificationsEnabled: settings.emailNotificationsEnabled,
        maintenanceMode: settings.maintenanceMode,
        maintenanceMessage: settings.maintenanceMessage,
      }

      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(updateData)
      })

      if (response.ok) {
        toast({
          title: "Thành công",
          description: "Đã lưu cấu hình website",
        })

        // Invalidate SWR cache globally to update Header and Footer
        mutate('/api/settings')

        // Don't fetchSettings() again - state already has the latest data
        // fetchSettings() would cause the uploaded logo to disappear if not yet saved to DB
      } else {
        const data = await response.json()
        toast({
          title: "Lỗi",
          description: data.message || "Không thể lưu cấu hình",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Đã xảy ra lỗi khi lưu",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const updateSettings = (key: keyof Settings, value: any) => {
    if (!settings) return
    setSettings({ ...settings, [key]: value })
  }

  const addSocialMedia = () => {
    if (!settings) return
    setSettings({
      ...settings,
      socialMedia: [...settings.socialMedia, { platform: '', url: '' }]
    })
  }

  const removeSocialMedia = (index: number) => {
    if (!settings) return
    const newSocialMedia = settings.socialMedia.filter((_, i) => i !== index)
    setSettings({ ...settings, socialMedia: newSocialMedia })
  }

  const updateSocialMedia = (index: number, field: 'platform' | 'url', value: string) => {
    if (!settings) return
    const newSocialMedia = [...settings.socialMedia]
    newSocialMedia[index][field] = value
    setSettings({ ...settings, socialMedia: newSocialMedia })
  }

  const addFooterColumn = () => {
    if (!settings) return
    setSettings({
      ...settings,
      footerColumns: [...settings.footerColumns, { title: '', links: [] }]
    })
  }

  const removeFooterColumn = (index: number) => {
    if (!settings) return
    const newColumns = settings.footerColumns.filter((_, i) => i !== index)
    setSettings({ ...settings, footerColumns: newColumns })
  }

  const updateFooterColumn = (index: number, field: 'title', value: string) => {
    if (!settings) return
    const newColumns = [...settings.footerColumns]
    newColumns[index][field] = value
    setSettings({ ...settings, footerColumns: newColumns })
  }

  const addFooterLink = (columnIndex: number) => {
    if (!settings) return
    const newColumns = [...settings.footerColumns]
    newColumns[columnIndex].links.push({ text: '', url: '' })
    setSettings({ ...settings, footerColumns: newColumns })
  }

  const removeFooterLink = (columnIndex: number, linkIndex: number) => {
    if (!settings) return
    const newColumns = [...settings.footerColumns]
    newColumns[columnIndex].links = newColumns[columnIndex].links.filter((_, i) => i !== linkIndex)
    setSettings({ ...settings, footerColumns: newColumns })
  }

  const updateFooterLink = (columnIndex: number, linkIndex: number, field: 'text' | 'url', value: string) => {
    if (!settings) return
    const newColumns = [...settings.footerColumns]
    newColumns[columnIndex].links[linkIndex][field] = value
    setSettings({ ...settings, footerColumns: newColumns })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!settings) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Không thể tải cấu hình</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <SettingsIcon className="h-8 w-8" />
            Cấu hình Website
          </h1>
          <p className="text-muted-foreground">Quản lý thông tin và cấu hình chung của website</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Đang lưu...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Lưu thay đổi
            </>
          )}
        </Button>
      </div>

      <Tabs defaultValue="branding" className="space-y-6">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="branding">Logo</TabsTrigger>
          <TabsTrigger value="contact">Liên hệ</TabsTrigger>
          <TabsTrigger value="social">Mạng xã hội</TabsTrigger>
          <TabsTrigger value="footer">Footer</TabsTrigger>
          <TabsTrigger value="seo">SEO</TabsTrigger>
          <TabsTrigger value="features">Tính năng</TabsTrigger>
          <TabsTrigger value="notifications">Thông báo</TabsTrigger>
          <TabsTrigger value="maintenance">Bảo trì</TabsTrigger>
        </TabsList>

        {/* Branding Tab */}
        <TabsContent value="branding">
          <BrandingSettings
            logo={settings.logo}
            logoDark={settings.logoDark}
            favicon={settings.favicon}
            companyName={settings.companyName || 'Sữa Mẹ Việt'}
            onLogoChange={(logo) => updateSettings('logo', logo)}
            onLogoDarkChange={(logoDark) => updateSettings('logoDark', logoDark)}
            onFaviconChange={(favicon) => updateSettings('favicon', favicon)}
            onCompanyNameChange={(name) => updateSettings('companyName', name)}
          />
        </TabsContent>

        {/* Contact Tab */}
        <TabsContent value="contact">
          <Card>
            <CardHeader>
              <CardTitle>Thông tin liên hệ</CardTitle>
              <CardDescription>
                Thông tin này sẽ hiển thị trên header và footer của website
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="hotline">Hotline</Label>
                <Input
                  id="hotline"
                  value={settings.hotline}
                  onChange={(e) => updateSettings('hotline', e.target.value)}
                  placeholder="1900 xxxx"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={settings.email}
                  onChange={(e) => updateSettings('email', e.target.value)}
                  placeholder="contact@example.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Địa chỉ</Label>
                <Input
                  id="address"
                  value={settings.address}
                  onChange={(e) => updateSettings('address', e.target.value)}
                  placeholder="Hà Nội, Việt Nam"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="workingHours">Giờ làm việc</Label>
                <Input
                  id="workingHours"
                  value={settings.workingHours}
                  onChange={(e) => updateSettings('workingHours', e.target.value)}
                  placeholder="Thứ 2 - Chủ Nhật: 8:00 - 22:00"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Social Media Tab */}
        <TabsContent value="social">
          <Card>
            <CardHeader>
              <CardTitle>Mạng xã hội</CardTitle>
              <CardDescription>
                Các liên kết mạng xã hội sẽ hiển thị ở footer
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {settings.socialMedia.map((social, index) => (
                <div key={index} className="flex gap-4 items-start p-4 border rounded-lg">
                  <div className="flex-1 space-y-4">
                    <div className="space-y-2">
                      <Label>Nền tảng (VD: Facebook, Instagram)</Label>
                      <Input
                        value={social.platform}
                        onChange={(e) => updateSocialMedia(index, 'platform', e.target.value)}
                        placeholder="Facebook"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>URL</Label>
                      <Input
                        value={social.url}
                        onChange={(e) => updateSocialMedia(index, 'url', e.target.value)}
                        placeholder="https://facebook.com/..."
                      />
                    </div>
                  </div>
                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={() => removeSocialMedia(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}

              <Button onClick={addSocialMedia} variant="outline" className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Thêm mạng xã hội
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Footer Tab */}
        <TabsContent value="footer">
          <Card>
            <CardHeader>
              <CardTitle>Cấu hình Footer</CardTitle>
              <CardDescription>
                Nội dung hiển thị ở footer website
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="footerDescription">Mô tả Footer</Label>
                <Textarea
                  id="footerDescription"
                  value={settings.footerDescription}
                  onChange={(e) => updateSettings('footerDescription', e.target.value)}
                  placeholder="Mô tả ngắn về công ty..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="footerCopyright">Copyright Text</Label>
                <Input
                  id="footerCopyright"
                  value={settings.footerCopyright}
                  onChange={(e) => updateSettings('footerCopyright', e.target.value)}
                  placeholder="© 2024 Company. All rights reserved."
                />
              </div>

              <div className="space-y-4">
                <Label>Cột Footer</Label>
                {settings.footerColumns.map((column, columnIndex) => (
                  <div key={columnIndex} className="border rounded-lg p-4 space-y-4">
                    <div className="flex gap-4 items-center">
                      <Input
                        value={column.title}
                        onChange={(e) => updateFooterColumn(columnIndex, 'title', e.target.value)}
                        placeholder="Tiêu đề cột"
                        className="flex-1"
                      />
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => removeFooterColumn(columnIndex)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="space-y-2 ml-4">
                      {column.links.map((link, linkIndex) => (
                        <div key={linkIndex} className="flex gap-2">
                          <Input
                            value={link.text}
                            onChange={(e) => updateFooterLink(columnIndex, linkIndex, 'text', e.target.value)}
                            placeholder="Tên link"
                            className="flex-1"
                          />
                          <Input
                            value={link.url}
                            onChange={(e) => updateFooterLink(columnIndex, linkIndex, 'url', e.target.value)}
                            placeholder="/url"
                            className="flex-1"
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFooterLink(columnIndex, linkIndex)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                      <Button
                        onClick={() => addFooterLink(columnIndex)}
                        variant="outline"
                        size="sm"
                        className="w-full"
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        Thêm link
                      </Button>
                    </div>
                  </div>
                ))}

                <Button onClick={addFooterColumn} variant="outline" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Thêm cột footer
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SEO Tab */}
        <TabsContent value="seo">
          <Card>
            <CardHeader>
              <CardTitle>Cấu hình SEO</CardTitle>
              <CardDescription>
                Tối ưu hóa công cụ tìm kiếm
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="siteTitle">Tiêu đề Website</Label>
                <Input
                  id="siteTitle"
                  value={settings.siteTitle}
                  onChange={(e) => updateSettings('siteTitle', e.target.value)}
                  placeholder="Tên website"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="siteDescription">Mô tả Website</Label>
                <Textarea
                  id="siteDescription"
                  value={settings.siteDescription}
                  onChange={(e) => updateSettings('siteDescription', e.target.value)}
                  placeholder="Mô tả ngắn về website..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="siteKeywords">Từ khóa (phân cách bằng dấu phẩy)</Label>
                <Input
                  id="siteKeywords"
                  value={settings.siteKeywords?.join(', ')}
                  onChange={(e) => updateSettings('siteKeywords', e.target.value.split(',').map(k => k.trim()))}
                  placeholder="keyword1, keyword2, keyword3"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Features Tab */}
        <TabsContent value="features">
          <Card>
            <CardHeader>
              <CardTitle>Tính năng</CardTitle>
              <CardDescription>
                Bật/tắt các tính năng của website
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="freeShippingThreshold">Ngưỡng miễn phí vận chuyển (VNĐ)</Label>
                <Input
                  id="freeShippingThreshold"
                  type="number"
                  value={settings.freeShippingThreshold}
                  onChange={(e) => updateSettings('freeShippingThreshold', parseInt(e.target.value) || 0)}
                  placeholder="500000"
                />
                <p className="text-sm text-muted-foreground">
                  Đơn hàng trên mức này sẽ được miễn phí vận chuyển
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="lowStockThreshold">Ngưỡng cảnh báo sắp hết hàng</Label>
                <Input
                  id="lowStockThreshold"
                  type="number"
                  value={settings.lowStockThreshold}
                  onChange={(e) => updateSettings('lowStockThreshold', parseInt(e.target.value) || 10)}
                  placeholder="10"
                  min="0"
                  max="1000"
                />
                <p className="text-sm text-muted-foreground">
                  Sản phẩm có số lượng tồn kho {'<='} mức này sẽ được cảnh báo là sắp hết hàng
                </p>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Cho phép đánh giá sản phẩm</Label>
                  <p className="text-sm text-muted-foreground">
                    Khách hàng có thể đánh giá và viết review
                  </p>
                </div>
                <Switch
                  checked={settings.enableReviews}
                  onCheckedChange={(checked) => updateSettings('enableReviews', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Cho phép Wishlist</Label>
                  <p className="text-sm text-muted-foreground">
                    Khách hàng có thể lưu sản phẩm yêu thích
                  </p>
                </div>
                <Switch
                  checked={settings.enableWishlist}
                  onCheckedChange={(checked) => updateSettings('enableWishlist', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Chương trình tích điểm</Label>
                  <p className="text-sm text-muted-foreground">
                    Khách hàng tích điểm khi mua hàng
                  </p>
                </div>
                <Switch
                  checked={settings.enableLoyaltyProgram}
                  onCheckedChange={(checked) => updateSettings('enableLoyaltyProgram', checked)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Cấu hình thông báo</CardTitle>
              <CardDescription>
                Email nhận thông báo từ hệ thống
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="notificationEmail">Email nhận thông báo</Label>
                <Input
                  id="notificationEmail"
                  type="email"
                  value={settings.notificationEmail}
                  onChange={(e) => updateSettings('notificationEmail', e.target.value)}
                  placeholder="admin@example.com"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Bật thông báo email</Label>
                  <p className="text-sm text-muted-foreground">
                    Nhận email khi có đơn hàng mới
                  </p>
                </div>
                <Switch
                  checked={settings.emailNotificationsEnabled}
                  onCheckedChange={(checked) => updateSettings('emailNotificationsEnabled', checked)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Maintenance Tab */}
        <TabsContent value="maintenance">
          <Card>
            <CardHeader>
              <CardTitle>Chế độ bảo trì</CardTitle>
              <CardDescription>
                Khi bật, website sẽ hiển thị trang bảo trì
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg bg-yellow-50 dark:bg-yellow-950">
                <div className="space-y-0.5">
                  <Label>Chế độ bảo trì</Label>
                  <p className="text-sm text-muted-foreground">
                    Bật để hiển thị trang bảo trì cho người dùng
                  </p>
                </div>
                <Switch
                  checked={settings.maintenanceMode}
                  onCheckedChange={(checked) => updateSettings('maintenanceMode', checked)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maintenanceMessage">Thông báo bảo trì</Label>
                <Textarea
                  id="maintenanceMessage"
                  value={settings.maintenanceMessage}
                  onChange={(e) => updateSettings('maintenanceMessage', e.target.value)}
                  placeholder="Hệ thống đang được bảo trì..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
