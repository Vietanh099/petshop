/**
 * User Registration API Route
 *
 * POST /api/auth/register
 *
 * Creates a new user account with email/password
 * Returns access token and user info
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import { generateAccessToken, generateRefreshToken } from '@/lib/utils/jwt';
import { successResponse, errorResponse, validationErrorResponse } from '@/lib/utils/apiResponse';

// Validation Schema
const RegisterSchema = z.object({
  email: z
    .string()
    .email('Email không hợp lệ')
    .toLowerCase()
    .trim(),
  password: z
    .string()
    .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
    .max(100, 'Mật khẩu không được vượt quá 100 ký tự')
    .regex(/[A-Z]/, 'Mật khẩu phải có ít nhất 1 chữ cái viết hoa')
    .regex(/[a-z]/, 'Mật khẩu phải có ít nhất 1 chữ cái viết thường')
    .regex(/[0-9]/, 'Mật khẩu phải có ít nhất 1 chữ số'),
  fullName: z
    .string()
    .min(2, 'Họ tên phải có ít nhất 2 ký tự')
    .max(100, 'Họ tên không được vượt quá 100 ký tự')
    .trim(),
  phone: z
    .string()
    .regex(/^[0-9]{10,11}$/, 'Số điện thoại phải có 10-11 chữ số')
    .trim(),
});

type RegisterInput = z.infer<typeof RegisterSchema>;

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();

    // Validate input
    const validation = RegisterSchema.safeParse(body);

    if (!validation.success) {
      return validationErrorResponse(validation.error);
    }

    const { email, password, fullName, phone }: RegisterInput = validation.data;

    // Connect to database
    await dbConnect();

    // Check if user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return errorResponse(
        'Email này đã được đăng ký trong hệ thống',
        409,
        'EMAIL_EXISTS'
      );
    }

    // Check if phone already exists
    const existingPhone = await User.findOne({ phone });

    if (existingPhone) {
      return errorResponse(
        'Số điện thoại này đã được đăng ký trong hệ thống',
        409,
        'PHONE_EXISTS'
      );
    }

    // Create new user (password will be hashed by pre-save middleware)
    const user = await User.create({
      email,
      password,
      fullName,
      phone,
      role: 'customer', // Default role
      isVerified: false,
      isActive: true,
    });

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      userId: user._id.toString(),
    });

    // Set cookies
    const response = successResponse(
      {
        user: {
          id: user._id,
          email: user.email,
          fullName: user.fullName,
          phone: user.phone,
          role: user.role,
          avatar: user.avatar,
          isVerified: user.isVerified,
          loyaltyPoints: user.loyaltyPoints,
          createdAt: user.createdAt,
        },
        accessToken,
      },
      'Đăng ký thành công',
      201
    );

    // Set HTTP-only cookies for tokens
    response.cookies.set('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 15 * 60, // 15 minutes
      path: '/',
    });

    response.cookies.set('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    });

    return response;

  } catch (error) {
    console.error('Registration error:', error);

    // Handle mongoose validation errors
    if (error instanceof Error && error.name === 'ValidationError') {
      return errorResponse(
        'Dữ liệu không hợp lệ',
        400,
        'VALIDATION_ERROR',
        { details: error.message }
      );
    }

    // Handle duplicate key errors
    if (error instanceof Error && 'code' in error && (error as any).code === 11000) {
      const field = Object.keys((error as any).keyPattern || {})[0];
      const fieldName = field === 'email' ? 'Email' : field === 'phone' ? 'Số điện thoại' : field;
      return errorResponse(
        `${fieldName} này đã được sử dụng`,
        409,
        'DUPLICATE_KEY'
      );
    }

    return errorResponse(
      'Đăng ký thất bại. Vui lòng thử lại.',
      500,
      'REGISTRATION_ERROR'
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
