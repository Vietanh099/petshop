/**
 * Reviews Management API
 *
 * Endpoints:
 * - GET  /api/reviews - List reviews (with filters)
 * - POST /api/reviews - Create review (authenticated users only)
 */

import { NextRequest } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import Review from '@/lib/models/Review';
import Order from '@/lib/models/Order';
import Product from '@/lib/models/Product';
import { authenticate, optionalAuthenticate } from '@/lib/middleware/auth';
import { hasRole } from '@/lib/middleware/roleGuard';
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  unauthorizedResponse,
  notFoundResponse,
  paginatedResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * GET /api/reviews - List reviews
 *
 * Authentication: Optional
 *
 * Query Parameters:
 * - page: number (default: 1)
 * - limit: number (default: 10)
 * - productId: string (filter by product)
 * - customerId: string (filter by customer - admin only)
 * - rating: number (filter by rating)
 * - isApproved: boolean (admin only, default: true for public)
 */
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const user = await optionalAuthenticate(request);
    const searchParams = request.nextUrl.searchParams;

    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(parseInt(searchParams.get('limit') || '10', 10), 100);
    const productId = searchParams.get('productId');
    const customerId = searchParams.get('customerId');
    const rating = searchParams.get('rating');
    const isApproved = searchParams.get('isApproved');

    // Build query
    const query: any = {};

    // Non-admin users can only see approved reviews
    if (!user || !hasRole(user, ['admin', 'staff'])) {
      query.isApproved = true;
      query.isActive = true;
    } else {
      // Admin can filter by approval status
      if (isApproved !== null) {
        query.isApproved = isApproved === 'true';
      }
    }

    if (productId) {
      query.product = productId;
    }

    if (customerId) {
      // Only admin can filter by customer
      if (user && hasRole(user, ['admin', 'staff'])) {
        query.customer = customerId;
      }
    }

    if (rating) {
      query.rating = parseInt(rating, 10);
    }

    // Count total
    const total = await Review.countDocuments(query);

    // Fetch reviews
    const reviews = await Review.find(query)
      .populate('customer', 'fullName avatar')
      .populate('product', 'name slug images')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    // Format response
    const formattedReviews = reviews.map(review => {
      const reviewObj = review.toObject();
      return {
        id: reviewObj._id,
        product: reviewObj.product,
        customer: reviewObj.customer,
        rating: reviewObj.rating,
        title: reviewObj.title,
        comment: reviewObj.comment,
        images: reviewObj.images,
        isVerifiedPurchase: reviewObj.isVerifiedPurchase,
        helpfulCount: reviewObj.helpful?.length || 0,
        adminResponse: reviewObj.adminResponse,
        isApproved: reviewObj.isApproved,
        createdAt: reviewObj.createdAt
      };
    });

    return paginatedResponse(
      formattedReviews,
      page,
      limit,
      total,
      'Reviews retrieved successfully'
    );

  } catch (error: any) {
    console.error('[GET /api/reviews] Error:', error);
    return errorResponse(
      'Failed to retrieve reviews',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'REVIEWS_RETRIEVAL_ERROR'
    );
  }
}

/**
 * POST /api/reviews - Create review
 *
 * Authentication: Required
 *
 * Request Body:
 * {
 *   "productId": string,
 *   "orderId": string,
 *   "rating": number (1-5),
 *   "title": string (optional),
 *   "comment": string,
 *   "images": string[] (optional)
 * }
 */
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const user = await authenticate(request);

    // Validation schema
    const createReviewSchema = z.object({
      productId: z.string().min(1, 'Product ID is required'),
      orderId: z.string().min(1, 'Order ID is required'),
      rating: z.number().int().min(1).max(5),
      title: z.string().max(100).optional(),
      comment: z.string().min(10, 'Comment must be at least 10 characters').max(1000),
      images: z.array(z.string().url()).max(5, 'Maximum 5 images allowed').optional()
    });

    const body = await request.json();
    const validationResult = createReviewSchema.safeParse(body);

    if (!validationResult.success) {
      return validationErrorResponse(validationResult.error);
    }

    const { productId, orderId, rating, title, comment, images } = validationResult.data;

    // Check if product exists
    const product = await Product.findById(productId);

    if (!product) {
      return notFoundResponse('Product');
    }

    // Check if order exists and belongs to user
    const order = await Order.findById(orderId);

    if (!order) {
      return notFoundResponse('Order');
    }

    if (order.customer.toString() !== user.id) {
      return errorResponse(
        'You can only review products from your own orders',
        HttpStatus.FORBIDDEN,
        'NOT_YOUR_ORDER'
      );
    }

    // Check if order contains this product
    const orderHasProduct = order.items.some(
      (item: any) => item.product.toString() === productId
    );

    if (!orderHasProduct) {
      return errorResponse(
        'This product is not in the specified order',
        HttpStatus.BAD_REQUEST,
        'PRODUCT_NOT_IN_ORDER'
      );
    }

    // Check if order is delivered
    if (order.status !== 'delivered') {
      return errorResponse(
        'You can only review products from delivered orders',
        HttpStatus.BAD_REQUEST,
        'ORDER_NOT_DELIVERED'
      );
    }

    // Check if review already exists for this order-product combination
    const existingReview = await Review.findOne({
      order: orderId,
      product: productId
    });

    if (existingReview) {
      return errorResponse(
        'You have already reviewed this product for this order',
        HttpStatus.CONFLICT,
        'REVIEW_EXISTS'
      );
    }

    // Create review
    const newReview = await Review.create({
      product: productId,
      customer: user.id,
      order: orderId,
      rating,
      title,
      comment,
      images: images || [],
      isVerifiedPurchase: true,
      isApproved: false, // Requires admin approval
      isActive: true
    });

    // Populate customer and product
    await newReview.populate([
      { path: 'customer', select: 'fullName avatar' },
      { path: 'product', select: 'name slug images' }
    ]);

    // Product rating will be auto-updated via post-save middleware

    return successResponse({
      review: {
        id: newReview._id,
        product: newReview.product,
        customer: newReview.customer,
        rating: newReview.rating,
        title: newReview.title,
        comment: newReview.comment,
        images: newReview.images,
        isVerifiedPurchase: newReview.isVerifiedPurchase,
        isApproved: newReview.isApproved,
        createdAt: newReview.createdAt
      }
    }, 'Review submitted successfully. It will be visible after admin approval.', HttpStatus.CREATED);

  } catch (error: any) {
    console.error('[POST /api/reviews] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    return errorResponse(
      'Failed to create review',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'REVIEW_CREATION_ERROR'
    );
  }
}
