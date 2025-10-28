"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { useToast } from "@/hooks/use-toast"

const loginSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
  remember: z.boolean().optional(),
})

type LoginFormData = z.infer<typeof loginSchema>

export default function LoginPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()
  const { login, user } = useAuth()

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
        toast({
          title: "Đăng nhập thành công!",
          description: `Chào mừng bạn trở lại`,
        })

        // Redirect based on role from login result
        const userRole = result.user?.role

        // Determine redirect URL based on role
        let redirectUrl = "/account"
        if (userRole === "admin") {
          redirectUrl = "/admin"
        } else if (userRole === "staff") {
          redirectUrl = "/staff"
        }

        // IMPORTANT: For protected routes (/account, /checkout), we need to ensure
        // the cookie is fully set before redirecting. Otherwise middleware will
        // redirect back to login. For /admin and /staff, client-side guards handle auth.

        // Wait longer for customer routes since they're protected by middleware
        const waitTime = userRole === "customer" ? 1500 : 200

        // Use setTimeout to allow browser to process the cookie from the API response
        setTimeout(() => {
          // Use window.location.href for full page reload
          // This ensures middleware runs with fresh cookies
          window.location.href = redirectUrl
        }, waitTime)
      } else {
        toast({
          title: "Đăng nhập thất bại",
          description: result.error || "Email hoặc mật khẩu không chính xác",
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
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-md mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Đăng nhập</CardTitle>
              <CardDescription>Đăng nhập vào tài khoản của bạn để tiếp tục</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="email@example.com" {...field} />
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
                          <Input type="password" placeholder="••••••••" {...field} />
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
                          <FormLabel className="text-sm font-normal cursor-pointer">Ghi nhớ đăng nhập</FormLabel>
                        </FormItem>
                      )}
                    />

                    <Link href="/auth/forgot-password" className="text-sm text-primary-foreground hover:opacity-70 hover:underline font-medium transition-all">
                      Quên mật khẩu?
                    </Link>
                  </div>

                  <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
                  </Button>

                  <p className="text-center text-sm text-muted-foreground">
                    Chưa có tài khoản?{" "}
                    <Link href="/auth/register" className="text-primary-foreground hover:opacity-70 hover:underline font-semibold transition-all">
                      Đăng ký ngay
                    </Link>
                  </p>
                </form>
              </Form>
            </CardContent>
          </Card>
      </div>
    </div>
  )
}
