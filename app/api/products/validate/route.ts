import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Product from '@/lib/models/Product';
import mongoose from 'mongoose';

/**
 * POST /api/products/validate
 * Validates a list of product IDs and returns which ones exist/don't exist
 *
 * Request body:
 * {
 *   productIds: string[]
 * }
 *
 * Response:
 * {
 *   success: true,
 *   data: {
 *     valid: [{ id, name, price, isActive, stock }],
 *     invalid: string[],
 *     summary: { total, valid, invalid, inactive }
 *   }
 * }
 */
export async function POST(request: Request) {
  try {
    await dbConnect();

    const body = await request.json();
    const { productIds } = body;

    // Validate input
    if (!productIds || !Array.isArray(productIds)) {
      return NextResponse.json(
        {
          success: false,
          error: 'productIds must be an array',
        },
        { status: 400 }
      );
    }

    if (productIds.length === 0) {
      return NextResponse.json({
        success: true,
        data: {
          valid: [],
          invalid: [],
          summary: { total: 0, valid: 0, invalid: 0, inactive: 0 }
        }
      });
    }

    // Filter valid ObjectIds
    const validObjectIds: string[] = [];
    const invalidObjectIds: string[] = [];

    for (const id of productIds) {
      if (mongoose.Types.ObjectId.isValid(id)) {
        validObjectIds.push(id);
      } else {
        invalidObjectIds.push(id);
      }
    }

    // Find products that exist
    const existingProducts = await Product.find({
      _id: { $in: validObjectIds }
    }).select('_id name price isActive stock');

    // Map to simple objects
    const validProducts = existingProducts.map((product: any) => ({
      id: product._id.toString(),
      name: product.name,
      price: product.price,
      isActive: product.isActive,
      stock: product.stock || 0,
    }));

    // Find which IDs don't exist in database
    const existingIds = new Set(validProducts.map(p => p.id));
    const notFoundIds = validObjectIds.filter(id => !existingIds.has(id));

    // Combine all invalid IDs
    const allInvalidIds = [...invalidObjectIds, ...notFoundIds];

    // Count inactive products
    const inactiveCount = validProducts.filter(p => !p.isActive).length;

    return NextResponse.json({
      success: true,
      data: {
        valid: validProducts,
        invalid: allInvalidIds,
        summary: {
          total: productIds.length,
          valid: validProducts.length,
          invalid: allInvalidIds.length,
          inactive: inactiveCount,
        }
      }
    });

  } catch (error) {
    console.error('[POST /api/products/validate] Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      },
      { status: 500 }
    );
  }
}
