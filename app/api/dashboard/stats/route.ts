/**
 * Dashboard Statistics API
 *
 * GET /api/dashboard/stats
 *
 * Returns statistics for admin dashboard
 * Requires admin/staff authentication
 */

import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Order from '@/lib/models/Order';
import Product from '@/lib/models/Product';
import User from '@/lib/models/User';
import { authenticate } from '@/lib/middleware/auth';
import { requireStaff } from '@/lib/middleware/roleGuard';
import { successResponse, errorResponse } from '@/lib/utils/apiResponse';

export async function GET(request: NextRequest) {
  try {
    // Authenticate and authorize
    const user = await authenticate(request);
    requireStaff(user);

    await dbConnect();

    // Get current month date range
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    // Parallel queries for better performance
    const [
      // Current month revenue
      currentMonthRevenue,
      // Last month revenue for comparison
      lastMonthRevenue,
      // Total orders this month
      currentMonthOrders,
      lastMonthOrders,
      // Total products
      totalProducts,
      // Total active customers
      totalCustomers,
    ] = await Promise.all([
      // Current month revenue
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: startOfMonth },
            status: { $nin: ['cancelled', 'refunded'] },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$pricing.total' },
          },
        },
      ]),
      // Last month revenue
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
            status: { $nin: ['cancelled', 'refunded'] },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$pricing.total' },
          },
        },
      ]),
      // Current month orders
      Order.countDocuments({
        createdAt: { $gte: startOfMonth },
      }),
      // Last month orders
      Order.countDocuments({
        createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
      }),
      // Total products
      Product.countDocuments({ isActive: true }),
      // Total customers
      User.countDocuments({ role: 'customer', isActive: true }),
    ]);

    const currentRevenue = currentMonthRevenue[0]?.total || 0;
    const lastRevenue = lastMonthRevenue[0]?.total || 0;
    const revenueChange = lastRevenue > 0
      ? ((currentRevenue - lastRevenue) / lastRevenue * 100).toFixed(1)
      : '0.0';

    const ordersChange = lastMonthOrders > 0
      ? ((currentMonthOrders - lastMonthOrders) / lastMonthOrders * 100).toFixed(1)
      : '0.0';

    return successResponse(
      {
        revenue: {
          current: currentRevenue,
          change: `${revenueChange}%`,
          trend: parseFloat(revenueChange) >= 0 ? 'up' : 'down',
        },
        orders: {
          current: currentMonthOrders,
          change: `${ordersChange}%`,
          trend: parseFloat(ordersChange) >= 0 ? 'up' : 'down',
        },
        products: {
          total: totalProducts,
        },
        customers: {
          total: totalCustomers,
        },
      },
      'Dashboard statistics retrieved successfully'
    );

  } catch (error: any) {
    console.error('Get dashboard stats error:', error);

    if (error.name === 'AuthenticationError' || error.name === 'AuthorizationError') {
      return errorResponse(
        error.message,
        error.statusCode || 401,
        error.name.toUpperCase()
      );
    }

    return errorResponse(
      'Failed to retrieve dashboard statistics',
      500,
      'STATS_ERROR'
    );
  }
}

// Method not allowed
export async function POST() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}

export async function PUT() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}

export async function DELETE() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}

export async function PATCH() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}
