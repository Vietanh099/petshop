/**
 * Review Detail & Management API
 *
 * Endpoints:
 * - GET    /api/reviews/:id - Get review details
 * - PATCH  /api/reviews/:id - Update review (admin approval/response)
 * - DELETE /api/reviews/:id - Delete review
 */

import { NextRequest } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import Review from '@/lib/models/Review';
import { authenticate } from '@/lib/middleware/auth';
import { hasRole } from '@/lib/middleware/roleGuard';
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * GET /api/reviews/:id - Get review details
 *
 * Authentication: Optional
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;

    const review = await Review.findById(id)
      .populate('customer', 'fullName avatar')
      .populate('product', 'name slug images price')
      .populate('adminResponse.respondedBy', 'fullName role');

    if (!review) {
      return notFoundResponse('Review');
    }

    return successResponse({
      review: review.toObject()
    }, 'Review retrieved successfully');

  } catch (error: any) {
    console.error('[GET /api/reviews/:id] Error:', error);
    return errorResponse(
      'Failed to retrieve review',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'REVIEW_RETRIEVAL_ERROR'
    );
  }
}

/**
 * PATCH /api/reviews/:id - Update review
 *
 * Authentication: Required
 * Authorization:
 * - Customer: Can edit own unapproved reviews
 * - Admin: Can approve reviews and add admin responses
 *
 * Request Body (all optional):
 * {
 *   "isApproved": boolean (admin only),
 *   "isActive": boolean (admin only),
 *   "adminResponse": { "comment": string } (admin only),
 *   "rating": number (customer, if unapproved),
 *   "title": string (customer, if unapproved),
 *   "comment": string (customer, if unapproved)
 * }
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const user = await authenticate(request);
    const { id } = await params;

    const review = await Review.findById(id);

    if (!review) {
      return notFoundResponse('Review');
    }

    const isAdmin = hasRole(user, ['admin', 'staff']);
    const isOwner = review.customer.toString() === user.id;

    if (!isAdmin && !isOwner) {
      return forbiddenResponse();
    }

    const body = await request.json();

    // Admin actions
    if (isAdmin) {
      const adminUpdateSchema = z.object({
        isApproved: z.boolean().optional(),
        isActive: z.boolean().optional(),
        adminResponse: z.object({
          comment: z.string().min(1).max(500)
        }).optional()
      });

      const validationResult = adminUpdateSchema.safeParse(body);

      if (!validationResult.success) {
        return validationErrorResponse(validationResult.error);
      }

      const updates = validationResult.data;

      if (updates.isApproved !== undefined) {
        review.isApproved = updates.isApproved;
      }

      if (updates.isActive !== undefined) {
        review.isActive = updates.isActive;
      }

      if (updates.adminResponse) {
        await review.addAdminResponse(updates.adminResponse.comment, user.id);
      }

      await review.save();

    } else {
      // Customer can only edit unapproved reviews
      if (review.isApproved) {
        return errorResponse(
          'Cannot edit approved review',
          HttpStatus.BAD_REQUEST,
          'REVIEW_APPROVED'
        );
      }

      const customerUpdateSchema = z.object({
        rating: z.number().int().min(1).max(5).optional(),
        title: z.string().max(100).optional(),
        comment: z.string().min(10).max(1000).optional()
      });

      const validationResult = customerUpdateSchema.safeParse(body);

      if (!validationResult.success) {
        return validationErrorResponse(validationResult.error);
      }

      const updates = validationResult.data;

      if (updates.rating !== undefined) review.rating = updates.rating;
      if (updates.title !== undefined) review.title = updates.title;
      if (updates.comment !== undefined) review.comment = updates.comment;

      await review.save();
    }

    // Populate for response
    await review.populate([
      { path: 'customer', select: 'fullName avatar' },
      { path: 'product', select: 'name slug images' }
    ]);

    return successResponse({
      review: review.toObject()
    }, 'Review updated successfully');

  } catch (error: any) {
    console.error('[PATCH /api/reviews/:id] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    if (error.name === 'AuthorizationError') {
      return forbiddenResponse();
    }

    return errorResponse(
      'Failed to update review',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'REVIEW_UPDATE_ERROR'
    );
  }
}

/**
 * DELETE /api/reviews/:id - Delete review
 *
 * Authentication: Required
 * Authorization:
 * - Customer: Can delete own unapproved reviews
 * - Admin: Can delete any review
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const user = await authenticate(request);
    const { id } = await params;

    const review = await Review.findById(id);

    if (!review) {
      return notFoundResponse('Review');
    }

    const isAdmin = hasRole(user, ['admin', 'staff']);
    const isOwner = review.customer.toString() === user.id;

    if (!isAdmin && !isOwner) {
      return forbiddenResponse();
    }

    // Customers can only delete unapproved reviews
    if (!isAdmin && review.isApproved) {
      return errorResponse(
        'Cannot delete approved review. Please contact support.',
        HttpStatus.BAD_REQUEST,
        'REVIEW_APPROVED'
      );
    }

    await review.deleteOne();

    return successResponse({
      deletedReview: {
        id: review._id,
        product: review.product,
        rating: review.rating
      }
    }, 'Review deleted successfully');

  } catch (error: any) {
    console.error('[DELETE /api/reviews/:id] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    if (error.name === 'AuthorizationError') {
      return forbiddenResponse();
    }

    return errorResponse(
      'Failed to delete review',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'REVIEW_DELETE_ERROR'
    );
  }
}
