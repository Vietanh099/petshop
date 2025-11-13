/**
 * Hourly Activity API
 *
 * GET /api/dashboard/hourly-activity?days=7
 *
 * Returns order activity by hour of day
 * Requires staff authentication
 */

import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Order from '@/lib/models/Order';
import { authenticate } from '@/lib/middleware/auth';
import { requireStaff } from '@/lib/middleware/roleGuard';
import { successResponse, errorResponse } from '@/lib/utils/apiResponse';
import { subDays, startOfDay } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    // Authenticate and authorize
    const user = await authenticate(request);
    requireStaff(user);

    await dbConnect();

    // Get days parameter (default: 7)
    const searchParams = request.nextUrl.searchParams;
    const days = parseInt(searchParams.get('days') || '7', 10);

    const startDate = startOfDay(subDays(new Date(), days - 1));

    // Get orders in the date range
    const orders = await Order.find({
      createdAt: { $gte: startDate },
    }).select('createdAt').lean();

    // Initialize hourly data (0-23 hours)
    const hourlyData = Array.from({ length: 24 }, (_, hour) => ({
      hour,
      label: `${hour.toString().padStart(2, '0')}:00`,
      orders: 0,
    }));

    // Count orders by hour
    orders.forEach((order) => {
      const hour = new Date(order.createdAt).getHours();
      hourlyData[hour].orders += 1;
    });

    // Calculate average per hour (across the days)
    const avgData = hourlyData.map((data) => ({
      ...data,
      average: days > 0 ? parseFloat((data.orders / days).toFixed(1)) : 0,
    }));

    // Find peak hours
    const sortedByOrders = [...avgData].sort((a, b) => b.average - a.average);
    const peakHours = sortedByOrders.slice(0, 3).map((d) => ({
      hour: d.hour,
      label: d.label,
      average: d.average,
    }));

    // Calculate summary
    const totalOrders = orders.length;
    const avgOrdersPerHour = totalOrders > 0 ? (totalOrders / 24).toFixed(1) : '0';

    return successResponse(
      {
        days,
        data: avgData,
        summary: {
          totalOrders,
          avgOrdersPerHour: parseFloat(avgOrdersPerHour),
          peakHours,
          quietHours: sortedByOrders.slice(-3).reverse().map((d) => ({
            hour: d.hour,
            label: d.label,
            average: d.average,
          })),
        },
      },
      'Hourly activity data retrieved successfully'
    );
  } catch (error: any) {
    console.error('Get hourly activity error:', error);

    if (error.name === 'AuthenticationError' || error.name === 'AuthorizationError') {
      return errorResponse(
        error.message,
        error.statusCode || 401,
        error.name.toUpperCase()
      );
    }

    return errorResponse(
      'Failed to retrieve hourly activity data',
      500,
      'HOURLY_ACTIVITY_ERROR'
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
