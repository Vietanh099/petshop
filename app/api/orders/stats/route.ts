/**
 * Order Statistics API
 *
 * Endpoint:
 * - GET /api/orders/stats - Get order statistics (Admin only)
 */

import { NextRequest } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import Order from '@/lib/models/Order';
import { authenticate } from '@/lib/middleware/auth';
import { requireAdmin } from '@/lib/middleware/roleGuard';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * GET /api/orders/stats - Get order statistics
 *
 * Authentication: Required
 * Authorization: Admin only
 *
 * Query Parameters:
 * - startDate: ISO date string (default: 30 days ago)
 * - endDate: ISO date string (default: now)
 */
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const user = await authenticate(request);

    // Only admin can view statistics
    requireAdmin(user);

    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const endDate = searchParams.get('endDate')
      ? new Date(searchParams.get('endDate')!)
      : new Date();

    const startDate = searchParams.get('startDate')
      ? new Date(searchParams.get('startDate')!)
      : new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000); // 30 days ago

    // Validate dates
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return errorResponse(
        'Invalid date format',
        HttpStatus.BAD_REQUEST,
        'INVALID_DATE'
      );
    }

    if (startDate > endDate) {
      return errorResponse(
        'Start date must be before end date',
        HttpStatus.BAD_REQUEST,
        'INVALID_DATE_RANGE'
      );
    }

    // Use Order model's static method
    const stats = await Order.getStatistics(startDate, endDate);

    // Additional aggregations
    // 1. Orders by status
    const ordersByStatus = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalRevenue: { $sum: '$pricing.total' }
        }
      }
    ]);

    // 2. Orders by payment method
    const ordersByPaymentMethod = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$payment.method',
          count: { $sum: 1 },
          totalRevenue: { $sum: '$pricing.total' }
        }
      }
    ]);

    // 3. Top customers (by number of orders)
    const topCustomers = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$customer',
          orderCount: { $sum: 1 },
          totalSpent: { $sum: '$pricing.total' }
        }
      },
      { $sort: { orderCount: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'customer'
        }
      },
      { $unwind: '$customer' },
      {
        $project: {
          _id: 1,
          orderCount: 1,
          totalSpent: 1,
          'customer.fullName': 1,
          'customer.email': 1
        }
      }
    ]);

    // 4. Daily revenue trend
    const dailyRevenue = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
          status: { $ne: 'cancelled' }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          revenue: { $sum: '$pricing.total' },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Format response
    return successResponse({
      dateRange: {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString()
      },
      summary: {
        totalOrders: stats.totalOrders,
        totalRevenue: stats.totalRevenue,
        averageOrderValue: stats.averageOrderValue,
        totalItems: stats.totalItems
      },
      ordersByStatus: ordersByStatus.map(item => ({
        status: item._id,
        count: item.count,
        revenue: item.totalRevenue
      })),
      ordersByPaymentMethod: ordersByPaymentMethod.map(item => ({
        method: item._id,
        count: item.count,
        revenue: item.totalRevenue
      })),
      topCustomers: topCustomers.map(item => ({
        customerId: item._id,
        customerName: item.customer.fullName,
        customerEmail: item.customer.email,
        orderCount: item.orderCount,
        totalSpent: item.totalSpent
      })),
      dailyRevenue: dailyRevenue.map(item => ({
        date: item._id,
        revenue: item.revenue,
        orderCount: item.orderCount
      }))
    }, 'Order statistics retrieved successfully');

  } catch (error: any) {
    console.error('[GET /api/orders/stats] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    if (error.name === 'AuthorizationError') {
      return forbiddenResponse();
    }

    return errorResponse(
      'Failed to retrieve order statistics',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'STATS_RETRIEVAL_ERROR'
    );
  }
}
