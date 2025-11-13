"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Spinner } from "@/components/ui/spinner"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState, Suspense } from "react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth-context"
import { UserPlus, Mail, Lock, User, Phone, Sparkles, Info, Eye, EyeOff, Check, X } from "lucide-react"

const registerSchema = z
  .object({
    fullName: z.string().min(2, "Họ tên phải có ít nhất 2 ký tự"),
    email: z.string().email("Email không hợp lệ"),
    phone: z.string().regex(/^[0-9]{10,11}$/, "Số điện thoại phải có 10-11 chữ số"),
    password: z
      .string()
      .min(8, "Mật khẩu phải có ít nhất 8 ký tự")
      .regex(/[A-Z]/, "Phải có ít nhất 1 chữ cái viết hoa")
      .regex(/[a-z]/, "Phải có ít nhất 1 chữ cái viết thường")
      .regex(/[0-9]/, "Phải có ít nhất 1 chữ số"),
    confirmPassword: z.string(),
    agreeTerms: z.boolean().refine((val) => val === true, "Bạn phải đồng ý với điều khoản"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
  })

type RegisterFormData = z.infer<typeof registerSchema>

// Password strength checker
const checkPasswordStrength = (password: string) => {
  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
  }

  const passedChecks = Object.values(checks).filter(Boolean).length

  return {
    checks,
    strength: passedChecks === 4 ? "strong" : passedChecks >= 2 ? "medium" : "weak",
    score: passedChecks,
  }
}

function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const returnUrl = searchParams.get('returnUrl')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const { toast } = useToast()
  const { register: registerUser } = useAuth()

  // Debug: Log returnUrl on component mount
  console.log('[RegisterForm] Component rendered. ReturnUrl from searchParams:', returnUrl)

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      agreeTerms: false,
    },
  })

  const onSubmit = async (data: RegisterFormData) => {
    setIsSubmitting(true)

    try {
      // Call the real register API
      const result = await registerUser({
        email: data.email,
        password: data.password,
        fullName: data.fullName,
        phone: data.phone,
      })

      if (result.success) {
        // Determine redirect URL - use returnUrl if provided, otherwise default to account page
        const redirectUrl = returnUrl || "/account"

        console.log('[Register] Success! ReturnUrl:', returnUrl, 'Redirecting to:', redirectUrl)

        toast({
          title: "Đăng ký thành công!",
          description: returnUrl ? "Đang chuyển hướng..." : "Tài khoản của bạn đã được tạo và đăng nhập tự động",
        })

        // Wait to ensure cookies are properly set by the browser
        // Use setTimeout and window.location for reliable redirect
        setTimeout(() => {
          console.log('[Register] Redirecting now to:', redirectUrl)
          window.location.href = redirectUrl
        }, 1500)
      } else {
        // Parse error code from response for better UX
        let errorMessage = result.error || "Vui lòng thử lại"

        // Check if there's an error code in the response
        if (result.errorCode) {
          switch (result.errorCode) {
            case 'EMAIL_EXISTS':
              errorMessage = "Email này đã được đăng ký trong hệ thống"
              break
            case 'PHONE_EXISTS':
              errorMessage = "Số điện thoại này đã được đăng ký trong hệ thống"
              break
            case 'VALIDATION_ERROR':
              errorMessage = result.error || "Dữ liệu không hợp lệ"
              break
            case 'DUPLICATE_KEY':
              errorMessage = result.error || "Thông tin đã được sử dụng"
              break
            default:
              errorMessage = result.error || "Vui lòng thử lại"
          }
        }

        toast({
          title: "Đăng ký thất bại",
          description: errorMessage,
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Có lỗi xảy ra. Vui lòng thử lại sau.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Watch password field for strength indicator
  const password = form.watch("password") || ""
  const passwordStrength = checkPasswordStrength(password)

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 flex items-center justify-center p-4 py-16">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <Badge variant="soft" className="mx-auto">
            <Sparkles className="size-3 mr-1" />
            Tham gia cùng chúng tôi
          </Badge>
          <h1 className="text-3xl font-bold text-foreground">Đăng ký tài khoản</h1>
          <p className="text-muted-foreground">
            Tạo tài khoản để bắt đầu mua sắm
          </p>
        </div>

        {/* Info Alert */}
        <Alert variant="info">
          <Info className="size-4" />
          <AlertDescription>
            Đã có tài khoản?{" "}
            <Link
              href={returnUrl ? `/auth/login?returnUrl=${encodeURIComponent(returnUrl)}` : "/auth/login"}
              className="font-semibold text-primary hover:text-primary/80 underline"
            >
              Đăng nhập ngay
            </Link>
          </AlertDescription>
        </Alert>

        {/* Register Card */}
        <Card variant="elevated" className="backdrop-blur-sm bg-card/95">
          <CardContent className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Họ và tên</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                          <Input
                            placeholder="Nguyễn Văn A"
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
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Số điện thoại</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                          <Input
                            placeholder="0912345678"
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

                      {/* Password strength indicator */}
                      {password && (
                        <div className="space-y-2 pt-2">
                          <div className="flex gap-1">
                            {[1, 2, 3, 4].map((level) => (
                              <div
                                key={level}
                                className={`h-1 flex-1 rounded-full transition-colors ${
                                  level <= passwordStrength.score
                                    ? passwordStrength.strength === "strong"
                                      ? "bg-green-500"
                                      : passwordStrength.strength === "medium"
                                      ? "bg-yellow-500"
                                      : "bg-red-500"
                                    : "bg-muted"
                                }`}
                              />
                            ))}
                          </div>
                          <div className="text-xs space-y-1">
                            <div className="flex items-center gap-1.5">
                              {passwordStrength.checks.length ? (
                                <Check className="size-3 text-green-600" />
                              ) : (
                                <X className="size-3 text-muted-foreground" />
                              )}
                              <span className={passwordStrength.checks.length ? "text-green-600" : "text-muted-foreground"}>
                                Ít nhất 8 ký tự
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {passwordStrength.checks.uppercase ? (
                                <Check className="size-3 text-green-600" />
                              ) : (
                                <X className="size-3 text-muted-foreground" />
                              )}
                              <span className={passwordStrength.checks.uppercase ? "text-green-600" : "text-muted-foreground"}>
                                1 chữ cái viết hoa
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {passwordStrength.checks.lowercase ? (
                                <Check className="size-3 text-green-600" />
                              ) : (
                                <X className="size-3 text-muted-foreground" />
                              )}
                              <span className={passwordStrength.checks.lowercase ? "text-green-600" : "text-muted-foreground"}>
                                1 chữ cái viết thường
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {passwordStrength.checks.number ? (
                                <Check className="size-3 text-green-600" />
                              ) : (
                                <X className="size-3 text-muted-foreground" />
                              )}
                              <span className={passwordStrength.checks.number ? "text-green-600" : "text-muted-foreground"}>
                                1 chữ số
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Xác nhận mật khẩu</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                          <Input
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="••••••••"
                            className="pl-10 pr-10"
                            {...field}
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                            tabIndex={-1}
                          >
                            {showConfirmPassword ? (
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

                <FormField
                  control={form.control}
                  name="agreeTerms"
                  render={({ field }) => (
                    <FormItem className="flex items-start gap-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          className="mt-1"
                        />
                      </FormControl>
                      <FormLabel className="text-sm font-normal cursor-pointer leading-relaxed">
                        Tôi đồng ý với{" "}
                        <Link
                          href="/terms"
                          className="text-primary hover:text-primary/80 hover:underline font-medium"
                        >
                          Điều khoản dịch vụ
                        </Link>{" "}
                        và{" "}
                        <Link
                          href="/privacy"
                          className="text-primary hover:text-primary/80 hover:underline font-medium"
                        >
                          Chính sách bảo mật
                        </Link>
                      </FormLabel>
                      <FormMessage />
                    </FormItem>
                  )}
                />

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
                      Đang đăng ký...
                    </>
                  ) : (
                    <>
                      <UserPlus className="mr-2 size-4" />
                      Đăng ký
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
                  Đã có tài khoản?{" "}
                  <Link
                    href={returnUrl ? `/auth/login?returnUrl=${encodeURIComponent(returnUrl)}` : "/auth/login"}
                    className="text-primary hover:text-primary/80 hover:underline font-semibold transition-colors"
                  >
                    Đăng nhập ngay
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

export default function RegisterPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <Badge variant="soft" className="mx-auto">
              <Sparkles className="size-3 mr-1" />
              Tham gia cùng chúng tôi
            </Badge>
            <h1 className="text-3xl font-bold text-foreground">Đăng ký tài khoản</h1>
            <p className="text-muted-foreground">Đang tải...</p>
          </div>
        </div>
      </div>
    }>
      <RegisterForm />
    </Suspense>
  )
}
