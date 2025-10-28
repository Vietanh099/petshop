/**
 * Recent Orders API
 *
 * GET /api/dashboard/recent-orders
 *
 * Returns recent orders for admin dashboard
 * Requires admin/staff authentication
 */

import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Order from '@/lib/models/Order';
import { authenticate } from '@/lib/middleware/auth';
import { requireStaff } from '@/lib/middleware/roleGuard';
import { successResponse, errorResponse } from '@/lib/utils/apiResponse';

export async function GET(request: NextRequest) {
  try {
    // Authenticate and authorize
    const user = await authenticate(request);
    requireStaff(user);

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '5');

    // Get recent orders
    const orders = await Order.find()
      .populate('customer', 'fullName email')
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('orderNumber customer pricing status createdAt')
      .lean();

    // Format response
    const formattedOrders = orders.map((order: any) => ({
      id: order._id,
      orderNumber: order.orderNumber,
      customer: order.customer?.fullName || 'N/A',
      customerEmail: order.customer?.email,
      total: order.pricing?.total || 0,
      status: order.status,
      date: order.createdAt,
    }));

    return successResponse(
      { orders: formattedOrders },
      'Recent orders retrieved successfully'
    );

  } catch (error: any) {
    console.error('Get recent orders error:', error);

    if (error.name === 'AuthenticationError' || error.name === 'AuthorizationError') {
      return errorResponse(
        error.message,
        error.statusCode || 401,
        error.name.toUpperCase()
      );
    }

    return errorResponse(
      'Failed to retrieve recent orders',
      500,
      'RECENT_ORDERS_ERROR'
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
