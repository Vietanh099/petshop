/**
 * Style Guide Page
 * Comprehensive showcase of the Pet Shop design system
 * Displays colors, typography, components, and usage examples
 */

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { FeatureCard } from '@/components/ui/feature-card';
import { StatCard } from '@/components/ui/stat-card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import {
  Shield,
  Truck,
  HeadphonesIcon,
  Award,
  Heart,
  Sparkles,
  TrendingUp,
  Users,
  ShoppingCart,
  Package,
  CheckCircle,
  AlertCircle,
  Info,
  AlertTriangle,
} from 'lucide-react';

export default function StyleGuidePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-16 border-b">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <h1 className="text-5xl md:text-6xl font-bold gradient-text">
              Design System
            </h1>
            <p className="text-xl text-muted-foreground">
              Pet Shop - Pet Care Theme
            </p>
            <p className="text-sm text-muted-foreground">
              OKLCH Color Space • WCAG AA Compliant • Modern & Accessible
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <div className="container mx-auto px-4 py-16 space-y-24">
        {/* Colors Section */}
        <section className="space-y-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Color Palette</h2>
            <p className="text-muted-foreground">
              Our color system uses OKLCH for perceptually uniform, accessible colors
            </p>
          </div>

          {/* Brand Colors */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Brand Colors</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="h-24 rounded-lg bg-primary flex items-center justify-center">
                      <span className="text-primary-foreground font-semibold">
                        Primary
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold">Soft Teal Green</p>
                      <p className="text-sm text-muted-foreground">
                        Growth, vitality, pet wellness
                      </p>
                      <code className="text-xs bg-muted px-2 py-1 rounded mt-2 inline-block">
                        oklch(0.72 0.15 165)
                      </code>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="h-24 rounded-lg bg-secondary flex items-center justify-center">
                      <span className="text-secondary-foreground font-semibold">
                        Secondary
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold">Serene Blue</p>
                      <p className="text-sm text-muted-foreground">
                        Trust, safety, pet care
                      </p>
                      <code className="text-xs bg-muted px-2 py-1 rounded mt-2 inline-block">
                        oklch(0.78 0.08 245)
                      </code>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="h-24 rounded-lg bg-accent flex items-center justify-center">
                      <span className="text-accent-foreground font-semibold">
                        Accent
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold">Warm Peach</p>
                      <p className="text-sm text-muted-foreground">
                        Warmth, pet love, happiness
                      </p>
                      <code className="text-xs bg-muted px-2 py-1 rounded mt-2 inline-block">
                        oklch(0.83 0.10 35)
                      </code>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Semantic Colors */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Semantic Colors</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <div className="h-16 rounded-lg bg-success flex items-center justify-center">
                  <span className="text-success-foreground font-medium text-sm">
                    Success
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-16 rounded-lg bg-warning flex items-center justify-center">
                  <span className="text-warning-foreground font-medium text-sm">
                    Warning
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-16 rounded-lg bg-destructive flex items-center justify-center">
                  <span className="text-destructive-foreground font-medium text-sm">
                    Destructive
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-16 rounded-lg bg-info flex items-center justify-center">
                  <span className="text-info-foreground font-medium text-sm">
                    Info
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Separator />

        {/* Typography Section */}
        <section className="space-y-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Typography</h2>
            <p className="text-muted-foreground">
              Nunito for headings, Inter for body text - both with Vietnamese support
            </p>
          </div>

          <Card>
            <CardContent className="pt-6 space-y-6">
              <div>
                <h1>Heading 1 - Main Headlines</h1>
                <p className="text-sm text-muted-foreground">Nunito Bold, Responsive</p>
              </div>
              <div>
                <h2>Heading 2 - Section Titles</h2>
                <p className="text-sm text-muted-foreground">Nunito Bold, Responsive</p>
              </div>
              <div>
                <h3>Heading 3 - Subsections</h3>
                <p className="text-sm text-muted-foreground">Nunito Bold, Responsive</p>
              </div>
              <div>
                <h4>Heading 4 - Smaller Headings</h4>
                <p className="text-sm text-muted-foreground">Nunito Bold, Responsive</p>
              </div>
              <div>
                <p className="text-base">
                  Body text - Đây là văn bản tiếng Việt với dấu. The quick brown fox
                  jumps over the lazy dog. Numbers: 0123456789
                </p>
                <p className="text-sm text-muted-foreground">Inter Regular, 1.7 line-height</p>
              </div>
            </CardContent>
          </Card>
        </section>

        <Separator />

        {/* Buttons Section */}
        <section className="space-y-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Buttons</h2>
            <p className="text-muted-foreground">
              Multiple variants and sizes for different use cases
            </p>
          </div>

          <div className="space-y-6">
            {/* Variants */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Variants</h3>
              <div className="flex flex-wrap gap-3">
                <Button variant="default">Default</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="soft">Soft</Button>
                <Button variant="gradient">Gradient</Button>
                <Button variant="success">Success</Button>
                <Button variant="warning">Warning</Button>
                <Button variant="destructive">Destructive</Button>
                <Button variant="link">Link</Button>
              </div>
            </div>

            {/* Sizes */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Sizes</h3>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm">Small</Button>
                <Button size="default">Default</Button>
                <Button size="lg">Large</Button>
                <Button size="xl">Extra Large</Button>
              </div>
            </div>

            {/* With Icons */}
            <div>
              <h3 className="text-lg font-semibold mb-4">With Icons</h3>
              <div className="flex flex-wrap gap-3">
                <Button>
                  <Heart className="mr-2" />
                  Yêu thích
                </Button>
                <Button variant="outline">
                  <ShoppingCart className="mr-2" />
                  Thêm vào giỏ
                </Button>
                <Button variant="gradient">
                  <Sparkles className="mr-2" />
                  Đặc biệt
                </Button>
              </div>
            </div>
          </div>
        </section>

        <Separator />

        {/* Badges Section */}
        <section className="space-y-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Badges</h2>
            <p className="text-muted-foreground">
              Status indicators and labels with semantic colors
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Basic Variants</h3>
              <div className="flex flex-wrap gap-3">
                <Badge variant="default">Default</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="outline">Outline</Badge>
                <Badge variant="soft">Soft</Badge>
                <Badge variant="dot">Dot Indicator</Badge>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Order Status</h3>
              <div className="flex flex-wrap gap-3">
                <Badge variant="pending">Chờ xác nhận</Badge>
                <Badge variant="confirmed">Đã xác nhận</Badge>
                <Badge variant="processing">Đang xử lý</Badge>
                <Badge variant="shipping">Đang giao</Badge>
                <Badge variant="delivered">Đã giao</Badge>
                <Badge variant="cancelled">Đã hủy</Badge>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Semantic Status</h3>
              <div className="flex flex-wrap gap-3">
                <Badge variant="success">Success</Badge>
                <Badge variant="warning">Warning</Badge>
                <Badge variant="error">Error</Badge>
                <Badge variant="info">Info</Badge>
              </div>
            </div>
          </div>
        </section>

        <Separator />

        {/* Alerts Section */}
        <section className="space-y-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Alerts</h2>
            <p className="text-muted-foreground">
              Contextual feedback messages for user actions
            </p>
          </div>

          <div className="space-y-4">
            <Alert variant="default">
              <Info />
              <AlertTitle>Default Alert</AlertTitle>
              <AlertDescription>
                This is a default alert for general information.
              </AlertDescription>
            </Alert>

            <Alert variant="success">
              <CheckCircle />
              <AlertTitle>Success!</AlertTitle>
              <AlertDescription>
                Đơn hàng của bạn đã được xác nhận thành công.
              </AlertDescription>
            </Alert>

            <Alert variant="warning">
              <AlertTriangle />
              <AlertTitle>Cảnh báo</AlertTitle>
              <AlertDescription>
                Sản phẩm này sắp hết hàng. Vui lòng đặt hàng sớm.
              </AlertDescription>
            </Alert>

            <Alert variant="destructive">
              <AlertCircle />
              <AlertTitle>Lỗi!</AlertTitle>
              <AlertDescription>
                Có lỗi xảy ra khi xử lý yêu cầu của bạn. Vui lòng thử lại.
              </AlertDescription>
            </Alert>

            <Alert variant="info">
              <Info />
              <AlertTitle>Thông tin</AlertTitle>
              <AlertDescription>
                Chúng tôi có chương trình khuyến mãi đặc biệt cho khách hàng mới.
              </AlertDescription>
            </Alert>
          </div>
        </section>

        <Separator />

        {/* Cards Section */}
        <section className="space-y-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Cards</h2>
            <p className="text-muted-foreground">
              Flexible containers with multiple variants and hover effects
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card variant="default">
              <CardHeader>
                <CardTitle>Default Card</CardTitle>
                <CardDescription>Standard card with border and shadow</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  This is the default card variant used throughout the application.
                </p>
              </CardContent>
            </Card>

            <Card variant="elevated" hover="lift">
              <CardHeader>
                <CardTitle>Elevated Card</CardTitle>
                <CardDescription>Enhanced shadow with lift effect</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Hover over this card to see the lift animation effect.
                </p>
              </CardContent>
            </Card>

            <Card variant="gradient">
              <CardHeader>
                <CardTitle>Gradient Card</CardTitle>
                <CardDescription>Subtle gradient background</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Perfect for highlighting special content or promotions.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <Separator />

        {/* Feature Cards Section */}
        <section className="space-y-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Feature Cards</h2>
            <p className="text-muted-foreground">
              Specialized cards for displaying features and benefits
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            <FeatureCard
              icon={Shield}
              title="100% Chính hãng"
              description="Cam kết sản phẩm nhập khẩu chính hãng từ các thương hiệu uy tín"
              badge={<Badge variant="success">Verified</Badge>}
            />
            <FeatureCard
              icon={Truck}
              title="Giao hàng nhanh"
              description="Giao hàng toàn quốc trong 24-48h"
              iconColor="text-secondary"
            />
            <FeatureCard
              icon={HeadphonesIcon}
              title="Hỗ trợ 24/7"
              description="Đội ngũ tư vấn nhiệt tình, chuyên nghiệp"
              iconColor="text-accent"
            />
            <FeatureCard
              icon={Award}
              title="Uy tín 10 năm"
              description="Được hàng nghìn khách hàng tin tưởng"
              iconColor="text-warning"
            />
          </div>
        </section>

        <Separator />

        {/* Stat Cards Section */}
        <section className="space-y-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Statistics Cards</h2>
            <p className="text-muted-foreground">
              Display metrics and key numbers with trend indicators
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            <StatCard
              label="Tổng doanh thu"
              value="₫125.4M"
              icon={TrendingUp}
              change={12.5}
              changeLabel="so với tháng trước"
              trend="up"
            />
            <StatCard
              label="Khách hàng"
              value="2,847"
              icon={Users}
              change={8.2}
              changeLabel="người mới"
              trend="up"
            />
            <StatCard
              label="Đơn hàng"
              value="1,234"
              icon={ShoppingCart}
              change={-3.1}
              changeLabel="so với tuần trước"
              trend="down"
            />
            <StatCard
              label="Sản phẩm"
              value="456"
              icon={Package}
              description="Đang có sẵn trong kho"
            />
          </div>
        </section>

        <Separator />

        {/* Utilities Section */}
        <section className="space-y-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Utility Classes</h2>
            <p className="text-muted-foreground">
              Custom utility classes for special effects and styling
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Gradient Text</CardTitle>
                <CardDescription>Apply gradient to text</CardDescription>
              </CardHeader>
              <CardContent>
                <h3 className="text-3xl font-bold gradient-text">
                  Beautiful Gradient Text
                </h3>
                <code className="text-xs bg-muted px-2 py-1 rounded mt-4 inline-block">
                  className="gradient-text"
                </code>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardHeader>
                <CardTitle>Hover Lift</CardTitle>
                <CardDescription>Subtle lift animation on hover</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Hover over this card to see the effect
                </p>
                <code className="text-xs bg-muted px-2 py-1 rounded mt-4 inline-block">
                  className="hover-lift"
                </code>
              </CardContent>
            </Card>

            <Card className="glass">
              <CardHeader>
                <CardTitle>Glass Morphism</CardTitle>
                <CardDescription>Frosted glass effect with blur</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Translucent card with backdrop blur
                </p>
                <code className="text-xs bg-muted px-2 py-1 rounded mt-4 inline-block">
                  className="glass"
                </code>
              </CardContent>
            </Card>

            <Card className="glow">
              <CardHeader>
                <CardTitle>Glow Effect</CardTitle>
                <CardDescription>Subtle glow with primary color</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Soft glow around the element
                </p>
                <code className="text-xs bg-muted px-2 py-1 rounded mt-4 inline-block">
                  className="glow"
                </code>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Footer Note */}
        <section className="text-center py-12">
          <div className="max-w-2xl mx-auto space-y-4">
            <h3 className="text-2xl font-bold">Theme Implementation Complete</h3>
            <p className="text-muted-foreground">
              This design system provides a comprehensive, accessible, and modern
              foundation for the Sữa Mẹ Việt brand. All components follow WCAG AA
              guidelines and are built with OKLCH color space for optimal display
              quality.
            </p>
            <div className="flex justify-center gap-4 pt-4">
              <Badge variant="success">WCAG AA Compliant</Badge>
              <Badge variant="info">OKLCH Colors</Badge>
              <Badge variant="secondary">Responsive</Badge>
              <Badge variant="soft">Modern Design</Badge>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
