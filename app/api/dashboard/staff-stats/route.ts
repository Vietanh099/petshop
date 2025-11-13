/**
 * Staff Dashboard Statistics API
 *
 * GET /api/dashboard/staff-stats
 *
 * Returns statistics for staff dashboard
 * Requires staff authentication
 */

import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Order from '@/lib/models/Order';
import Product from '@/lib/models/Product';
import User from '@/lib/models/User';
import { authenticate } from '@/lib/middleware/auth';
import { requireStaff } from '@/lib/middleware/roleGuard';
import { successResponse, errorResponse } from '@/lib/utils/apiResponse';
import { getLowStockThreshold } from '@/lib/utils/settings';

export async function GET(request: NextRequest) {
  try {
    // Authenticate and authorize
    const user = await authenticate(request);
    requireStaff(user);

    await dbConnect();

    // Get low stock threshold from settings
    const threshold = await getLowStockThreshold();

    // Parallel queries for better performance
    const [
      // Total orders
      totalOrders,
      // Pending orders
      pendingOrders,
      // Processing orders
      processingOrders,
      // Total products
      totalProducts,
      // Low stock products
      lowStockProducts,
      // Total customers
      totalCustomers,
    ] = await Promise.all([
      // Total orders
      Order.countDocuments(),
      // Pending orders (need confirmation)
      Order.countDocuments({ status: 'pending' }),
      // Processing orders (confirmed and processing)
      Order.countDocuments({ status: { $in: ['confirmed', 'processing'] } }),
      // Total active products
      Product.countDocuments({ isActive: true }),
      // Low stock products (use threshold from settings)
      Product.countDocuments({ isActive: true, stock: { $lte: threshold } }),
      // Total active customers
      User.countDocuments({ role: 'customer', isActive: true }),
    ]);

    return successResponse(
      {
        orders: {
          total: totalOrders,
          pending: pendingOrders,
          processing: processingOrders,
        },
        products: {
          total: totalProducts,
          lowStock: lowStockProducts,
        },
        customers: {
          total: totalCustomers,
        },
      },
      'Staff dashboard statistics retrieved successfully'
    );

  } catch (error: any) {
    console.error('Get staff dashboard stats error:', error);

    if (error.name === 'AuthenticationError' || error.name === 'AuthorizationError') {
      return errorResponse(
        error.message,
        error.statusCode || 401,
        error.name.toUpperCase()
      );
    }

    return errorResponse(
      'Failed to retrieve staff dashboard statistics',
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
