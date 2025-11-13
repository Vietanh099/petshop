/**
 * Top Products API
 *
 * GET /api/dashboard/top-products?limit=10&period=30
 *
 * Returns top selling products
 * Requires staff authentication
 */

import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Order from '@/lib/models/Order';
import Product from '@/lib/models/Product';
import { authenticate } from '@/lib/middleware/auth';
import { requireStaff } from '@/lib/middleware/roleGuard';
import { successResponse, errorResponse } from '@/lib/utils/apiResponse';
import { getLowStockThreshold } from '@/lib/utils/settings';
import { subDays, startOfDay } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    // Authenticate and authorize
    const user = await authenticate(request);
    requireStaff(user);

    await dbConnect();

    // Get query parameters
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const period = parseInt(searchParams.get('period') || '30', 10); // days

    const startDate = startOfDay(subDays(new Date(), period - 1));

    // Get low stock threshold from settings
    const lowStockThreshold = await getLowStockThreshold();

    // Aggregate orders to find top products
    const topProducts = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          status: { $nin: ['cancelled', 'refunded'] }, // Exclude cancelled orders
        },
      },
      {
        $unwind: '$items',
      },
      {
        $group: {
          _id: '$items.product',
          totalQuantity: { $sum: '$items.quantity' },
          totalRevenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } },
          orderCount: { $sum: 1 },
        },
      },
      {
        $sort: { totalQuantity: -1 },
      },
      {
        $limit: limit,
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'productInfo',
        },
      },
      {
        $unwind: {
          path: '$productInfo',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: 'categories',
          localField: 'productInfo.category',
          foreignField: '_id',
          as: 'categoryInfo',
        },
      },
      {
        $unwind: {
          path: '$categoryInfo',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          productId: '$_id',
          name: '$productInfo.name',
          category: '$categoryInfo.name',
          image: '$productInfo.images.0',
          stock: '$productInfo.stock',
          totalQuantity: 1,
          totalRevenue: 1,
          orderCount: 1,
          isLowStock: { $lte: ['$productInfo.stock', lowStockThreshold] },
        },
      },
    ]);

    // Calculate summary
    const totalQuantity = topProducts.reduce((sum, p) => sum + p.totalQuantity, 0);
    const totalRevenue = topProducts.reduce((sum, p) => sum + p.totalRevenue, 0);
    const lowStockCount = topProducts.filter((p) => p.isLowStock).length;

    return successResponse(
      {
        period,
        data: topProducts,
        summary: {
          totalProducts: topProducts.length,
          totalQuantitySold: totalQuantity,
          totalRevenue, // Note: Staff can see revenue in aggregate, not detailed
          lowStockCount,
          averageQuantityPerProduct: topProducts.length > 0
            ? parseFloat((totalQuantity / topProducts.length).toFixed(1))
            : 0,
        },
      },
      'Top products retrieved successfully'
    );
  } catch (error: any) {
    console.error('Get top products error:', error);

    if (error.name === 'AuthenticationError' || error.name === 'AuthorizationError') {
      return errorResponse(
        error.message,
        error.statusCode || 401,
        error.name.toUpperCase()
      );
    }

    return errorResponse(
      'Failed to retrieve top products',
      500,
      'TOP_PRODUCTS_ERROR'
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
