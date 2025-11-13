/**
 * Low Stock Products API
 *
 * GET /api/dashboard/low-stock
 *
 * Returns products with low stock for admin dashboard
 * Requires admin/staff authentication
 */

import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Product from '@/lib/models/Product';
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

    const { searchParams } = new URL(request.url);
    // Get threshold from settings if not provided in query params
    const defaultThreshold = await getLowStockThreshold();
    const threshold = parseInt(searchParams.get('threshold') || String(defaultThreshold));
    const limit = parseInt(searchParams.get('limit') || '10');

    // Get products with low stock
    const products = await Product.find({
      isActive: true,
      stock: { $lte: threshold },
    })
      .populate('category', 'name')
      .sort({ stock: 1 }) // Sort by lowest stock first
      .limit(limit)
      .select('name stock category')
      .lean();

    // Format response
    const formattedProducts = products.map((product: any) => ({
      id: product._id,
      name: product.name,
      stock: product.stock,
      category: product.category?.name || 'N/A',
    }));

    return successResponse(
      { products: formattedProducts },
      'Low stock products retrieved successfully'
    );

  } catch (error: any) {
    console.error('Get low stock products error:', error);

    if (error.name === 'AuthenticationError' || error.name === 'AuthorizationError') {
      return errorResponse(
        error.message,
        error.statusCode || 401,
        error.name.toUpperCase()
      );
    }

    return errorResponse(
      'Failed to retrieve low stock products',
      500,
      'LOW_STOCK_ERROR'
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
