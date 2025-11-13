/**
 * Staff Performance Metrics API
 *
 * GET /api/dashboard/my-performance?period=week|month
 *
 * Returns performance metrics for the authenticated staff member
 * Staff can only see their own performance
 * Requires staff authentication
 */

import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Order from '@/lib/models/Order';
import { authenticate } from '@/lib/middleware/auth';
import { requireStaff } from '@/lib/middleware/roleGuard';
import { successResponse, errorResponse } from '@/lib/utils/apiResponse';
import { startOfDay, startOfWeek, startOfMonth, subWeeks, subMonths, format, eachWeekOfInterval, eachMonthOfInterval, endOfWeek, endOfMonth } from 'date-fns';
import { vi } from 'date-fns/locale';

export async function GET(request: NextRequest) {
  try {
    // Authenticate and authorize
    const user = await authenticate(request);
    requireStaff(user);

    await dbConnect();

    // Get period parameter (default: month)
    const searchParams = request.nextUrl.searchParams;
    const period = searchParams.get('period') || 'month';

    let startDate: Date;
    let intervals: Date[];
    let formatString: string;

    if (period === 'week') {
      // Last 8 weeks
      startDate = startOfWeek(subWeeks(new Date(), 7), { locale: vi });
      const endDate = endOfWeek(new Date(), { locale: vi });
      intervals = eachWeekOfInterval({ start: startDate, end: endDate }, { locale: vi });
      formatString = "'Tuần' w";
    } else {
      // Last 6 months
      startDate = startOfMonth(subMonths(new Date(), 5));
      const endDate = endOfMonth(new Date());
      intervals = eachMonthOfInterval({ start: startDate, end: endDate });
      formatString = 'MM/yyyy';
    }

    // Get orders handled by this staff member
    // Note: We would need to track which staff member processed each order
    // For now, we'll show all orders (as staff can see all orders in the system)
    // In a real implementation, you'd filter by order.handledBy === user.id
    const orders = await Order.find({
      createdAt: { $gte: startDate },
      // TODO: Add filter for handledBy field when implemented
      // handledBy: user.id,
    }).select('createdAt status').lean();

    // Initialize data structure
    const performanceData = intervals.map((interval) => {
      const label = format(interval, formatString, { locale: vi });

      return {
        period: format(interval, 'yyyy-MM-dd'),
        label,
        processed: 0,
        delivered: 0,
        cancelled: 0,
        total: 0,
      };
    });

    // Count orders by period
    orders.forEach((order) => {
      const orderDate = new Date(order.createdAt);

      const dataPoint = performanceData.find((d) => {
        const periodDate = new Date(d.period);
        if (period === 'week') {
          const weekStart = startOfWeek(periodDate, { locale: vi });
          const weekEnd = endOfWeek(periodDate, { locale: vi });
          return orderDate >= weekStart && orderDate <= weekEnd;
        } else {
          const monthStart = startOfMonth(periodDate);
          const monthEnd = endOfMonth(periodDate);
          return orderDate >= monthStart && orderDate <= monthEnd;
        }
      });

      if (dataPoint) {
        dataPoint.total += 1;
        if (['confirmed', 'processing', 'shipping'].includes(order.status)) {
          dataPoint.processed += 1;
        }
        if (order.status === 'delivered') {
          dataPoint.delivered += 1;
        }
        if (order.status === 'cancelled') {
          dataPoint.cancelled += 1;
        }
      }
    });

    // Calculate summary statistics
    const totalProcessed = orders.length;
    const totalDelivered = orders.filter((o) => o.status === 'delivered').length;
    const successRate = totalProcessed > 0 ? ((totalDelivered / totalProcessed) * 100).toFixed(1) : '0';

    // Monthly target (example: 50 orders)
    const monthlyTarget = 50;
    const currentMonthData = performanceData[performanceData.length - 1];
    const currentMonthProgress = currentMonthData ?
      ((currentMonthData.total / monthlyTarget) * 100).toFixed(1) : '0';

    return successResponse(
      {
        period,
        data: performanceData,
        summary: {
          totalProcessed,
          totalDelivered,
          successRate: parseFloat(successRate),
          monthlyTarget,
          currentMonthTotal: currentMonthData?.total || 0,
          currentMonthProgress: parseFloat(currentMonthProgress),
          onTrack: parseFloat(currentMonthProgress) >= 80, // 80% of target is "on track"
        },
        staffInfo: {
          id: user.id,
          name: user.fullName,
          email: user.email,
        },
      },
      'Performance metrics retrieved successfully'
    );
  } catch (error: any) {
    console.error('Get performance metrics error:', error);

    if (error.name === 'AuthenticationError' || error.name === 'AuthorizationError') {
      return errorResponse(
        error.message,
        error.statusCode || 401,
        error.name.toUpperCase()
      );
    }

    return errorResponse(
      'Failed to retrieve performance metrics',
      500,
      'PERFORMANCE_METRICS_ERROR'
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
