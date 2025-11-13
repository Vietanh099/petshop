/**
 * User Logout API Route
 *
 * POST /api/auth/logout
 *
 * Logs out the user by clearing authentication cookies
 * No authentication required (clears cookies regardless)
 */

import { NextRequest, NextResponse } from 'next/server';
import { successResponse, errorResponse } from '@/lib/utils/apiResponse';

export async function POST(request: NextRequest) {
  try {
    // Create response
    const response = successResponse(
      null,
      'Logout successful',
      200
    );

    // Clear authentication cookies
    response.cookies.set('accessToken', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0, // Expire immediately
      path: '/',
    });

    response.cookies.set('refreshToken', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0, // Expire immediately
      path: '/',
    });

    return response;

  } catch (error) {
    console.error('Logout error:', error);

    return errorResponse(
      'Logout failed. Please try again.',
      500,
      'LOGOUT_ERROR'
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
