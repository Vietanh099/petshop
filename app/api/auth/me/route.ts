/**
 * Get Current User API Route
 *
 * GET /api/auth/me
 *
 * Returns current authenticated user's information
 * Returns null if not authenticated (no token or invalid token)
 */

import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import Product from '@/lib/models/Product'; // Import Product model to register schema
import { optionalAuthenticate, AuthenticationError } from '@/lib/middleware/auth';
import { successResponse, errorResponse } from '@/lib/utils/apiResponse';

export async function GET(request: NextRequest) {
  try {
    // Authenticate user (optional - returns null if not authenticated)
    const authUser = await optionalAuthenticate(request);

    // If no user is authenticated, return null user
    if (!authUser) {
      return successResponse(
        { user: null },
        'No user authenticated',
        200
      );
    }

    // Connect to database
    await dbConnect();

    // Get full user info from database
    const user = await User.findById(authUser.id)
      .select('-password')
      .populate({
        path: 'wishlist',
        select: 'name slug price images stock',
        options: { limit: 10 },
      });

    if (!user) {
      return errorResponse(
        'User not found',
        404,
        'USER_NOT_FOUND'
      );
    }

    // Return user data
    return successResponse(
      {
        user: {
          id: user._id,
          email: user.email,
          fullName: user.fullName,
          phone: user.phone,
          role: user.role,
          avatar: user.avatar,
          isVerified: user.isVerified,
          isActive: user.isActive,
          addresses: user.addresses,
          wishlist: user.wishlist,
          wishlistCount: user.wishlistCount,
          loyaltyPoints: user.loyaltyPoints,
          lastLogin: user.lastLogin,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
          defaultShippingAddress: user.defaultShippingAddress,
          defaultBillingAddress: user.defaultBillingAddress,
        },
      },
      'User retrieved successfully',
      200
    );

  } catch (error) {
    console.error('Get current user error:', error);

    // Handle authentication errors
    if (error instanceof AuthenticationError) {
      return errorResponse(
        error.message,
        error.statusCode,
        'AUTHENTICATION_ERROR'
      );
    }

    return errorResponse(
      'Failed to retrieve user information',
      500,
      'GET_USER_ERROR'
    );
  }
}

// Method not allowed for other HTTP methods
export async function POST() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}

export async function PUT() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}

export async function DELETE() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}

export async function PATCH() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}
