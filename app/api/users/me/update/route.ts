/**
 * Current User Profile Update API
 *
 * Endpoint:
 * - PATCH /api/users/me/update - Update own profile
 */

import { NextRequest } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import { authenticate } from '@/lib/middleware/auth';
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  unauthorizedResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * PATCH /api/users/me/update - Update own profile
 *
 * Authentication: Required
 *
 * Request Body (all optional):
 * {
 *   "fullName": string,
 *   "phone": string,
 *   "avatar": string (URL)
 * }
 */
export async function PATCH(request: NextRequest) {
  try {
    await dbConnect();

    const currentUser = await authenticate(request);

    // Validation schema
    const updateProfileSchema = z.object({
      fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100).optional(),
      phone: z.string().regex(/^\d{10,11}$/, 'Invalid phone number format (10-11 digits)').optional(),
      avatar: z.string().url('Avatar must be a valid URL').optional()
    });

    const body = await request.json();
    const validationResult = updateProfileSchema.safeParse(body);

    if (!validationResult.success) {
      return validationErrorResponse(validationResult.error);
    }

    const updates = validationResult.data;

    // Find user
    const user = await User.findById(currentUser.id);

    if (!user) {
      return errorResponse(
        'User not found',
        HttpStatus.NOT_FOUND,
        'USER_NOT_FOUND'
      );
    }

    // Update fields
    if (updates.fullName !== undefined) {
      user.fullName = updates.fullName;
    }

    if (updates.phone !== undefined) {
      // Check if phone is already used by another user
      const existingUser = await User.findOne({
        phone: updates.phone,
        _id: { $ne: user._id }
      });

      if (existingUser) {
        return errorResponse(
          'Phone number is already in use',
          HttpStatus.CONFLICT,
          'PHONE_EXISTS'
        );
      }

      user.phone = updates.phone;
    }

    if (updates.avatar !== undefined) {
      user.avatar = updates.avatar;
    }

    await user.save();

    // Prepare response (exclude password)
    const userObj = user.toObject();
    delete userObj.password;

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
        loyaltyPoints: userObj.loyaltyPoints,
        updatedAt: userObj.updatedAt
      }
    }, 'Profile updated successfully');

  } catch (error: any) {
    console.error('[PATCH /api/users/me/update] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    return errorResponse(
      'Failed to update profile',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'PROFILE_UPDATE_ERROR'
    );
  }
}
