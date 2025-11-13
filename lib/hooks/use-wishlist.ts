"use client"

import { useAuth } from '@/lib/auth-context';
import { useState, useEffect, useCallback } from 'react';

export interface WishlistProduct {
  _id: string;
  name: string;
  slug: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  images: string[];
  stock: number;
  rating: number;
  reviewCount: number;
  isActive: boolean;
}

export interface UseWishlistResult {
  wishlist: WishlistProduct[];
  isLoading: boolean;
  error: string | null;
  total: number;
  addToWishlist: (productId: string) => Promise<boolean>;
  removeFromWishlist: (productId: string) => Promise<boolean>;
  isInWishlist: (productId: string) => boolean;
  refetch: () => Promise<void>;
}

export function useWishlist(): UseWishlistResult {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState<WishlistProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWishlist = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      setWishlist([]);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/users/me/wishlist', {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Vui lòng đăng nhập để xem danh sách yêu thích');
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.success) {
        setWishlist(data.data.wishlist || []);
      } else {
        throw new Error(data.message || 'Không thể tải danh sách yêu thích');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Đã xảy ra lỗi khi tải danh sách yêu thích';
      setError(errorMessage);
      console.error('Error fetching wishlist:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const addToWishlist = async (productId: string): Promise<boolean> => {
    if (!user) {
      setError('Vui lòng đăng nhập để thêm vào danh sách yêu thích');
      return false;
    }

    try {
      const response = await fetch('/api/users/me/wishlist', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId })
      });

      const data = await response.json();

      if (data.success) {
        setWishlist(data.data.wishlist || []);
        return true;
      } else {
        setError(data.message || 'Không thể thêm vào danh sách yêu thích');
        return false;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Đã xảy ra lỗi';
      setError(errorMessage);
      console.error('Error adding to wishlist:', err);
      return false;
    }
  };

  const removeFromWishlist = async (productId: string): Promise<boolean> => {
    if (!user) {
      setError('Vui lòng đăng nhập');
      return false;
    }

    try {
      const response = await fetch(`/api/users/me/wishlist/${productId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const data = await response.json();

      if (data.success) {
        setWishlist(data.data.wishlist || []);
        return true;
      } else {
        setError(data.message || 'Không thể xóa khỏi danh sách yêu thích');
        return false;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Đã xảy ra lỗi';
      setError(errorMessage);
      console.error('Error removing from wishlist:', err);
      return false;
    }
  };

  const isInWishlist = (productId: string): boolean => {
    return wishlist.some(product => product._id === productId);
  };

  return {
    wishlist,
    isLoading,
    error,
    total: wishlist.length,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    refetch: fetchWishlist
  };
}
