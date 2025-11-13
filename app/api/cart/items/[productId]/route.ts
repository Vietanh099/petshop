/**
 * Cart Item Management API
 *
 * Endpoints:
 * - PATCH  /api/cart/items/:productId - Update item quantity
 * - DELETE /api/cart/items/:productId - Remove item from cart
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import Cart from '@/lib/models/Cart';
import Product from '@/lib/models/Product';
import { optionalAuthenticate } from '@/lib/middleware/auth';
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  notFoundResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * PATCH /api/cart/items/:productId - Update item quantity
 *
 * Authentication: Optional
 *
 * Request Body:
 * {
 *   "quantity": number (1-999)
 * }
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    await dbConnect();

    const { productId } = await params;

    // Validation schema
    const updateItemSchema = z.object({
      quantity: z.number().int().min(1).max(999, 'Quantity cannot exceed 999')
    });

    const body = await request.json();
    const validationResult = updateItemSchema.safeParse(body);

    if (!validationResult.success) {
      return validationErrorResponse(validationResult.error);
    }

    const { quantity } = validationResult.data;

    // Check if product exists and is active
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

    // Check stock availability
    if (product.stock < quantity) {
      return errorResponse(
        `Insufficient stock. Only ${product.stock} items available.`,
        HttpStatus.BAD_REQUEST,
        'INSUFFICIENT_STOCK',
        { available: product.stock, requested: quantity }
      );
    }

    // Find cart
    const user = await optionalAuthenticate(request);
    let cart;

    if (user) {
      cart = await Cart.findByUser(user.id);
    } else {
      const sessionId = request.cookies.get('cartSessionId')?.value;
      if (sessionId) {
        cart = await Cart.findBySession(sessionId);
      }
    }

    if (!cart) {
      return notFoundResponse('Cart');
    }

    // Update item quantity
    await cart.updateItem(productId, quantity);

    // Populate cart items
    await cart.populate({
      path: 'items.product',
      select: 'name slug price originalPrice discount images stock isActive'
    });

    return successResponse({
      cart: {
        id: cart._id,
        items: cart.items.map((item: any) => ({
          productId: item.product._id,
          name: item.product.name,
          slug: item.product.slug,
          price: item.product.price,
          image: item.product.images?.[0]?.url || null,
          quantity: item.quantity,
          stock: item.product.stock
        })),
        totalItems: cart.totalItems
      }
    }, 'Item quantity updated successfully');

  } catch (error: any) {
    console.error('[PATCH /api/cart/items/:productId] Error:', error);

    if (error.message.includes('not found')) {
      return notFoundResponse('Product in cart');
    }

    return errorResponse(
      'Failed to update cart item',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'CART_UPDATE_ERROR'
    );
  }
}

/**
 * DELETE /api/cart/items/:productId - Remove item from cart
 *
 * Authentication: Optional
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    await dbConnect();

    const { productId } = await params;

    // Find cart
    const user = await optionalAuthenticate(request);
    let cart;

    if (user) {
      cart = await Cart.findByUser(user.id);
    } else {
      const sessionId = request.cookies.get('cartSessionId')?.value;
      if (sessionId) {
        cart = await Cart.findBySession(sessionId);
      }
    }

    if (!cart) {
      return notFoundResponse('Cart');
    }

    // Remove item
    await cart.removeItem(productId);

    // Populate remaining cart items
    if (cart.items.length > 0) {
      await cart.populate({
        path: 'items.product',
        select: 'name slug price originalPrice discount images stock isActive'
      });
    }

    return successResponse({
      cart: {
        id: cart._id,
        items: cart.items.map((item: any) => ({
          productId: item.product._id,
          name: item.product.name,
          slug: item.product.slug,
          price: item.product.price,
          image: item.product.images?.[0]?.url || null,
          quantity: item.quantity,
          stock: item.product.stock
        })),
        totalItems: cart.totalItems,
        isEmpty: cart.isEmpty
      }
    }, 'Item removed from cart successfully');

  } catch (error: any) {
    console.error('[DELETE /api/cart/items/:productId] Error:', error);

    if (error.message.includes('not found')) {
      return notFoundResponse('Product in cart');
    }

    return errorResponse(
      'Failed to remove cart item',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'CART_REMOVE_ERROR'
    );
  }
}
