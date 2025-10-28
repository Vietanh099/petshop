"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { getUserByEmail } from "@/lib/mock-data"
import { ArrowLeft, Mail } from "lucide-react"

const forgotPasswordSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
})

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [emailSent, setEmailSent] = useState(false)
  const { toast } = useToast()

  const form = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  })

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsSubmitting(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    // Check if email exists in mock data
    const user = getUserByEmail(data.email)

    if (user) {
      setEmailSent(true)
      toast({
        title: "Email đã được gửi!",
        description: "Vui lòng kiểm tra hộp thư của bạn để đặt lại mật khẩu",
      })
    } else {
      toast({
        title: "Email không tồn tại",
        description: "Không tìm thấy tài khoản với email này",
        variant: "destructive",
      })
    }

    setIsSubmitting(false)
  }

  return (
    <div className="container mx-auto px-4 py-16">
      <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl">Quên mật khẩu</CardTitle>
            <CardDescription>
              {emailSent
                ? "Chúng tôi đã gửi hướng dẫn đặt lại mật khẩu đến email của bạn"
                : "Nhập email của bạn để nhận hướng dẫn đặt lại mật khẩu"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {emailSent ? (
              <div className="space-y-6">
                <div className="flex flex-col items-center justify-center py-8 space-y-4">
                  <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
                    <Mail className="h-8 w-8 text-green-600" />
                  </div>
                  <div className="text-center space-y-2">
                    <p className="text-sm text-muted-foreground">
                      Email đã được gửi đến <strong>{form.getValues("email")}</strong>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Vui lòng kiểm tra hộp thư và làm theo hướng dẫn để đặt lại mật khẩu của bạn.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full bg-transparent"
                    onClick={() => router.push("/auth/reset-password?email=" + form.getValues("email"))}
                  >
                    Đặt lại mật khẩu ngay
                  </Button>

                  <Button type="button" variant="ghost" className="w-full" onClick={() => setEmailSent(false)}>
                    Gửi lại email
                  </Button>
                </div>
              </div>
            ) : (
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

                  <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? "Đang gửi..." : "Gửi hướng dẫn"}
                  </Button>

                  <Link
                    href="/auth/login"
                    className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-primary"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Quay lại đăng nhập
                  </Link>
                </form>
              </Form>
            )}
          </CardContent>
      </Card>
    </div>
  )
}
