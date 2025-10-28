/**
 * Remove from Wishlist API
 *
 * Endpoint:
 * - DELETE /api/users/me/wishlist/:productId - Remove product from wishlist
 */

import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import { authenticate } from '@/lib/middleware/auth';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  notFoundResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * DELETE /api/users/me/wishlist/:productId - Remove product from wishlist
 *
 * Authentication: Required
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    await dbConnect();

    const currentUser = await authenticate(request);
    const { productId } = await params;

    const user = await User.findById(currentUser.id);

    if (!user) {
      return errorResponse(
        'User not found',
        HttpStatus.NOT_FOUND,
        'USER_NOT_FOUND'
      );
    }

    // Check if product is in wishlist
    if (!user.wishlist || !user.wishlist.includes(productId as any)) {
      return notFoundResponse('Product in wishlist');
    }

    // Remove from wishlist
    user.wishlist = user.wishlist.filter(
      (id: any) => id.toString() !== productId
    );

    await user.save();

    // Populate remaining wishlist
    await user.populate({
      path: 'wishlist',
      select: 'name slug price originalPrice discount images stock rating reviewCount',
      match: { isActive: true }
    });

    return successResponse({
      wishlist: user.wishlist,
      total: user.wishlist.length,
      removedProductId: productId
    }, 'Product removed from wishlist successfully');

  } catch (error: any) {
    console.error('[DELETE /api/users/me/wishlist/:productId] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    return errorResponse(
      'Failed to remove product from wishlist',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'WISHLIST_REMOVE_ERROR'
    );
  }
}
