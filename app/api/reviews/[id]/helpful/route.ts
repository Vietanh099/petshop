/**
 * Mark Review as Helpful API
 *
 * Endpoint:
 * - POST   /api/reviews/:id/helpful - Mark review as helpful
 * - DELETE /api/reviews/:id/helpful - Unmark review as helpful
 */

import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Review from '@/lib/models/Review';
import { authenticate } from '@/lib/middleware/auth';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  notFoundResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * POST /api/reviews/:id/helpful - Mark review as helpful
 *
 * Authentication: Required
 */
export async function POST(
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

    // Check if already marked helpful
    if (review.helpful && review.helpful.includes(user.id as any)) {
      return errorResponse(
        'You have already marked this review as helpful',
        HttpStatus.CONFLICT,
        'ALREADY_MARKED_HELPFUL'
      );
    }

    // Add user to helpful list
    await review.markHelpful(user.id);

    return successResponse({
      helpfulCount: review.helpful?.length || 0,
      markedHelpful: true
    }, 'Review marked as helpful');

  } catch (error: any) {
    console.error('[POST /api/reviews/:id/helpful] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    return errorResponse(
      'Failed to mark review as helpful',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'HELPFUL_MARK_ERROR'
    );
  }
}

/**
 * DELETE /api/reviews/:id/helpful - Unmark review as helpful
 *
 * Authentication: Required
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

    // Check if not marked helpful
    if (!review.helpful || !review.helpful.includes(user.id as any)) {
      return errorResponse(
        'You have not marked this review as helpful',
        HttpStatus.BAD_REQUEST,
        'NOT_MARKED_HELPFUL'
      );
    }

    // Remove user from helpful list
    await review.unmarkHelpful(user.id);

    return successResponse({
      helpfulCount: review.helpful?.length || 0,
      markedHelpful: false
    }, 'Review unmarked as helpful');

  } catch (error: any) {
    console.error('[DELETE /api/reviews/:id/helpful] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    return errorResponse(
      'Failed to unmark review as helpful',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'HELPFUL_UNMARK_ERROR'
    );
  }
}
