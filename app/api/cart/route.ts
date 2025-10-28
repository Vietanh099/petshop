/**
 * Cart Management API Routes
 *
 * Endpoints:
 * - GET    /api/cart                    - Get current user's cart
 * - POST   /api/cart/items              - Add item to cart
 * - PATCH  /api/cart/items/:productId   - Update item quantity
 * - DELETE /api/cart/items/:productId   - Remove item from cart
 * - DELETE /api/cart                    - Clear cart
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import Cart from '@/lib/models/Cart';
import Product from '@/lib/models/Product';
import { authenticate, optionalAuthenticate } from '@/lib/middleware/auth';
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  notFoundResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * GET /api/cart - Get user's cart
 *
 * Authentication: Optional (guest or logged-in user)
 *
 * For logged-in users: Returns cart by userId
 * For guest users: Returns cart by sessionId from cookie
 */
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    // Try to authenticate user (optional)
    const user = await optionalAuthenticate(request);

    let cart;

    if (user) {
      // Logged-in user: find by userId
      cart = await Cart.findByUser(user.id);

      if (!cart) {
        // Create empty cart if doesn't exist
        cart = await Cart.getOrCreateUserCart(user.id);
      }
    } else {
      // Guest user: find by sessionId
      const sessionId = request.cookies.get('cartSessionId')?.value;

      if (!sessionId) {
        // No session ID: return empty cart structure
        return successResponse({
          cart: {
            items: [],
            totalItems: 0,
            isEmpty: true
          }
        }, 'Cart retrieved successfully');
      }

      cart = await Cart.findBySession(sessionId);

      if (!cart) {
        // Create guest cart
        cart = await Cart.getOrCreateGuestCart(sessionId);
      }
    }

    // Populate product details for each cart item
    await cart.populate({
      path: 'items.product',
      select: 'name slug price originalPrice discount images stock isActive'
    });

    // Calculate totals
    const cartData = cart.toObject();
    let subtotal = 0;
    const validItems = [];

    for (const item of cartData.items) {
      if (item.product && item.product.isActive) {
        const itemTotal = item.product.price * item.quantity;
        subtotal += itemTotal;

        validItems.push({
          productId: item.product._id,
          name: item.product.name,
          slug: item.product.slug,
          price: item.product.price,
          originalPrice: item.product.originalPrice,
          discount: item.product.discount,
          image: item.product.images?.[0]?.url || null,
          quantity: item.quantity,
          stock: item.product.stock,
          inStock: item.product.stock > 0,
          itemTotal
        });
      }
    }

    return successResponse({
      cart: {
        id: cart._id,
        items: validItems,
        totalItems: cart.totalItems,
        subtotal,
        isEmpty: cart.isEmpty,
        expiresAt: cart.expiresAt
      }
    }, 'Cart retrieved successfully');

  } catch (error: any) {
    console.error('[GET /api/cart] Error:', error);
    return errorResponse(
      'Failed to retrieve cart',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'CART_RETRIEVAL_ERROR'
    );
  }
}

/**
 * POST /api/cart/items - Add item to cart
 *
 * Authentication: Optional
 *
 * Request Body:
 * {
 *   "productId": "string",
 *   "quantity": number (default: 1)
 * }
 */
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    // Validation schema
    const addItemSchema = z.object({
      productId: z.string().min(1, 'Product ID is required'),
      quantity: z.number().int().min(1, 'Quantity must be at least 1').default(1)
    });

    const body = await request.json();
    const validationResult = addItemSchema.safeParse(body);

    if (!validationResult.success) {
      return validationErrorResponse(validationResult.error);
    }

    const { productId, quantity } = validationResult.data;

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

    // Get or create cart
    const user = await optionalAuthenticate(request);
    let cart;
    let sessionId: string | undefined;

    if (user) {
      // Logged-in user
      cart = await Cart.getOrCreateUserCart(user.id);
    } else {
      // Guest user
      sessionId = request.cookies.get('cartSessionId')?.value;

      if (!sessionId) {
        // Generate new session ID
        sessionId = `guest_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
      }

      cart = await Cart.getOrCreateGuestCart(sessionId);
    }

    // Add item to cart (handles duplicates automatically)
    await cart.addItem(productId, quantity);

    // Populate cart items
    await cart.populate({
      path: 'items.product',
      select: 'name slug price originalPrice discount images stock isActive'
    });

    // Prepare response
    const response = successResponse({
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
    }, 'Item added to cart successfully', HttpStatus.CREATED);

    // Set session cookie for guest users
    if (!user && sessionId) {
      response.cookies.set('cartSessionId', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30 // 30 days
      });
    }

    return response;

  } catch (error: any) {
    console.error('[POST /api/cart/items] Error:', error);
    return errorResponse(
      'Failed to add item to cart',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'CART_ADD_ERROR'
    );
  }
}

/**
 * DELETE /api/cart - Clear entire cart
 *
 * Authentication: Optional
 */
export async function DELETE(request: NextRequest) {
  try {
    await dbConnect();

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

    // Clear all items
    await cart.clear();

    return successResponse({
      cart: {
        id: cart._id,
        items: [],
        totalItems: 0,
        isEmpty: true
      }
    }, 'Cart cleared successfully');

  } catch (error: any) {
    console.error('[DELETE /api/cart] Error:', error);
    return errorResponse(
      'Failed to clear cart',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'CART_CLEAR_ERROR'
    );
  }
}
