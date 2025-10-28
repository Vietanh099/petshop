/**
 * Cart Merge API
 *
 * Endpoint:
 * - POST /api/cart/merge - Merge guest cart into user cart after login
 */

import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Cart from '@/lib/models/Cart';
import { authenticate } from '@/lib/middleware/auth';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * POST /api/cart/merge - Merge guest cart into user cart
 *
 * Authentication: Required (user must be logged in)
 *
 * This endpoint is called after successful login to merge
 * the guest's cart (identified by session cookie) into the
 * authenticated user's cart.
 *
 * Request Body: none (uses cartSessionId from cookie)
 */
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    // Authenticate user
    const user = await authenticate(request);

    // Get guest session ID from cookie
    const guestSessionId = request.cookies.get('cartSessionId')?.value;

    if (!guestSessionId) {
      // No guest cart to merge
      return successResponse({
        message: 'No guest cart found to merge',
        merged: false
      }, 'No merge needed');
    }

    // Merge guest cart into user cart
    const mergedCart = await Cart.mergeGuestCart(user.id, guestSessionId);

    // Populate product details
    await mergedCart.populate({
      path: 'items.product',
      select: 'name slug price originalPrice discount images stock isActive'
    });

    // Prepare response
    const response = successResponse({
      message: 'Guest cart merged successfully',
      merged: true,
      cart: {
        id: mergedCart._id,
        items: mergedCart.items.map((item: any) => ({
          productId: item.product._id,
          name: item.product.name,
          slug: item.product.slug,
          price: item.product.price,
          image: item.product.images?.[0]?.url || null,
          quantity: item.quantity,
          stock: item.product.stock
        })),
        totalItems: mergedCart.totalItems
      }
    }, 'Cart merged successfully');

    // Clear guest session cookie
    response.cookies.set('cartSessionId', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0 // Delete cookie
    });

    return response;

  } catch (error: any) {
    console.error('[POST /api/cart/merge] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    return errorResponse(
      'Failed to merge cart',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'CART_MERGE_ERROR'
    );
  }
}
