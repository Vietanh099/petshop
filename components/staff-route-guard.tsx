"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Loader2 } from "lucide-react"

interface StaffRouteGuardProps {
  children: React.ReactNode
}

export function StaffRouteGuard({ children }: StaffRouteGuardProps) {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [isRedirecting, setIsRedirecting] = useState(false)

  useEffect(() => {
    if (!isLoading && !isRedirecting) {
      // If not logged in, redirect to login
      if (!user) {
        setIsRedirecting(true)
        router.push("/auth/login")
        return
      }

      // If logged in but not staff, redirect to appropriate page
      if (user.role === "admin") {
        setIsRedirecting(true)
        router.push("/admin")
        return
      }

      if (user.role === "customer") {
        setIsRedirecting(true)
        router.push("/")
        return
      }
    }
  }, [user, isLoading, router, isRedirecting])

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-muted/30">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Đang kiểm tra quyền truy cập...</p>
        </div>
      </div>
    )
  }

  // Show loading if user not authenticated or not staff
  if (!user || user.role !== "staff") {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-muted/30">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Đang chuyển hướng...</p>
        </div>
      </div>
    )
  }

  // User is authenticated and has staff role
  return <>{children}</>
}
