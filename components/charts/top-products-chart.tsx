"use client"

import { useEffect, useState } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts"
import { ChartWrapper } from "./chart-wrapper"
import { Package, AlertTriangle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

interface ProductData {
  productId: string
  name: string
  category: string
  stock: number
  totalQuantity: number
  totalRevenue: number
  orderCount: number
  isLowStock: boolean
}

export function TopProductsChart() {
  const [data, setData] = useState<ProductData[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/dashboard/top-products?limit=10&period=30', {
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('Không thể tải dữ liệu')
      }

      const result = await response.json()
      setData(result.data.data)
      setSummary(result.data.summary)
    } catch (err: any) {
      setError(err.message)
      console.error('Error fetching top products:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-3 space-y-1">
          <p className="font-semibold text-foreground">{data.name}</p>
          <p className="text-sm text-muted-foreground">
            Đã bán: <span className="font-medium text-foreground">{data.totalQuantity}</span> sản phẩm
          </p>
          <p className="text-sm text-muted-foreground">
            Số đơn: <span className="font-medium text-foreground">{data.orderCount}</span>
          </p>
          <p className="text-sm text-muted-foreground">
            Tồn kho: <span className={`font-medium ${data.isLowStock ? 'text-red-600' : 'text-foreground'}`}>
              {data.stock}
            </span>
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <ChartWrapper
      title="Sản phẩm bán chạy"
      description="Top 10 trong 30 ngày qua"
      loading={loading}
      error={error}
      onRefresh={fetchData}
    >
      <div className="space-y-4">
        {/* Summary Stats */}
        {summary && (
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 bg-blue-50 dark:bg-blue-900/10 rounded-lg">
              <p className="text-xs text-muted-foreground">Tổng đã bán</p>
              <p className="text-xl font-bold text-blue-600">
                {summary.totalQuantitySold}
              </p>
            </div>
            <div className="p-3 bg-green-50 dark:bg-green-900/10 rounded-lg">
              <p className="text-xs text-muted-foreground">TB/Sản phẩm</p>
              <p className="text-xl font-bold text-green-600">
                {summary.averageQuantityPerProduct}
              </p>
            </div>
            <div className="p-3 bg-red-50 dark:bg-red-900/10 rounded-lg">
              <p className="text-xs text-muted-foreground">Sắp hết</p>
              <p className="text-xl font-bold text-red-600">
                {summary.lowStockCount}
              </p>
            </div>
          </div>
        )}

        {/* Chart */}
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={data}
            layout="horizontal"
            margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              type="number"
              className="text-xs"
              tick={{ fill: 'currentColor', fontSize: 12 }}
            />
            <YAxis
              type="category"
              dataKey="name"
              className="text-xs"
              tick={{ fill: 'currentColor', fontSize: 10 }}
              width={120}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="totalQuantity" radius={[0, 4, 4, 0]}>
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.isLowStock ? '#ef4444' : '#3b82f6'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        {/* Product List with Stock Status */}
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Chi tiết sản phẩm</p>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {data.map((product, index) => (
              <div
                key={product.productId}
                className="flex items-center justify-between p-2 rounded-md hover:bg-muted transition-colors"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="text-lg font-bold text-muted-foreground flex-shrink-0">
                    #{index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {product.category} • {product.orderCount} đơn
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge variant="secondary" className="font-mono">
                    {product.totalQuantity}
                  </Badge>
                  {product.isLowStock && (
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Warning */}
        {summary && summary.lowStockCount > 0 && (
          <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg">
            <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1">
              <p className="text-sm font-semibold text-red-900 dark:text-red-100">
                Cảnh báo tồn kho
              </p>
              <p className="text-xs text-red-700 dark:text-red-300">
                {summary.lowStockCount} sản phẩm bán chạy đang sắp hết hàng. Cần nhập thêm sớm!
              </p>
            </div>
            <Link href="/staff/products">
              <Badge variant="destructive" className="cursor-pointer">
                Xem
              </Badge>
            </Link>
          </div>
        )}
      </div>
    </ChartWrapper>
  )
}
