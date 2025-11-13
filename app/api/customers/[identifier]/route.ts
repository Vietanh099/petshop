/**
 * Customer Detail API with Order Statistics
 *
 * Endpoint:
 * - GET /api/customers/:identifier - Get customer details with order statistics
 *
 * :identifier can be either:
 * - User ID (MongoDB ObjectId)
 * - Email address
 */

import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import Order from '@/lib/models/Order';
import { authenticate } from '@/lib/middleware/auth';
import { requireAdmin } from '@/lib/middleware/roleGuard';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';
import mongoose from 'mongoose';

/**
 * GET /api/customers/:identifier
 *
 * Authentication: Required
 * Authorization: Admin/Staff only
 *
 * Returns customer details with:
 * - Basic information (email, name, phone, addresses)
 * - Order statistics (total orders, total spent, average order value)
 * - Recent orders list
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ identifier: string }> }
) {
  try {
    await dbConnect();

    const currentUser = await authenticate(request);
    requireAdmin(currentUser);

    const { identifier } = await params;

    // Find user by ID or email
    let user;
    if (mongoose.Types.ObjectId.isValid(identifier)) {
      user = await User.findById(identifier).select('-password');
    } else {
      user = await User.findOne({ email: identifier.toLowerCase() }).select('-password');
    }

    if (!user) {
      return notFoundResponse('Customer');
    }

    // Get all orders for this customer
    const orders = await Order.find({ customer: user._id })
      .select('orderNumber createdAt pricing payment status items')
      .sort({ createdAt: -1 })
      .lean();

    // Calculate statistics
    const totalOrders = orders.length;
    const totalSpent = orders.reduce((sum, order) => sum + (order.pricing?.total || 0), 0);
    const averageOrderValue = totalOrders > 0 ? totalSpent / totalOrders : 0;

    // Format orders for response
    const formattedOrders = orders.map(order => ({
      id: order._id.toString(),
      orderNumber: order.orderNumber,
      date: order.createdAt,
      total: order.pricing?.total || 0,
      status: order.status,
      paymentStatus: order.payment?.status || 'pending',
      itemCount: order.items?.length || 0
    }));

    // Format user data
    const userObj = user.toObject();

    return successResponse({
      customer: {
        id: userObj._id,
        email: userObj.email,
        fullName: userObj.fullName,
        phone: userObj.phone,
        role: userObj.role,
        avatar: userObj.avatar,
        isVerified: userObj.isVerified,
        isActive: userObj.isActive,
        addresses: userObj.addresses || [],
        defaultShippingAddress: userObj.addresses?.find(
          (addr: any) => addr.type === 'shipping' && addr.isDefault
        ) || null,
        defaultBillingAddress: userObj.addresses?.find(
          (addr: any) => addr.type === 'billing' && addr.isDefault
        ) || null,
        loyaltyPoints: userObj.loyaltyPoints || 0,
        lastLogin: userObj.lastLogin,
        createdAt: userObj.createdAt,
        updatedAt: userObj.updatedAt
      },
      statistics: {
        totalOrders,
        totalSpent,
        averageOrderValue: Math.round(averageOrderValue)
      },
      orders: formattedOrders
    }, 'Customer details retrieved successfully');

  } catch (error: any) {
    console.error('[GET /api/customers/:identifier] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    if (error.name === 'AuthorizationError') {
      return forbiddenResponse();
    }

    return errorResponse(
      'Failed to retrieve customer details',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'CUSTOMER_RETRIEVAL_ERROR'
    );
  }
}
