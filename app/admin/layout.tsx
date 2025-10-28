import type React from "react"
import { AdminSidebar } from "@/components/admin-sidebar"
import { AdminRouteGuard } from "@/components/admin-route-guard"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminRouteGuard>
      <div className="h-screen flex overflow-hidden">
        <aside className="w-64 flex-shrink-0 hidden md:block">
          <AdminSidebar />
        </aside>
        <main className="flex-1 overflow-y-auto bg-muted/30">
          <div className="container mx-auto p-6 max-w-7xl">{children}</div>
        </main>
      </div>
    </AdminRouteGuard>
  )
}
