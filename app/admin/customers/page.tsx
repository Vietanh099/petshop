"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Search, Eye, Mail, Phone, Loader2, ShieldCheck, ShieldOff,
  UserX, UserCheck, Crown, AlertCircle
} from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface Customer {
  id: string
  fullName: string
  email: string
  phone: string
  role: 'customer' | 'admin' | 'staff'
  isActive: boolean
  isVerified: boolean
  loyaltyPoints: number
  addressCount: number
  wishlistCount: number
  lastLogin: string | null
  createdAt: string
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [totalCustomers, setTotalCustomers] = useState(0)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [actionType, setActionType] = useState<'activate' | 'deactivate' | 'promote' | 'demote' | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    fetchCustomers()
  }, [])

  const fetchCustomers = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        limit: '100',
        page: '1'
      })

      const response = await fetch(`/api/users?${params}`, {
        credentials: 'include'
      })

      if (response.ok) {
        const data = await response.json()
        setCustomers(data.data || [])
        setTotalCustomers(data.pagination?.total || 0)
      } else {
        toast({
          title: "Lỗi",
          description: "Không thể tải danh sách khách hàng",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Failed to fetch customers:', error)
      toast({
        title: "Lỗi",
        description: "Đã xảy ra lỗi khi tải dữ liệu",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAction = async () => {
    if (!selectedCustomer || !actionType) return

    try {
      let updateData = {}

      switch (actionType) {
        case 'activate':
          updateData = { isActive: true }
          break
        case 'deactivate':
          updateData = { isActive: false }
          break
        case 'promote':
          updateData = { role: 'admin' }
          break
        case 'demote':
          updateData = { role: 'customer' }
          break
      }

      const response = await fetch(`/api/users/${selectedCustomer.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(updateData)
      })

      if (response.ok) {
        toast({
          title: "Thành công",
          description: "Đã cập nhật thông tin khách hàng",
        })
        fetchCustomers()
      } else {
        const data = await response.json()
        toast({
          title: "Lỗi",
          description: data.message || "Không thể cập nhật",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Đã xảy ra lỗi khi cập nhật",
        variant: "destructive",
      })
    } finally {
      setSelectedCustomer(null)
      setActionType(null)
    }
  }

  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch =
      customer.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.phone.includes(searchQuery)

    const matchesRole = roleFilter === "all" || customer.role === roleFilter
    const matchesStatus = statusFilter === "all" ||
      (statusFilter === "active" && customer.isActive) ||
      (statusFilter === "inactive" && !customer.isActive)

    return matchesSearch && matchesRole && matchesStatus
  })

  const stats = {
    total: customers.length,
    admins: customers.filter(c => c.role === 'admin').length,
    staff: customers.filter(c => c.role === 'staff').length,
    customers: customers.filter(c => c.role === 'customer').length,
    active: customers.filter(c => c.isActive).length,
    inactive: customers.filter(c => !c.isActive).length,
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Quản lý khách hàng</h1>
          <p className="text-muted-foreground">Quản lý người dùng và phân quyền</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <p className="text-sm text-muted-foreground">Tổng người dùng</p>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <p className="text-sm text-muted-foreground">Quản trị viên</p>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{stats.admins}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <p className="text-sm text-muted-foreground">Đang hoạt động</p>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600">{stats.active}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <p className="text-sm text-muted-foreground">Bị khóa</p>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-red-600">{stats.inactive}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Tìm kiếm theo tên, email hoặc số điện thoại..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Vai trò" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả vai trò</SelectItem>
                <SelectItem value="customer">Khách hàng</SelectItem>
                <SelectItem value="staff">Nhân viên</SelectItem>
                <SelectItem value="admin">Quản trị viên</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="active">Đang hoạt động</SelectItem>
                <SelectItem value="inactive">Đã khóa</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Người dùng</TableHead>
                <TableHead>Liên hệ</TableHead>
                <TableHead>Vai trò</TableHead>
                <TableHead>Điểm tích lũy</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{customer.fullName}</p>
                        <p className="text-sm text-muted-foreground">{customer.email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <a
                          href={`mailto:${customer.email}`}
                          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                        >
                          <Mail className="h-3 w-3" />
                          Email
                        </a>
                        <a
                          href={`tel:${customer.phone}`}
                          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                        >
                          <Phone className="h-3 w-3" />
                          {customer.phone}
                        </a>
                      </div>
                    </TableCell>
                    <TableCell>
                      {customer.role === "admin" && (
                        <Badge variant="shipping">
                          <Crown className="h-3 w-3 mr-1" />
                          Quản trị viên
                        </Badge>
                      )}
                      {customer.role === "staff" && (
                        <Badge variant="info">
                          <ShieldCheck className="h-3 w-3 mr-1" />
                          Nhân viên
                        </Badge>
                      )}
                      {customer.role === "customer" && (
                        <Badge variant="outline">Khách hàng</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <span className="font-medium">{customer.loyaltyPoints}</span>
                        <span className="text-xs text-muted-foreground">điểm</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {customer.isActive ? (
                        <Badge variant="success">Hoạt động</Badge>
                      ) : (
                        <Badge variant="error">Đã khóa</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="icon-sm" asChild>
                          <Link href={`/admin/customers/${customer.id}`}>
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>

                        {customer.isActive ? (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => {
                              setSelectedCustomer(customer)
                              setActionType('deactivate')
                            }}
                            title="Khóa tài khoản"
                          >
                            <UserX className="h-4 w-4 text-red-500" />
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => {
                              setSelectedCustomer(customer)
                              setActionType('activate')
                            }}
                            title="Mở khóa tài khoản"
                          >
                            <UserCheck className="h-4 w-4 text-green-500" />
                          </Button>
                        )}

                        {customer.role === 'customer' && (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => {
                              setSelectedCustomer(customer)
                              setActionType('promote')
                            }}
                            title="Nâng cấp lên Admin"
                          >
                            <ShieldCheck className="h-4 w-4 text-purple-500" />
                          </Button>
                        )}

                        {customer.role === 'admin' && (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => {
                              setSelectedCustomer(customer)
                              setActionType('demote')
                            }}
                            title="Hạ xuống khách hàng"
                          >
                            <ShieldOff className="h-4 w-4 text-orange-500" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <AlertCircle className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-muted-foreground">Không tìm thấy người dùng nào</p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <AlertDialog open={!!selectedCustomer && !!actionType} onOpenChange={() => {
        setSelectedCustomer(null)
        setActionType(null)
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {actionType === 'activate' && 'Mở khóa tài khoản'}
              {actionType === 'deactivate' && 'Khóa tài khoản'}
              {actionType === 'promote' && 'Nâng cấp lên Admin'}
              {actionType === 'demote' && 'Hạ quyền xuống Khách hàng'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {actionType === 'activate' && `Bạn có chắc muốn mở khóa tài khoản "${selectedCustomer?.fullName}"?`}
              {actionType === 'deactivate' && `Bạn có chắc muốn khóa tài khoản "${selectedCustomer?.fullName}"? Người dùng sẽ không thể đăng nhập.`}
              {actionType === 'promote' && `Bạn có chắc muốn nâng cấp "${selectedCustomer?.fullName}" lên Admin? Họ sẽ có toàn quyền quản trị.`}
              {actionType === 'demote' && `Bạn có chắc muốn hạ quyền "${selectedCustomer?.fullName}" xuống Khách hàng? Họ sẽ mất quyền quản trị.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={handleAction}>
              Xác nhận
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
