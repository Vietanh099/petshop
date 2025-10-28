/**
 * Token Refresh API Route
 *
 * POST /api/auth/refresh
 *
 * Refreshes access token using refresh token
 * Returns new access token
 */

import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import { verifyRefreshToken, generateAccessToken, generateRefreshToken } from '@/lib/utils/jwt';
import { successResponse, errorResponse } from '@/lib/utils/apiResponse';

export async function POST(request: NextRequest) {
  try {
    // Get refresh token from cookie
    const refreshToken = request.cookies.get('refreshToken')?.value;

    if (!refreshToken) {
      return errorResponse(
        'No refresh token provided',
        401,
        'NO_REFRESH_TOKEN'
      );
    }

    // Verify refresh token
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch (error) {
      // Clear invalid cookies
      const response = errorResponse(
        'Invalid or expired refresh token',
        401,
        'INVALID_REFRESH_TOKEN'
      );

      response.cookies.set('accessToken', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 0,
        path: '/',
      });

      response.cookies.set('refreshToken', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 0,
        path: '/',
      });

      return response;
    }

    // Connect to database
    await dbConnect();

    // Get user from database
    const user = await User.findById(payload.userId).select('email role isActive');

    if (!user) {
      return errorResponse(
        'User not found',
        401,
        'USER_NOT_FOUND'
      );
    }

    // Check if user is active
    if (!user.isActive) {
      return errorResponse(
        'Account has been deactivated',
        403,
        'ACCOUNT_DEACTIVATED'
      );
    }

    // Generate new tokens
    const newAccessToken = generateAccessToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    const newRefreshToken = generateRefreshToken({
      userId: user._id.toString(),
    });

    // Set cookies and return response
    const response = successResponse(
      {
        accessToken: newAccessToken,
      },
      'Token refreshed successfully',
      200
    );

    // Set new HTTP-only cookies
    response.cookies.set('accessToken', newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 15 * 60, // 15 minutes
      path: '/',
    });

    response.cookies.set('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    });

    return response;

  } catch (error) {
    console.error('Token refresh error:', error);

    return errorResponse(
      'Token refresh failed. Please try again.',
      500,
      'REFRESH_ERROR'
    );
  }
}

// Method not allowed for other HTTP methods
export async function GET() {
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
