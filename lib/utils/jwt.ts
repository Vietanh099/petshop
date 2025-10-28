/**
 * JWT Utility Functions
 *
 * Provides functions for generating and verifying JWT tokens
 * for authentication and authorization.
 */

import jwt from 'jsonwebtoken';

if (!process.env.JWT_ACCESS_SECRET || !process.env.JWT_REFRESH_SECRET) {
  throw new Error(
    'Please define JWT_ACCESS_SECRET and JWT_REFRESH_SECRET in .env.local'
  );
}

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET as string;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET as string;
const ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
const REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

export interface TokenPayload {
  userId: string;
  email: string;
  role: 'customer' | 'admin' | 'staff';
}

export interface RefreshTokenPayload {
  userId: string;
}

/**
 * Generate JWT access token
 *
 * @param payload - Token payload containing user data
 * @returns Signed JWT token string
 *
 * @example
 * ```typescript
 * const token = generateAccessToken({
 *   userId: '123',
 *   email: 'user@example.com',
 *   role: 'customer'
 * });
 * ```
 */
export function generateAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, ACCESS_SECRET, {
    expiresIn: ACCESS_EXPIRES_IN,
    issuer: 'suameviet.com',
    audience: 'suameviet-users',
  });
}

/**
 * Generate JWT refresh token
 *
 * @param payload - Token payload containing user ID
 * @returns Signed JWT refresh token string
 *
 * @example
 * ```typescript
 * const refreshToken = generateRefreshToken({
 *   userId: '123'
 * });
 * ```
 */
export function generateRefreshToken(payload: RefreshTokenPayload): string {
  return jwt.sign(payload, REFRESH_SECRET, {
    expiresIn: REFRESH_EXPIRES_IN,
    issuer: 'suameviet.com',
    audience: 'suameviet-users',
  });
}

/**
 * Verify JWT access token
 *
 * @param token - JWT token string to verify
 * @returns Decoded token payload
 * @throws Error if token is invalid or expired
 *
 * @example
 * ```typescript
 * try {
 *   const payload = verifyAccessToken(token);
 *   console.log('User ID:', payload.userId);
 * } catch (error) {
 *   console.error('Invalid token');
 * }
 * ```
 */
export function verifyAccessToken(token: string): TokenPayload {
  try {
    const decoded = jwt.verify(token, ACCESS_SECRET, {
      issuer: 'suameviet.com',
      audience: 'suameviet-users',
    }) as TokenPayload;
    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Access token expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Invalid access token');
    }
    throw error;
  }
}

/**
 * Verify JWT refresh token
 *
 * @param token - JWT refresh token string to verify
 * @returns Decoded token payload
 * @throws Error if token is invalid or expired
 *
 * @example
 * ```typescript
 * try {
 *   const payload = verifyRefreshToken(refreshToken);
 *   // Generate new access token
 * } catch (error) {
 *   console.error('Invalid refresh token');
 * }
 * ```
 */
export function verifyRefreshToken(token: string): RefreshTokenPayload {
  try {
    const decoded = jwt.verify(token, REFRESH_SECRET, {
      issuer: 'suameviet.com',
      audience: 'suameviet-users',
    }) as RefreshTokenPayload;
    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Refresh token expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Invalid refresh token');
    }
    throw error;
  }
}

/**
 * Decode JWT token without verification
 * Useful for reading token data without validating
 *
 * @param token - JWT token string
 * @returns Decoded token payload or null if invalid
 *
 * @example
 * ```typescript
 * const payload = decodeToken(token);
 * if (payload) {
 *   console.log('Token expires:', payload.exp);
 * }
 * ```
 */
export function decodeToken(token: string): TokenPayload | null {
  try {
    return jwt.decode(token) as TokenPayload;
  } catch (error) {
    return null;
  }
}

/**
 * Check if token is expired
 *
 * @param token - JWT token string
 * @returns true if expired, false otherwise
 */
export function isTokenExpired(token: string): boolean {
  try {
    const decoded = jwt.decode(token) as { exp: number };
    if (!decoded || !decoded.exp) return true;

    const currentTime = Math.floor(Date.now() / 1000);
    return decoded.exp < currentTime;
  } catch (error) {
    return true;
  }
}
