/**
 * User Login API Route
 *
 * POST /api/auth/login
 *
 * Authenticates user with email/password
 * Returns access token and user info
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import { generateAccessToken, generateRefreshToken } from '@/lib/utils/jwt';
import { successResponse, errorResponse, validationErrorResponse } from '@/lib/utils/apiResponse';

// Validation Schema
const LoginSchema = z.object({
  email: z
    .string()
    .email('Invalid email address')
    .toLowerCase()
    .trim(),
  password: z
    .string()
    .min(1, 'Password is required'),
});

type LoginInput = z.infer<typeof LoginSchema>;

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();

    // Validate input
    const validation = LoginSchema.safeParse(body);

    if (!validation.success) {
      return validationErrorResponse(validation.error);
    }

    const { email, password }: LoginInput = validation.data;

    // Connect to database
    await dbConnect();

    // Find user by email (include password for verification)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return errorResponse(
        'Tài khoản không tồn tại trong hệ thống',
        401,
        'USER_NOT_FOUND'
      );
    }

    // Check if user is active
    if (!user.isActive) {
      return errorResponse(
        'Tài khoản đã bị vô hiệu hóa. Vui lòng liên hệ hỗ trợ.',
        403,
        'ACCOUNT_DEACTIVATED'
      );
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return errorResponse(
        'Mật khẩu không chính xác',
        401,
        'INVALID_PASSWORD'
      );
    }

    // Update last login timestamp
    user.lastLogin = new Date();
    await user.save();

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      userId: user._id.toString(),
    });

    // Get user without password
    const userWithoutPassword = await User.findById(user._id);

    // Set cookies and return response
    const response = successResponse(
      {
        user: {
          id: userWithoutPassword!._id,
          email: userWithoutPassword!.email,
          fullName: userWithoutPassword!.fullName,
          phone: userWithoutPassword!.phone,
          role: userWithoutPassword!.role,
          avatar: userWithoutPassword!.avatar,
          isVerified: userWithoutPassword!.isVerified,
          loyaltyPoints: userWithoutPassword!.loyaltyPoints,
          lastLogin: userWithoutPassword!.lastLogin,
          createdAt: userWithoutPassword!.createdAt,
        },
        accessToken,
      },
      'Login successful',
      200
    );

    // Set HTTP-only cookies for tokens
    // Using 'strict' sameSite to ensure cookies are sent with navigation
    response.cookies.set('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60, // 15 minutes
      path: '/',
    });

    response.cookies.set('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    });

    return response;

  } catch (error) {
    console.error('Login error:', error);

    return errorResponse(
      'Login failed. Please try again.',
      500,
      'LOGIN_ERROR'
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
