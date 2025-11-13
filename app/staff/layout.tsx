import type React from "react"
import { StaffSidebar } from "@/components/staff-sidebar"
import { StaffRouteGuard } from "@/components/staff-route-guard"

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return (
    <StaffRouteGuard>
      <div className="h-screen flex overflow-hidden">
        <StaffSidebar />
        <main className="flex-1 overflow-y-auto bg-muted/30">
          <div className="container mx-auto p-6 max-w-7xl">{children}</div>
        </main>
      </div>
    </StaffRouteGuard>
  )
}
