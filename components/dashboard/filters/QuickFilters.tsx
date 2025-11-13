"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import { orderStatusConfig, paymentMethodConfig } from "@/lib/dashboard/chartConfig"

interface QuickFiltersProps {
  statusFilter: string[]
  paymentMethodFilter: string[]
  onStatusChange: (statuses: string[]) => void
  onPaymentMethodChange: (methods: string[]) => void
  onClear: () => void
}

export function QuickFilters({
  statusFilter,
  paymentMethodFilter,
  onStatusChange,
  onPaymentMethodChange,
  onClear,
}: QuickFiltersProps) {
  const hasFilters = statusFilter.length > 0 || paymentMethodFilter.length > 0

  if (!hasFilters) return null

  const removeStatusFilter = (status: string) => {
    onStatusChange(statusFilter.filter(s => s !== status))
  }

  const removePaymentFilter = (method: string) => {
    onPaymentMethodChange(paymentMethodFilter.filter(m => m !== method))
  }

  return (
    <div className="flex items-center gap-2 flex-wrap p-4 bg-muted/50 rounded-lg">
      <span className="text-sm font-medium text-muted-foreground">Bộ lọc:</span>

      {statusFilter.map((status) => (
        <Badge key={status} variant="secondary" className="gap-1">
          {orderStatusConfig[status as keyof typeof orderStatusConfig]?.label || status}
          <button
            onClick={() => removeStatusFilter(status)}
            className="ml-1 hover:text-destructive"
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}

      {paymentMethodFilter.map((method) => (
        <Badge key={method} variant="secondary" className="gap-1">
          {paymentMethodConfig[method as keyof typeof paymentMethodConfig]?.label || method}
          <button
            onClick={() => removePaymentFilter(method)}
            className="ml-1 hover:text-destructive"
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}

      <Button
        variant="ghost"
        size="sm"
        onClick={onClear}
        className="ml-auto"
      >
        Xóa tất cả
      </Button>
    </div>
  )
}
