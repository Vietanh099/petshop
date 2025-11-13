/**
 * Users Management API (Admin only)
 *
 * Endpoints:
 * - GET /api/users - List all users (Admin only)
 */

import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import { authenticate } from '@/lib/middleware/auth';
import { requireStaff } from '@/lib/middleware/roleGuard';
import {
  paginatedResponse,
  errorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * GET /api/users - List all users
 *
 * Authentication: Required
 * Authorization: Admin/Staff only
 *
 * Query Parameters:
 * - page: number (default: 1)
 * - limit: number (default: 20)
 * - role: 'customer' | 'staff' | 'admin'
 * - isActive: boolean
 * - search: string (search by name or email)
 */
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const user = await authenticate(request);

    // Admin and staff can list users
    requireStaff(user);

    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(parseInt(searchParams.get('limit') || '20', 10), 100);
    const role = searchParams.get('role');
    const isActive = searchParams.get('isActive');
    const search = searchParams.get('search');

    // Build query
    const query: any = {};

    if (role) {
      query.role = role;
    }

    if (isActive !== null) {
      query.isActive = isActive === 'true';
    }

    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Count total
    const total = await User.countDocuments(query);

    // Fetch users
    const users = await User.find(query)
      .select('-password') // Exclude password
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    // Format response
    const formattedUsers = users.map(user => {
      const userObj = user.toObject();
      return {
        id: userObj._id,
        email: userObj.email,
        fullName: userObj.fullName,
        phone: userObj.phone,
        role: userObj.role,
        avatar: userObj.avatar,
        isVerified: userObj.isVerified,
        isActive: userObj.isActive,
        loyaltyPoints: userObj.loyaltyPoints,
        addressCount: userObj.addresses?.length || 0,
        wishlistCount: userObj.wishlist?.length || 0,
        lastLogin: userObj.lastLogin,
        createdAt: userObj.createdAt
      };
    });

    return paginatedResponse(
      formattedUsers,
      page,
      limit,
      total,
      'Users retrieved successfully'
    );

  } catch (error: any) {
    console.error('[GET /api/users] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    if (error.name === 'AuthorizationError') {
      return forbiddenResponse();
    }

    return errorResponse(
      'Failed to retrieve users',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'USERS_RETRIEVAL_ERROR'
    );
  }
}
