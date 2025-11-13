/**
 * Orders API Routes
 *
 * Endpoints:
 * - GET  /api/orders - List orders (user's own or all for admin)
 * - POST /api/orders - Create new order
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import Order from '@/lib/models/Order';
import Product from '@/lib/models/Product';
import Cart from '@/lib/models/Cart';
import { authenticate } from '@/lib/middleware/auth';
import { hasRole } from '@/lib/middleware/roleGuard';

// Debug: Check if models are defined
console.log('[DEBUG] Models loaded:', {
  Order: typeof Order,
  Product: typeof Product,
  Cart: typeof Cart
});
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  unauthorizedResponse,
  paginatedResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * GET /api/orders - List orders
 *
 * Authentication: Required
 *
 * Query Parameters:
 * - page: number (default: 1)
 * - limit: number (default: 10)
 * - status: 'pending' | 'confirmed' | 'processing' | 'shipping' | 'delivered' | 'cancelled'
 * - paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded'
 * - scope: 'my' | 'all' (default: 'my' for account page, 'all' for admin page)
 *
 * For Customers: Always returns only their orders
 * For Admin/Staff:
 *   - scope=my: Returns only their personal orders (for account page)
 *   - scope=all: Returns all orders (for admin management page)
 */
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    // Authenticate user
    const user = await authenticate(request);

    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(parseInt(searchParams.get('limit') || '10', 10), 100);
    const status = searchParams.get('status');
    const paymentStatus = searchParams.get('paymentStatus');
    const scope = searchParams.get('scope') || 'my'; // Default to 'my' orders

    // Build query
    const query: any = {};

    // Determine if we should filter by user
    // - Customers always see only their orders
    // - Admin/Staff see all orders only if scope=all, otherwise see their own
    const shouldFilterByUser = !hasRole(user, ['admin', 'staff']) || scope === 'my';

    if (shouldFilterByUser) {
      query.customer = user.id;
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by payment status
    if (paymentStatus) {
      query['payment.status'] = paymentStatus;
    }

    // Count total documents
    const total = await Order.countDocuments(query);

    // Fetch orders with pagination
    const orders = await Order.find(query)
      .populate('customer', 'fullName email phone')
      .sort({ createdAt: -1 }) // Newest first
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-statusHistory -adminNotes'); // Exclude sensitive fields for list view

    // Format response - disable virtuals to avoid errors with unpopulated fields
    const formattedOrders = orders.map(order => {
      const orderObj = order.toObject({ virtuals: false });

      // Manually construct full shipping address
      const addr = orderObj.shippingAddress;
      const fullShippingAddress = addr
        ? `${addr.address}, ${addr.ward}, ${addr.district}, ${addr.city}`
        : '';

      return {
        id: orderObj._id,
        orderNumber: orderObj.orderNumber,
        customer: orderObj.customer,
        items: orderObj.items.map((item: any) => {
          // Ensure image fallback
          const imageUrl = item.image && item.image.trim() !== ''
            ? item.image
            : '/placeholder.svg';

          return {
            name: item.name,
            quantity: item.quantity,
            price: item.price,
            image: imageUrl
          };
        }),
        totalItems: orderObj.items.reduce((sum: number, item: any) => sum + item.quantity, 0),
        pricing: orderObj.pricing,
        status: orderObj.status,
        payment: orderObj.payment,
        shippingAddress: fullShippingAddress,
        createdAt: orderObj.createdAt,
        updatedAt: orderObj.updatedAt,
        isPaid: orderObj.payment.status === 'paid',
        isDelivered: orderObj.status === 'delivered'
      };
    });

    return paginatedResponse(
      formattedOrders,
      page,
      limit,
      total,
      'Orders retrieved successfully'
    );

  } catch (error: any) {
    console.error('[GET /api/orders] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    return errorResponse(
      'Failed to retrieve orders',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'ORDERS_RETRIEVAL_ERROR'
    );
  }
}

/**
 * POST /api/orders - Create new order
 *
 * Authentication: Required
 *
 * Request Body:
 * {
 *   "shippingAddress": {
 *     "fullName": string,
 *     "phone": string,
 *     "address": string,
 *     "ward": string,
 *     "district": string,
 *     "city": string
 *   },
 *   "paymentMethod": "cod" | "bank_transfer" | "momo" | "zalopay" | "vnpay",
 *   "notes": string (optional),
 *   "useCartItems": boolean (default: true),
 *   "items": [{ productId, quantity }] (if useCartItems is false)
 * }
 */
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    // Debug: Ensure models are loaded
    if (!Order || !Product || !Cart) {
      console.error('[POST /api/orders] Models undefined:', {
        Order: typeof Order,
        Product: typeof Product,
        Cart: typeof Cart,
        OrderModel: Order,
        ProductModel: Product,
        CartModel: Cart
      });
      return NextResponse.json({
        success: false,
        message: 'Server error: Models not loaded. Please restart server.',
        code: 'MODELS_NOT_LOADED',
        statusCode: 500
      }, { status: 500 });
    }

    // Additional validation: Check if models have required methods
    if (typeof Product.findById !== 'function') {
      console.error('[POST /api/orders] Product.findById is not a function');
      return NextResponse.json({
        success: false,
        message: 'Server error: Product model invalid. Please restart server.',
        code: 'INVALID_MODEL',
        statusCode: 500
      }, { status: 500 });
    }

    // Authenticate user
    const user = await authenticate(request);

    // Validation schema
    const shippingAddressSchema = z.object({
      fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100),
      phone: z.string().regex(/^\d{10,11}$/, 'Invalid phone number format (10-11 digits)'),
      address: z.string().min(5, 'Address must be at least 5 characters').max(200),
      ward: z.string().min(2).max(100),
      district: z.string().min(2).max(100),
      city: z.string().min(2).max(100)
    });

    const orderItemSchema = z.object({
      productId: z.string().min(1),
      quantity: z.number().int().min(1).max(999)
    });

    const createOrderSchema = z.object({
      shippingAddress: shippingAddressSchema,
      paymentMethod: z.enum(['cod', 'bank_transfer', 'momo', 'zalopay', 'vnpay', 'sepay']),
      notes: z.string().max(500).optional(),
      useCartItems: z.boolean().default(true),
      items: z.array(orderItemSchema).optional()
    });

    const body = await request.json();
    const validationResult = createOrderSchema.safeParse(body);

    if (!validationResult.success) {
      return validationErrorResponse(validationResult.error);
    }

    const { shippingAddress, paymentMethod, notes, useCartItems, items } = validationResult.data;

    // Get order items (from cart or request body)
    let orderItems: Array<{ product: any; quantity: number }> = [];

    if (useCartItems) {
      // Get items from user's cart
      const cart = await Cart.findByUser(user.id);

      if (!cart || cart.items.length === 0) {
        return errorResponse(
          'Cart is empty. Cannot create order.',
          HttpStatus.BAD_REQUEST,
          'CART_EMPTY'
        );
      }

      // Populate product details
      await cart.populate('items.product');

      orderItems = cart.items.map((item: any) => ({
        product: item.product,
        quantity: item.quantity
      }));
    } else {
      // Use items from request body
      if (!items || items.length === 0) {
        return errorResponse(
          'No items provided for order',
          HttpStatus.BAD_REQUEST,
          'NO_ITEMS'
        );
      }

      // Fetch product details
      console.log('[POST /api/orders] Processing items:', JSON.stringify(items, null, 2));

      for (const item of items) {
        // Validate item structure
        if (!item || !item.productId) {
          console.error('[POST /api/orders] Invalid item:', item);
          return errorResponse(
            'Invalid item data: missing productId',
            HttpStatus.BAD_REQUEST,
            'INVALID_ITEM'
          );
        }

        console.log('[POST /api/orders] Fetching product with ID:', item.productId);

        // IMPORTANT: Fetch product with all fields (no select to exclude any fields)
        const product = await Product.findById(item.productId);

        console.log('[POST /api/orders] Product found:', product ? {
          id: product._id,
          name: product.name,
          hasImages: !!product.images,
          images: product.images,
          imagesType: Array.isArray(product.images) ? 'array' : typeof product.images,
          imagesLength: product.images?.length,
          rawProduct: product.toObject ? product.toObject() : product
        } : 'NULL');

        if (!product) {
          return errorResponse(
            `Product ${item.productId} not found`,
            HttpStatus.NOT_FOUND,
            'PRODUCT_NOT_FOUND'
          );
        }

        if (!product.isActive) {
          return errorResponse(
            `Product "${product.name}" is no longer available`,
            HttpStatus.BAD_REQUEST,
            'PRODUCT_INACTIVE'
          );
        }

        orderItems.push({
          product,
          quantity: item.quantity
        });
      }
    }

    // Validate that we have order items
    if (!orderItems || orderItems.length === 0) {
      return errorResponse(
        'No valid items found for order',
        HttpStatus.BAD_REQUEST,
        'NO_VALID_ITEMS'
      );
    }

    // Validate stock and calculate pricing
    let subtotal = 0;
    const processedItems = [];

    for (const { product, quantity } of orderItems) {
      // Validate product exists
      if (!product) {
        return errorResponse(
          'Invalid product data in order items',
          HttpStatus.BAD_REQUEST,
          'INVALID_PRODUCT_DATA'
        );
      }

      // Check stock
      if (product.stock < quantity) {
        return errorResponse(
          `Insufficient stock for "${product.name}". Only ${product.stock} available.`,
          HttpStatus.BAD_REQUEST,
          'INSUFFICIENT_STOCK',
          { productId: product._id, available: product.stock, requested: quantity }
        );
      }

      // Calculate item total
      const itemPrice = product.price;
      const itemTotal = itemPrice * quantity;
      subtotal += itemTotal;

      // Prepare item snapshot (data at order time)
      // Get product image safely
      console.log('[POST /api/orders] Processing product images:', {
        productId: product._id,
        productName: product.name,
        hasImages: !!product.images,
        imagesIsArray: Array.isArray(product.images),
        imagesType: typeof product.images,
        images: product.images
      });

      let productImage = '';
      try {
        if (product.images && Array.isArray(product.images) && product.images.length > 0) {
          // Find primary image or use first image
          console.log('[POST /api/orders] Searching for primary image...');
          const primaryImage = product.images.find((img: any) => img.isPrimary);
          console.log('[POST /api/orders] Primary image found:', primaryImage);
          productImage = primaryImage ? primaryImage.url : product.images[0].url;
          console.log('[POST /api/orders] Final product image:', productImage);
        }
      } catch (findError) {
        console.error('[POST /api/orders] ERROR in images.find():', {
          error: findError,
          errorMessage: findError instanceof Error ? findError.message : 'Unknown',
          errorStack: findError instanceof Error ? findError.stack : 'No stack',
          productImages: product.images,
          productImagesType: typeof product.images
        });
        // Re-throw to see full error
        throw findError;
      }

      // Ensure we have an image (fallback to placeholder if none)
      if (!productImage) {
        productImage = '/placeholder.svg';
        console.log('[POST /api/orders] Using placeholder image');
      }

      processedItems.push({
        product: product._id,
        name: product.name,
        price: itemPrice,
        quantity,
        image: productImage
      });
    }

    // Calculate shipping fee (simple logic - can be enhanced)
    const shippingFee = subtotal >= 500000 ? 0 : 30000; // Free shipping for orders >= 500k VND

    // Calculate discount (can integrate voucher system later)
    const discount = 0;

    // Calculate tax (if applicable)
    const tax = 0;

    // Calculate total
    const total = subtotal + shippingFee - discount + tax;

    // Create order
    const newOrder = await Order.create({
      customer: user.id,
      items: processedItems,
      shippingAddress,
      pricing: {
        subtotal,
        shippingFee,
        discount,
        tax,
        total
      },
      payment: {
        method: paymentMethod,
        status: 'pending'
      },
      status: 'pending',
      notes: notes || ''
    });

    // Reduce product stock
    for (const { product, quantity } of orderItems) {
      product.stock -= quantity;
      await product.save();
    }

    // Clear user's cart if using cart items
    if (useCartItems) {
      const cart = await Cart.findByUser(user.id);
      if (cart) {
        await cart.clear();
      }
    }

    // Populate customer info
    await newOrder.populate('customer', 'fullName email phone');

    // Return created order - use lean to avoid triggering virtual properties
    const orderObj = newOrder.toObject({ virtuals: false });

    return successResponse({
      order: {
        id: orderObj._id,
        orderNumber: orderObj.orderNumber,
        customer: orderObj.customer,
        items: orderObj.items,
        totalItems: orderObj.totalItems,
        shippingAddress: orderObj.shippingAddress,
        pricing: orderObj.pricing,
        payment: orderObj.payment,
        status: orderObj.status,
        notes: orderObj.notes,
        createdAt: orderObj.createdAt
      }
    }, 'Order created successfully', HttpStatus.CREATED);

  } catch (error: any) {
    console.error('[POST /api/orders] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    // Return detailed error in development
    const isDev = process.env.NODE_ENV !== 'production';
    const errorMessage = isDev
      ? `Failed to create order: ${error.message}`
      : 'Failed to create order';

    const errorData = isDev ? {
      name: error.name,
      message: error.message,
      stack: error.stack?.split('\n').slice(0, 5).join('\n')
    } : undefined;

    return NextResponse.json({
      success: false,
      message: errorMessage,
      error: errorData,
      code: 'ORDER_CREATION_ERROR',
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR
    }, { status: HttpStatus.INTERNAL_SERVER_ERROR });
  }
}
