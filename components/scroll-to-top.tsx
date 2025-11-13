"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

/**
 * ScrollToTop Component
 * Automatically scrolls to the top of the page when the route changes
 * This ensures a consistent user experience when navigating between pages
 */
export function ScrollToTop() {
  const pathname = usePathname()

  useEffect(() => {
    // Scroll to top instantly when pathname changes
    window.scrollTo({ top: 0, left: 0, behavior: "instant" })
  }, [pathname])

  return null
}
