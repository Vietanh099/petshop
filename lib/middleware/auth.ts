/**
 * Authentication Middleware
 *
 * Verifies JWT access tokens from cookies or Authorization header
 * Attaches user info to request for protected routes
 *
 * Usage:
 * import { authenticate } from '@/lib/middleware/auth';
 * const user = await authenticate(request);
 */

import { NextRequest } from 'next/server';
import { verifyAccessToken, TokenPayload } from '../utils/jwt';
import User, { IUser } from '../models/User';
import dbConnect from '../db/mongodb';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: 'customer' | 'admin' | 'staff';
  fullName: string;
}

export class AuthenticationError extends Error {
  constructor(message: string, public statusCode: number = 401) {
    super(message);
    this.name = 'AuthenticationError';
  }
}

/**
 * Extract JWT token from request
 * Checks both cookies and Authorization header
 */
export function extractToken(request: NextRequest): string | null {
  // Try to get from cookie first (preferred method)
  const cookieToken = request.cookies.get('accessToken')?.value;
  if (cookieToken) {
    return cookieToken;
  }

  // Try Authorization header as fallback
  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  return null;
}

/**
 * Authenticate user from JWT token
 * @throws AuthenticationError if authentication fails
 */
export async function authenticate(request: NextRequest): Promise<AuthenticatedUser> {
  // Extract token
  const token = extractToken(request);

  if (!token) {
    throw new AuthenticationError('No authentication token provided', 401);
  }

  try {
    // Verify token
    const payload: TokenPayload = verifyAccessToken(token);

    // Connect to database
    await dbConnect();

    // Get user from database
    const user = await User.findById(payload.userId).select('email role fullName isActive isVerified');

    if (!user) {
      throw new AuthenticationError('User not found', 401);
    }

    // Check if user is active
    if (!user.isActive) {
      throw new AuthenticationError('Account has been deactivated', 403);
    }

    // Return authenticated user info
    return {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    };

  } catch (error) {
    if (error instanceof AuthenticationError) {
      throw error;
    }

    // JWT verification errors
    if (error instanceof Error) {
      if (error.name === 'TokenExpiredError') {
        throw new AuthenticationError('Token has expired', 401);
      }
      if (error.name === 'JsonWebTokenError') {
        throw new AuthenticationError('Invalid token', 401);
      }
    }

    throw new AuthenticationError('Authentication failed', 401);
  }
}

/**
 * Optional authentication - doesn't throw if no token
 * Returns null if not authenticated
 */
export async function optionalAuthenticate(request: NextRequest): Promise<AuthenticatedUser | null> {
  try {
    return await authenticate(request);
  } catch (error) {
    return null;
  }
}

/**
 * Verify user has specific role(s)
 */
export function hasRole(user: AuthenticatedUser, roles: string | string[]): boolean {
  const allowedRoles = Array.isArray(roles) ? roles : [roles];
  return allowedRoles.includes(user.role);
}

/**
 * Verify user is admin
 */
export function isAdmin(user: AuthenticatedUser): boolean {
  return user.role === 'admin';
}

/**
 * Verify user is staff or admin
 */
export function isStaff(user: AuthenticatedUser): boolean {
  return user.role === 'staff' || user.role === 'admin';
}

/**
 * Verify user is customer
 */
export function isCustomer(user: AuthenticatedUser): boolean {
  return user.role === 'customer';
}
