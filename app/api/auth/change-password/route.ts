/**
 * Change Password API Route
 *
 * Endpoint: POST /api/auth/change-password
 * Purpose: Allow authenticated users to change their password
 * Authentication: Required
 */

import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import { authenticate } from '@/lib/middleware/auth';
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  HttpStatus,
} from '@/lib/utils/apiResponse';
import { z } from 'zod';

// Validation schema
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .regex(/[a-z]/, 'New password must contain at least one lowercase letter')
    .regex(/[A-Z]/, 'New password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'New password must contain at least one number'),
  confirmPassword: z.string().min(1, 'Please confirm your new password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: 'New password must be different from current password',
  path: ['newPassword'],
});

export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    const user = await authenticate(request);

    // Connect to database
    await dbConnect();

    // Parse and validate request body
    const body = await request.json();
    const validation = changePasswordSchema.safeParse(body);

    if (!validation.success) {
      return validationErrorResponse(validation.error);
    }

    const { currentPassword, newPassword } = validation.data;

    // Get user with password field
    const dbUser = await User.findById(user.id).select('+password');

    if (!dbUser) {
      return errorResponse(
        'User not found',
        HttpStatus.NOT_FOUND,
        'USER_NOT_FOUND'
      );
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, dbUser.password);

    if (!isPasswordValid) {
      return errorResponse(
        'Current password is incorrect',
        HttpStatus.BAD_REQUEST,
        'INVALID_CURRENT_PASSWORD'
      );
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password
    dbUser.password = hashedPassword;
    await dbUser.save();

    console.log(`[POST /api/auth/change-password] Password changed successfully for user: ${user.id}`);

    return successResponse(
      { message: 'Password changed successfully' },
      'Password changed successfully'
    );

  } catch (error: any) {
    console.error('[POST /api/auth/change-password] Error:', error);

    // Handle authentication errors
    if (error.name === 'AuthenticationError') {
      return errorResponse(
        error.message,
        error.statusCode || HttpStatus.UNAUTHORIZED,
        'AUTHENTICATION_ERROR'
      );
    }

    // Generic error
    return errorResponse(
      'Failed to change password',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'CHANGE_PASSWORD_ERROR'
    );
  }
}

// Method not allowed for other HTTP methods
export async function GET() {
  return errorResponse('Method not allowed', HttpStatus.METHOD_NOT_ALLOWED, 'METHOD_NOT_ALLOWED');
}

export async function PUT() {
  return errorResponse('Method not allowed', HttpStatus.METHOD_NOT_ALLOWED, 'METHOD_NOT_ALLOWED');
}

export async function DELETE() {
  return errorResponse('Method not allowed', HttpStatus.METHOD_NOT_ALLOWED, 'METHOD_NOT_ALLOWED');
}

export async function PATCH() {
  return errorResponse('Method not allowed', HttpStatus.METHOD_NOT_ALLOWED, 'METHOD_NOT_ALLOWED');
}
