/**
 * Branding Settings Component
 *
 * Handles logo and branding uploads with comprehensive error handling
 * Features:
 * - Drag and drop upload
 * - File validation
 * - Preview with real-time updates
 * - Error recovery
 * - Loading states
 */

'use client';

import { useState, useRef, DragEvent } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Upload, X, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { SafeLogo } from '@/components/safe-logo';

interface LogoData {
  url: string;
  alt?: string;
  width?: number;
  height?: number;
  mimeType?: string;
}

interface BrandingSettingsProps {
  logo?: LogoData;
  logoDark?: LogoData;
  favicon?: LogoData;
  companyName: string;
  onLogoChange: (logo: LogoData) => void;
  onLogoDarkChange: (logoDark: LogoData | undefined) => void;
  onFaviconChange: (favicon: LogoData) => void;
  onCompanyNameChange: (name: string) => void;
}

export function BrandingSettings({
  logo,
  logoDark,
  favicon,
  companyName,
  onLogoChange,
  onLogoDarkChange,
  onFaviconChange,
  onCompanyNameChange,
}: BrandingSettingsProps) {
  const [uploading, setUploading] = useState<{
    logo: boolean;
    logoDark: boolean;
    favicon: boolean;
  }>({
    logo: false,
    logoDark: false,
    favicon: false,
  });

  const [dragOver, setDragOver] = useState<{
    logo: boolean;
    logoDark: boolean;
    favicon: boolean;
  }>({
    logo: false,
    logoDark: false,
    favicon: false,
  });

  const logoInputRef = useRef<HTMLInputElement>(null);
  const logoDarkInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);

  const { toast } = useToast();

  /**
   * Validate file before upload
   */
  const validateFile = (
    file: File,
    type: 'logo' | 'favicon'
  ): { valid: boolean; error?: string } => {
    // Allowed types
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (!allowedTypes.includes(file.type)) {
      return {
        valid: false,
        error: 'Loại file không hợp lệ. Chỉ chấp nhận: JPEG, PNG, WebP, SVG',
      };
    }

    // Size limits
    const maxSize = type === 'favicon' ? 100 * 1024 : 2 * 1024 * 1024; // 100KB for favicon, 2MB for logo
    if (file.size > maxSize) {
      const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(1);
      return {
        valid: false,
        error: `File quá lớn. Tối đa: ${maxSizeMB}MB`,
      };
    }

    return { valid: true };
  };

  /**
   * Get image dimensions from file
   */
  const getImageDimensions = (file: File): Promise<{ width: number; height: number }> => {
    return new Promise((resolve, reject) => {
      // Use native browser Image constructor (not Next.js Image component)
      const img = new window.Image();
      const url = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve({ width: img.width, height: img.height });
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load image'));
      };

      img.src = url;
    });
  };

  /**
   * Upload file to server
   */
  const uploadFile = async (
    file: File,
    uploadType: 'logo' | 'logoDark' | 'favicon'
  ): Promise<LogoData | null> => {
    try {
      setUploading((prev) => ({ ...prev, [uploadType]: true }));

      // Client-side validation
      const validation = validateFile(
        file,
        uploadType === 'favicon' ? 'favicon' : 'logo'
      );

      if (!validation.valid) {
        toast({
          title: 'Lỗi validation',
          description: validation.error,
          variant: 'destructive',
        });
        return null;
      }

      // Get image dimensions (except for SVG)
      let dimensions = { width: 0, height: 0 };
      if (file.type !== 'image/svg+xml') {
        try {
          dimensions = await getImageDimensions(file);
          console.log('[BrandingSettings] Image dimensions:', dimensions);
        } catch (error) {
          console.warn('[BrandingSettings] Could not get dimensions:', error);
        }
      }

      // Prepare form data
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', uploadType);

      // Send dimensions if available
      if (dimensions.width && dimensions.height) {
        formData.append('width', dimensions.width.toString());
        formData.append('height', dimensions.height.toString());
      }

      // Upload to server
      const response = await fetch('/api/upload/logo', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Upload thất bại');
      }

      const data = await response.json();
      const logoData: LogoData = data.data.logo;

      console.log('[BrandingSettings] Upload successful, logo data:', logoData);

      toast({
        title: 'Thành công',
        description: `Upload logo thành công: ${logoData.url}`,
      });

      return logoData;
    } catch (error: any) {
      console.error('[uploadFile] Error:', error);
      toast({
        title: 'Lỗi upload',
        description: error.message || 'Không thể upload file',
        variant: 'destructive',
      });
      return null;
    } finally {
      setUploading((prev) => ({ ...prev, [uploadType]: false }));
    }
  };

  /**
   * Handle file selection from input
   */
  const handleFileSelect = async (
    event: React.ChangeEvent<HTMLInputElement>,
    type: 'logo' | 'logoDark' | 'favicon'
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const uploadedLogo = await uploadFile(file, type);
    if (uploadedLogo) {
      switch (type) {
        case 'logo':
          onLogoChange(uploadedLogo);
          break;
        case 'logoDark':
          onLogoDarkChange(uploadedLogo);
          break;
        case 'favicon':
          onFaviconChange(uploadedLogo);
          break;
      }
    }

    // Reset input
    event.target.value = '';
  };

  /**
   * Handle drag and drop
   */
  const handleDrop = async (
    event: DragEvent<HTMLDivElement>,
    type: 'logo' | 'logoDark' | 'favicon'
  ) => {
    event.preventDefault();
    setDragOver((prev) => ({ ...prev, [type]: false }));

    const file = event.dataTransfer.files?.[0];
    if (!file) return;

    const uploadedLogo = await uploadFile(file, type);
    if (uploadedLogo) {
      switch (type) {
        case 'logo':
          onLogoChange(uploadedLogo);
          break;
        case 'logoDark':
          onLogoDarkChange(uploadedLogo);
          break;
        case 'favicon':
          onFaviconChange(uploadedLogo);
          break;
      }
    }
  };

  /**
   * Handle drag over
   */
  const handleDragOver = (
    event: DragEvent<HTMLDivElement>,
    type: 'logo' | 'logoDark' | 'favicon'
  ) => {
    event.preventDefault();
    setDragOver((prev) => ({ ...prev, [type]: true }));
  };

  /**
   * Handle drag leave
   */
  const handleDragLeave = (
    event: DragEvent<HTMLDivElement>,
    type: 'logo' | 'logoDark' | 'favicon'
  ) => {
    event.preventDefault();
    setDragOver((prev) => ({ ...prev, [type]: false }));
  };

  /**
   * Remove logo
   */
  const handleRemoveLogo = (type: 'logo' | 'logoDark' | 'favicon') => {
    switch (type) {
      case 'logo':
        // Don't allow removing main logo, just show warning
        toast({
          title: 'Cảnh báo',
          description: 'Logo chính không thể xóa. Vui lòng upload logo mới để thay thế.',
          variant: 'destructive',
        });
        break;
      case 'logoDark':
        onLogoDarkChange(undefined);
        break;
      case 'favicon':
        // Don't allow removing favicon
        toast({
          title: 'Cảnh báo',
          description: 'Favicon không thể xóa. Vui lòng upload favicon mới để thay thế.',
          variant: 'destructive',
        });
        break;
    }
  };

  /**
   * Render upload zone
   */
  const renderUploadZone = (
    type: 'logo' | 'logoDark' | 'favicon',
    currentLogo: LogoData | undefined,
    inputRef: React.RefObject<HTMLInputElement | null>,
    title: string,
    description: string,
    optional: boolean = false
  ) => {
    const isUploading = uploading[type];
    const isDragOver = dragOver[type];

    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>{title}</Label>
          {optional && <span className="text-xs text-muted-foreground">(Tùy chọn)</span>}
        </div>
        <p className="text-sm text-muted-foreground">{description}</p>

        {/* Upload Zone */}
        <div
          className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${
            isDragOver ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
          }`}
          onDrop={(e) => handleDrop(e, type)}
          onDragOver={(e) => handleDragOver(e, type)}
          onDragLeave={(e) => handleDragLeave(e, type)}
        >
          {isUploading ? (
            <div className="flex flex-col items-center justify-center space-y-2">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Đang upload...</p>
            </div>
          ) : currentLogo ? (
            <div className="flex items-center gap-4">
              <div className="relative h-16 w-16 border rounded overflow-hidden bg-muted">
                <Image
                  src={currentLogo.url}
                  alt={currentLogo.alt || 'Logo'}
                  fill
                  className="object-contain"
                  unoptimized={currentLogo.url.endsWith('.svg')}
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{currentLogo.url.split('/').pop()}</p>
                <p className="text-xs text-muted-foreground">
                  {currentLogo.mimeType} • {currentLogo.width}x{currentLogo.height}px
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => inputRef.current?.click()}
                >
                  Thay đổi
                </Button>
                {optional && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => handleRemoveLogo(type)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center space-y-3">
              <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                <ImageIcon className="h-6 w-6 text-muted-foreground" />
              </div>
              <div className="text-center">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => inputRef.current?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Chọn file
                </Button>
                <p className="text-xs text-muted-foreground mt-2">
                  hoặc kéo thả file vào đây
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                JPEG, PNG, WebP, SVG • Tối đa {type === 'favicon' ? '100KB' : '2MB'}
              </p>
            </div>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp,image/svg+xml"
            className="hidden"
            onChange={(e) => handleFileSelect(e, type)}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Company Name */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="companyName">Tên công ty</Label>
            <Input
              id="companyName"
              value={companyName}
              onChange={(e) => onCompanyNameChange(e.target.value)}
              placeholder="Sữa Mẹ Việt"
              maxLength={100}
            />
            <p className="text-sm text-muted-foreground">
              Tên công ty sẽ hiển thị cùng logo trên header
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Main Logo */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          {renderUploadZone(
            'logo',
            logo,
            logoInputRef,
            'Logo chính',
            'Logo hiển thị trên header và footer website'
          )}
        </CardContent>
      </Card>

      {/* Dark Mode Logo */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          {renderUploadZone(
            'logoDark',
            logoDark,
            logoDarkInputRef,
            'Logo Dark Mode',
            'Logo sẽ được sử dụng khi website ở chế độ tối',
            true
          )}
        </CardContent>
      </Card>

      {/* Favicon */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          {renderUploadZone(
            'favicon',
            favicon,
            faviconInputRef,
            'Favicon',
            'Icon hiển thị trên tab trình duyệt (khuyến nghị: 32x32px hoặc 512x512px)'
          )}
        </CardContent>
      </Card>

      {/* Preview */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label>Xem trước</Label>
            <CardDescription>Xem logo hiển thị trên header</CardDescription>
          </div>

          <div className="p-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
            <SafeLogo
              logo={logo}
              logoDark={logoDark}
              companyName={companyName}
              size="lg"
              variant="full"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-2 p-4 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-900 rounded-lg">
              <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />
              <div className="text-sm text-amber-800 dark:text-amber-200">
                <p className="font-medium">Lưu ý:</p>
                <ul className="list-disc ml-4 mt-1 space-y-1">
                  <li>Sau khi upload logo, nhớ nhấn nút &quot;Lưu thay đổi&quot; ở góc trên cùng bên phải</li>
                  <li>Favicon có thể mất vài giây để cập nhật do browser cache</li>
                  <li>Nếu favicon không đổi, thử hard refresh (Ctrl+Shift+R hoặc Ctrl+F5)</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default BrandingSettings;
