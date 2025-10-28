/**
 * Wishlist Management API
 *
 * Endpoints:
 * - GET    /api/users/me/wishlist - Get wishlist
 * - POST   /api/users/me/wishlist - Add product to wishlist
 * - DELETE /api/users/me/wishlist/:productId - Remove product from wishlist
 */

import { NextRequest } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import Product from '@/lib/models/Product';
import { authenticate } from '@/lib/middleware/auth';
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  unauthorizedResponse,
  notFoundResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * GET /api/users/me/wishlist - Get wishlist
 *
 * Authentication: Required
 */
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const currentUser = await authenticate(request);

    const user = await User.findById(currentUser.id)
      .select('wishlist')
      .populate({
        path: 'wishlist',
        select: 'name slug price originalPrice discount images stock rating reviewCount isActive',
        match: { isActive: true } // Only return active products
      });

    if (!user) {
      return errorResponse(
        'User not found',
        HttpStatus.NOT_FOUND,
        'USER_NOT_FOUND'
      );
    }

    return successResponse({
      wishlist: user.wishlist || [],
      total: user.wishlist?.length || 0
    }, 'Wishlist retrieved successfully');

  } catch (error: any) {
    console.error('[GET /api/users/me/wishlist] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    return errorResponse(
      'Failed to retrieve wishlist',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'WISHLIST_RETRIEVAL_ERROR'
    );
  }
}

/**
 * POST /api/users/me/wishlist - Add product to wishlist
 *
 * Authentication: Required
 *
 * Request Body:
 * {
 *   "productId": string
 * }
 */
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const currentUser = await authenticate(request);

    // Validation schema
    const addToWishlistSchema = z.object({
      productId: z.string().min(1, 'Product ID is required')
    });

    const body = await request.json();
    const validationResult = addToWishlistSchema.safeParse(body);

    if (!validationResult.success) {
      return validationErrorResponse(validationResult.error);
    }

    const { productId } = validationResult.data;

    // Check if product exists
    const product = await Product.findById(productId);

    if (!product) {
      return notFoundResponse('Product');
    }

    if (!product.isActive) {
      return errorResponse(
        'This product is no longer available',
        HttpStatus.BAD_REQUEST,
        'PRODUCT_INACTIVE'
      );
    }

    // Find user
    const user = await User.findById(currentUser.id);

    if (!user) {
      return errorResponse(
        'User not found',
        HttpStatus.NOT_FOUND,
        'USER_NOT_FOUND'
      );
    }

    // Check if already in wishlist
    if (user.wishlist && user.wishlist.includes(productId as any)) {
      return errorResponse(
        'Product is already in your wishlist',
        HttpStatus.CONFLICT,
        'ALREADY_IN_WISHLIST'
      );
    }

    // Add to wishlist
    if (!user.wishlist) {
      user.wishlist = [];
    }

    user.wishlist.push(productId as any);

    await user.save();

    // Populate wishlist for response
    await user.populate({
      path: 'wishlist',
      select: 'name slug price originalPrice discount images stock rating reviewCount'
    });

    return successResponse({
      wishlist: user.wishlist,
      total: user.wishlist.length,
      addedProduct: {
        id: product._id,
        name: product.name,
        slug: product.slug
      }
    }, 'Product added to wishlist successfully', HttpStatus.CREATED);

  } catch (error: any) {
    console.error('[POST /api/users/me/wishlist] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    return errorResponse(
      'Failed to add product to wishlist',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'WISHLIST_ADD_ERROR'
    );
  }
}
