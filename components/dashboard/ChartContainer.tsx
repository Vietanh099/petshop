"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Download, Maximize2, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ReactNode } from "react"

interface ChartContainerProps {
  title: string
  description?: string
  children: ReactNode
  loading?: boolean
  error?: string | null
  onRefresh?: () => void
  onExport?: () => void
  onExpand?: () => void
  className?: string
  actions?: ReactNode
}

export function ChartContainer({
  title,
  description,
  children,
  loading = false,
  error = null,
  onRefresh,
  onExport,
  onExpand,
  className,
  actions,
}: ChartContainerProps) {
  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <div className="space-y-1">
          <CardTitle className="text-base font-semibold">{title}</CardTitle>
          {description && (
            <CardDescription className="text-sm">{description}</CardDescription>
          )}
        </div>

        <div className="flex items-center gap-1">
          {actions}

          {onRefresh && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={onRefresh}
              disabled={loading}
            >
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            </Button>
          )}

          {onExport && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={onExport}
              disabled={loading}
            >
              <Download className="h-4 w-4" />
            </Button>
          )}

          {onExpand && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={onExpand}
              disabled={loading}
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="pb-4">
        {loading && (
          <div className="flex items-center justify-center h-[300px]">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {error && !loading && (
          <div className="flex items-center justify-center h-[300px] text-destructive">
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && children}
      </CardContent>
    </Card>
  )
}
