"use client"

import { useAuth } from '@/lib/auth-context';
import { useState, useEffect } from 'react';

export interface OrderItem {
  product?: string;
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

export interface OrderPricing {
  subtotal: number;
  shippingFee: number;
  discount: number;
  tax: number;
  total: number;
}

export interface OrderPayment {
  method: 'cod' | 'bank_transfer' | 'momo' | 'zalopay' | 'vnpay';
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  transactionId?: string;
  paidAt?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: 'pending' | 'confirmed' | 'processing' | 'shipping' | 'delivered' | 'cancelled';
  items: OrderItem[];
  pricing: OrderPricing;
  payment: OrderPayment;
  shippingAddress: string;
  createdAt: string;
  updatedAt: string;
  totalItems: number;
  isPaid: boolean;
  isDelivered: boolean;
}

export interface OrderPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface UseOrdersResult {
  orders: Order[];
  isLoading: boolean;
  error: string | null;
  pagination: OrderPagination;
  refetch: () => Promise<void>;
}

export interface UseOrdersOptions {
  page?: number;
  limit?: number;
  status?: string;
  scope?: 'my' | 'all'; // 'my' for personal orders, 'all' for admin view
}

export function useOrders(options: UseOrdersOptions = {}): UseOrdersResult {
  const { page = 1, limit = 10, status, scope = 'my' } = options;
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<OrderPagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false
  });

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      setOrders([]);
      return;
    }

    fetchOrders();
  }, [user, page, status, scope]);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Xây dựng query string
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        scope: scope, // Add scope parameter
      });

      if (status) {
        queryParams.append('status', status);
      }

      const response = await fetch(
        `/api/orders?${queryParams.toString()}`,
        {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Vui lòng đăng nhập để xem đơn hàng');
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.success) {
        setOrders(data.data || []);
        if (data.metadata?.pagination) {
          setPagination(data.metadata.pagination);
        }
      } else {
        throw new Error(data.message || 'Không thể tải danh sách đơn hàng');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Đã xảy ra lỗi khi tải đơn hàng';
      setError(errorMessage);
      console.error('Error fetching orders:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    orders,
    isLoading,
    error,
    pagination,
    refetch: fetchOrders
  };
}
