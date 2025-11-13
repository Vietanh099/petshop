/**
 * Order Status Distribution API
 *
 * GET /api/dashboard/order-status-distribution
 *
 * Returns order status distribution for pie chart
 * Requires staff authentication
 */

import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Order from '@/lib/models/Order';
import { authenticate } from '@/lib/middleware/auth';
import { requireStaff } from '@/lib/middleware/roleGuard';
import { successResponse, errorResponse } from '@/lib/utils/apiResponse';

const STATUS_LABELS = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  processing: 'Đang xử lý',
  shipping: 'Đang giao',
  delivered: 'Đã giao',
  cancelled: 'Đã hủy',
  refunded: 'Đã hoàn tiền',
};

const STATUS_COLORS = {
  pending: '#FFA500',      // Orange
  confirmed: '#4CAF50',    // Green
  processing: '#2196F3',   // Blue
  shipping: '#9C27B0',     // Purple
  delivered: '#4CAF50',    // Green
  cancelled: '#F44336',    // Red
  refunded: '#9E9E9E',     // Grey
};

export async function GET(request: NextRequest) {
  try {
    // Authenticate and authorize
    const user = await authenticate(request);
    requireStaff(user);

    await dbConnect();

    // Get status counts using aggregation
    const statusCounts = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    // Calculate total for percentage
    const total = statusCounts.reduce((sum, item) => sum + item.count, 0);

    // Format data for chart
    const data = statusCounts.map((item) => {
      const status = item._id as string;
      const count = item.count;
      const percentage = total > 0 ? ((count / total) * 100).toFixed(1) : '0';

      return {
        name: STATUS_LABELS[status as keyof typeof STATUS_LABELS] || status,
        value: count,
        percentage: parseFloat(percentage),
        status: status,
        color: STATUS_COLORS[status as keyof typeof STATUS_COLORS] || '#9E9E9E',
      };
    });

    // Add summary
    const summary = {
      total,
      activeOrders: statusCounts
        .filter((item) => ['pending', 'confirmed', 'processing', 'shipping'].includes(item._id))
        .reduce((sum, item) => sum + item.count, 0),
      completedOrders: statusCounts
        .filter((item) => item._id === 'delivered')
        .reduce((sum, item) => sum + item.count, 0),
      cancelledOrders: statusCounts
        .filter((item) => ['cancelled', 'refunded'].includes(item._id))
        .reduce((sum, item) => sum + item.count, 0),
    };

    return successResponse(
      {
        data,
        summary,
      },
      'Order status distribution retrieved successfully'
    );
  } catch (error: any) {
    console.error('Get order status distribution error:', error);

    if (error.name === 'AuthenticationError' || error.name === 'AuthorizationError') {
      return errorResponse(
        error.message,
        error.statusCode || 401,
        error.name.toUpperCase()
      );
    }

    return errorResponse(
      'Failed to retrieve order status distribution',
      500,
      'STATUS_DISTRIBUTION_ERROR'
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
