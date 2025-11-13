/**
 * Order Trend API
 *
 * GET /api/dashboard/order-trend?period=7d|30d|90d
 *
 * Returns order trend data for charts
 * Requires staff authentication
 */

import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Order from '@/lib/models/Order';
import { authenticate } from '@/lib/middleware/auth';
import { requireStaff } from '@/lib/middleware/roleGuard';
import { successResponse, errorResponse } from '@/lib/utils/apiResponse';
import { startOfDay, subDays, format, eachDayOfInterval } from 'date-fns';
import { vi } from 'date-fns/locale';

export async function GET(request: NextRequest) {
  try {
    // Authenticate and authorize
    const user = await authenticate(request);
    requireStaff(user);

    await dbConnect();

    // Get period parameter (default: 7d)
    const searchParams = request.nextUrl.searchParams;
    const period = searchParams.get('period') || '7d';

    // Calculate date range
    let days = 7;
    if (period === '30d') days = 30;
    else if (period === '90d') days = 90;

    const endDate = startOfDay(new Date());
    const startDate = startOfDay(subDays(endDate, days - 1));

    // Get all orders in the date range
    const orders = await Order.find({
      createdAt: {
        $gte: startDate,
        $lte: new Date(),
      },
    }).select('createdAt status').lean();

    // Generate all dates in the range
    const dateRange = eachDayOfInterval({ start: startDate, end: endDate });

    // Initialize data structure
    const trendData = dateRange.map((date) => ({
      date: format(date, 'yyyy-MM-dd'),
      displayDate: format(date, 'dd/MM', { locale: vi }),
      total: 0,
      pending: 0,
      processing: 0,
      confirmed: 0,
      shipping: 0,
      delivered: 0,
      cancelled: 0,
    }));

    // Count orders by date and status
    orders.forEach((order) => {
      const orderDate = format(startOfDay(new Date(order.createdAt)), 'yyyy-MM-dd');
      const dataPoint = trendData.find((d) => d.date === orderDate);

      if (dataPoint) {
        dataPoint.total += 1;
        const status = order.status as string;
        if (status in dataPoint) {
          (dataPoint as any)[status] += 1;
        }
      }
    });

    // Calculate summary statistics
    const totalOrders = orders.length;
    const avgOrdersPerDay = days > 0 ? (totalOrders / days).toFixed(1) : '0';

    // Calculate trend (compare first half vs second half)
    const midPoint = Math.floor(trendData.length / 2);
    const firstHalf = trendData.slice(0, midPoint).reduce((sum, d) => sum + d.total, 0);
    const secondHalf = trendData.slice(midPoint).reduce((sum, d) => sum + d.total, 0);
    const trend = firstHalf > 0 ? (((secondHalf - firstHalf) / firstHalf) * 100).toFixed(1) : '0';

    return successResponse(
      {
        period,
        days,
        startDate: format(startDate, 'dd/MM/yyyy', { locale: vi }),
        endDate: format(endDate, 'dd/MM/yyyy', { locale: vi }),
        data: trendData,
        summary: {
          totalOrders,
          avgOrdersPerDay: parseFloat(avgOrdersPerDay),
          trend: parseFloat(trend),
          trendDirection: parseFloat(trend) >= 0 ? 'up' : 'down',
        },
      },
      'Order trend data retrieved successfully'
    );
  } catch (error: any) {
    console.error('Get order trend error:', error);

    if (error.name === 'AuthenticationError' || error.name === 'AuthorizationError') {
      return errorResponse(
        error.message,
        error.statusCode || 401,
        error.name.toUpperCase()
      );
    }

    return errorResponse(
      'Failed to retrieve order trend data',
      500,
      'ORDER_TREND_ERROR'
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
