"use client"

import { useState } from "react"
import { Calendar as CalendarIcon, RefreshCw } from "lucide-react"
import { format } from "date-fns"
import { vi } from "date-fns/locale"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { dateRangePresets } from "@/lib/dashboard/chartConfig"

interface DateRangePickerProps {
  value: string
  customStartDate?: Date
  customEndDate?: Date
  onChange: (preset: string, startDate?: Date, endDate?: Date) => void
  onRefresh?: () => void
  refreshing?: boolean
}

export function DateRangePicker({
  value,
  customStartDate,
  customEndDate,
  onChange,
  onRefresh,
  refreshing = false,
}: DateRangePickerProps) {
  const [showCustom, setShowCustom] = useState(false)
  const [tempStartDate, setTempStartDate] = useState<Date | undefined>(customStartDate)
  const [tempEndDate, setTempEndDate] = useState<Date | undefined>(customEndDate)

  const handlePresetClick = (presetValue: string) => {
    if (presetValue === 'custom') {
      setShowCustom(true)
    } else {
      onChange(presetValue)
      setShowCustom(false)
    }
  }

  const handleApplyCustom = () => {
    if (tempStartDate && tempEndDate) {
      onChange('custom', tempStartDate, tempEndDate)
      setShowCustom(false)
    }
  }

  const getButtonLabel = () => {
    if (value === 'custom' && customStartDate && customEndDate) {
      return `${format(customStartDate, 'dd/MM/yyyy', { locale: vi })} - ${format(customEndDate, 'dd/MM/yyyy', { locale: vi })}`
    }

    const preset = dateRangePresets.find(p => p.value === value)
    return preset?.label || 'Chọn khoảng thời gian'
  }

  return (
    <div className="flex items-center gap-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "justify-start text-left font-normal",
              !value && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {getButtonLabel()}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          {!showCustom ? (
            <div className="p-2 space-y-1">
              {dateRangePresets.map((preset) => (
                <Button
                  key={preset.value}
                  variant={value === preset.value ? "secondary" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => handlePresetClick(preset.value)}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          ) : (
            <div className="p-4 space-y-4">
              <div>
                <p className="text-sm font-medium mb-2">Từ ngày:</p>
                <Calendar
                  mode="single"
                  selected={tempStartDate}
                  onSelect={setTempStartDate}
                  locale={vi}
                  className="rounded-md border"
                />
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Đến ngày:</p>
                <Calendar
                  mode="single"
                  selected={tempEndDate}
                  onSelect={setTempEndDate}
                  locale={vi}
                  className="rounded-md border"
                  disabled={(date) => tempStartDate ? date < tempStartDate : false}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowCustom(false)}
                >
                  Hủy
                </Button>
                <Button
                  className="flex-1"
                  onClick={handleApplyCustom}
                  disabled={!tempStartDate || !tempEndDate}
                >
                  Áp dụng
                </Button>
              </div>
            </div>
          )}
        </PopoverContent>
      </Popover>

      {onRefresh && (
        <Button
          variant="outline"
          size="icon"
          onClick={onRefresh}
          disabled={refreshing}
        >
          <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
        </Button>
      )}
    </div>
  )
}
