/**
 * User Detail & Management API
 *
 * Endpoints:
 * - GET    /api/users/:id - Get user details (Admin only)
 * - PATCH  /api/users/:id - Update user (Admin only)
 * - DELETE /api/users/:id - Deactivate user (Admin only)
 */

import { NextRequest } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import { authenticate } from '@/lib/middleware/auth';
import { requireAdmin } from '@/lib/middleware/roleGuard';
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
 * GET /api/users/:id - Get user details
 *
 * Authentication: Required
 * Authorization: Admin only
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const currentUser = await authenticate(request);
    requireAdmin(currentUser);

    const { id } = await params;

    const user = await User.findById(id)
      .select('-password')
      .populate('wishlist', 'name slug price images stock');

    if (!user) {
      return notFoundResponse('User');
    }

    const userObj = user.toObject();

    return successResponse({
      user: {
        id: userObj._id,
        email: userObj.email,
        fullName: userObj.fullName,
        phone: userObj.phone,
        role: userObj.role,
        avatar: userObj.avatar,
        isVerified: userObj.isVerified,
        isActive: userObj.isActive,
        addresses: userObj.addresses,
        wishlist: userObj.wishlist,
        wishlistCount: userObj.wishlist?.length || 0,
        loyaltyPoints: userObj.loyaltyPoints,
        lastLogin: userObj.lastLogin,
        createdAt: userObj.createdAt,
        updatedAt: userObj.updatedAt
      }
    }, 'User retrieved successfully');

  } catch (error: any) {
    console.error('[GET /api/users/:id] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    if (error.name === 'AuthorizationError') {
      return forbiddenResponse();
    }

    return errorResponse(
      'Failed to retrieve user',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'USER_RETRIEVAL_ERROR'
    );
  }
}

/**
 * PATCH /api/users/:id - Update user
 *
 * Authentication: Required
 * Authorization: Admin only
 *
 * Request Body (all optional):
 * {
 *   "fullName": string,
 *   "phone": string,
 *   "role": "customer" | "staff" | "admin",
 *   "isActive": boolean,
 *   "isVerified": boolean,
 *   "loyaltyPoints": number
 * }
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const currentUser = await authenticate(request);
    requireAdmin(currentUser);

    const { id } = await params;

    // Validation schema
    const updateUserSchema = z.object({
      fullName: z.string().min(2).max(100).optional(),
      phone: z.string().regex(/^\d{10,11}$/).optional(),
      role: z.enum(['customer', 'staff', 'admin']).optional(),
      isActive: z.boolean().optional(),
      isVerified: z.boolean().optional(),
      loyaltyPoints: z.number().int().min(0).optional()
    });

    const body = await request.json();
    const validationResult = updateUserSchema.safeParse(body);

    if (!validationResult.success) {
      return validationErrorResponse(validationResult.error);
    }

    const updates = validationResult.data;

    // Find user
    const user = await User.findById(id);

    if (!user) {
      return notFoundResponse('User');
    }

    // Prevent admin from deactivating themselves
    if (updates.isActive === false && user._id.toString() === currentUser.id) {
      return errorResponse(
        'You cannot deactivate your own account',
        HttpStatus.BAD_REQUEST,
        'CANNOT_DEACTIVATE_SELF'
      );
    }

    // Update fields
    if (updates.fullName !== undefined) user.fullName = updates.fullName;
    if (updates.phone !== undefined) user.phone = updates.phone;
    if (updates.role !== undefined) user.role = updates.role;
    if (updates.isActive !== undefined) user.isActive = updates.isActive;
    if (updates.isVerified !== undefined) user.isVerified = updates.isVerified;
    if (updates.loyaltyPoints !== undefined) user.loyaltyPoints = updates.loyaltyPoints;

    await user.save();

    const userObj = user.toObject();

    return successResponse({
      user: {
        id: userObj._id,
        email: userObj.email,
        fullName: userObj.fullName,
        phone: userObj.phone,
        role: userObj.role,
        isActive: userObj.isActive,
        isVerified: userObj.isVerified,
        loyaltyPoints: userObj.loyaltyPoints,
        updatedAt: userObj.updatedAt
      }
    }, 'User updated successfully');

  } catch (error: any) {
    console.error('[PATCH /api/users/:id] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    if (error.name === 'AuthorizationError') {
      return forbiddenResponse();
    }

    return errorResponse(
      'Failed to update user',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'USER_UPDATE_ERROR'
    );
  }
}

/**
 * DELETE /api/users/:id - Deactivate user (soft delete)
 *
 * Authentication: Required
 * Authorization: Admin only
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const currentUser = await authenticate(request);
    requireAdmin(currentUser);

    const { id } = await params;

    const user = await User.findById(id);

    if (!user) {
      return notFoundResponse('User');
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === currentUser.id) {
      return errorResponse(
        'You cannot deactivate your own account',
        HttpStatus.BAD_REQUEST,
        'CANNOT_DELETE_SELF'
      );
    }

    // Soft delete: mark as inactive
    user.isActive = false;
    await user.save();

    return successResponse({
      user: {
        id: user._id,
        email: user.email,
        fullName: user.fullName,
        isActive: user.isActive
      }
    }, 'User deactivated successfully');

  } catch (error: any) {
    console.error('[DELETE /api/users/:id] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    if (error.name === 'AuthorizationError') {
      return forbiddenResponse();
    }

    return errorResponse(
      'Failed to deactivate user',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'USER_DELETE_ERROR'
    );
  }
}
