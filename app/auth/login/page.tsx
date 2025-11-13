"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Spinner } from "@/components/ui/spinner"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState, Suspense } from "react"
import { useAuth } from "@/lib/auth-context"
import { useToast } from "@/hooks/use-toast"
import { LogIn, Mail, Lock, Sparkles, Eye, EyeOff } from "lucide-react"

const loginSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
  remember: z.boolean().optional(),
})

type LoginFormData = z.infer<typeof loginSchema>

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const returnUrl = searchParams.get('returnUrl')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const { toast } = useToast()
  const { login, user } = useAuth()

  // Debug: Log returnUrl on component mount
  console.log('[LoginForm] Component rendered. ReturnUrl from searchParams:', returnUrl)

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      remember: false,
    },
  })

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true)

    try {
      const result = await login(data.email, data.password)

      if (result.success) {
        // Determine redirect URL - use returnUrl if provided, otherwise default to account page
        const redirectUrl = returnUrl || "/account"

        console.log('[Login] Success! ReturnUrl:', returnUrl, 'Redirecting to:', redirectUrl)

        toast({
          title: "Đăng nhập thành công!",
          description: returnUrl ? "Đang chuyển hướng..." : "Tài khoản của bạn đã được đăng nhập",
        })

        // Wait to ensure cookies are properly set by the browser
        // Use setTimeout and window.location for reliable redirect
        setTimeout(() => {
          console.log('[Login] Redirecting now to:', redirectUrl)
          window.location.href = redirectUrl
        }, 1500)
      } else {
        // Parse error code from response for better UX
        let errorMessage = result.error || "Email hoặc mật khẩu không chính xác"

        // Check if there's an error code in the response
        if (result.errorCode) {
          switch (result.errorCode) {
            case 'USER_NOT_FOUND':
              errorMessage = "Tài khoản không tồn tại trong hệ thống"
              break
            case 'INVALID_PASSWORD':
              errorMessage = "Mật khẩu không chính xác"
              break
            case 'ACCOUNT_DEACTIVATED':
              errorMessage = "Tài khoản đã bị vô hiệu hóa. Vui lòng liên hệ hỗ trợ."
              break
            default:
              errorMessage = result.error || "Email hoặc mật khẩu không chính xác"
          }
        }

        toast({
          title: "Đăng nhập thất bại",
          description: errorMessage,
          variant: "destructive",
        })
        setIsSubmitting(false)
      }
    } catch (error) {
      toast({
        title: "Đăng nhập thất bại",
        description: "Đã có lỗi xảy ra. Vui lòng thử lại.",
        variant: "destructive",
      })
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <Badge variant="soft" className="mx-auto">
            <Sparkles className="size-3 mr-1" />
            Chào mừng trở lại
          </Badge>
          <h1 className="text-3xl font-bold text-foreground">Đăng nhập</h1>
          <p className="text-muted-foreground">
            Đăng nhập để tiếp tục mua sắm
          </p>
        </div>

        {/* Login Card */}
        <Card variant="elevated" className="backdrop-blur-sm bg-card/95">
          <CardContent className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                          <Input
                            type="email"
                            placeholder="email@example.com"
                            className="pl-10"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mật khẩu</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            className="pl-10 pr-10"
                            {...field}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                            tabIndex={-1}
                          >
                            {showPassword ? (
                              <EyeOff className="size-4" />
                            ) : (
                              <Eye className="size-4" />
                            )}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex items-center justify-between">
                  <FormField
                    control={form.control}
                    name="remember"
                    render={({ field }) => (
                      <FormItem className="flex items-center gap-2 space-y-0">
                        <FormControl>
                          <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                        <FormLabel className="text-sm font-normal cursor-pointer">
                          Ghi nhớ đăng nhập
                        </FormLabel>
                      </FormItem>
                    )}
                  />

                  <Link
                    href="/auth/forgot-password"
                    className="text-sm text-primary hover:text-primary/80 hover:underline font-medium transition-colors"
                  >
                    Quên mật khẩu?
                  </Link>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  variant="gradient"
                  className="w-full shadow-lg"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Spinner size="sm" variant="white" className="mr-2" />
                      Đang đăng nhập...
                    </>
                  ) : (
                    <>
                      <LogIn className="mr-2 size-4" />
                      Đăng nhập
                    </>
                  )}
                </Button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">hoặc</span>
                  </div>
                </div>

                <p className="text-center text-sm text-muted-foreground">
                  Chưa có tài khoản?{" "}
                  <Link
                    href={returnUrl ? `/auth/register?returnUrl=${encodeURIComponent(returnUrl)}` : "/auth/register"}
                    className="text-primary hover:text-primary/80 hover:underline font-semibold transition-colors"
                  >
                    Đăng ký ngay
                  </Link>
                </p>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Back to home */}
        <div className="text-center">
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1"
          >
            ← Quay lại trang chủ
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <Badge variant="soft" className="mx-auto">
              <Sparkles className="size-3 mr-1" />
              Chào mừng trở lại
            </Badge>
            <h1 className="text-3xl font-bold text-foreground">Đăng nhập</h1>
            <p className="text-muted-foreground">Đang tải...</p>
          </div>
        </div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  )
}
