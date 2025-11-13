/**
 * API Response Utility Functions
 *
 * Provides standardized response formatting for API routes.
 */

import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

/**
 * Standard API response structure
 */
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: {
    code: string;
    details?: any;
  };
  metadata?: {
    timestamp: string;
    [key: string]: any;
  };
}

/**
 * Create a success response
 *
 * @param data - Response data
 * @param message - Success message
 * @param status - HTTP status code (default: 200)
 * @returns NextResponse with standardized format
 *
 * @example
 * ```typescript
 * return successResponse(
 *   { user: { id: '123', email: 'user@example.com' } },
 *   'User created successfully',
 *   201
 * );
 * ```
 */
export function successResponse<T = any>(
  data: T,
  message: string = 'Success',
  status: number = 200
): NextResponse<ApiResponse<T>> {
  const response: ApiResponse<T> = {
    success: true,
    message,
    data,
    metadata: {
      timestamp: new Date().toISOString(),
    },
  };

  return NextResponse.json(response, { status });
}

/**
 * Create an error response
 *
 * @param message - Error message
 * @param status - HTTP status code (default: 400)
 * @param errorCode - Error code for client handling
 * @param details - Additional error details
 * @returns NextResponse with standardized error format
 *
 * @example
 * ```typescript
 * return errorResponse(
 *   'Invalid email format',
 *   400,
 *   'VALIDATION_ERROR',
 *   { field: 'email' }
 * );
 * ```
 */
export function errorResponse(
  message: string,
  status: number = 400,
  errorCode: string = 'ERROR',
  details?: any
): NextResponse<ApiResponse> {
  const response: ApiResponse = {
    success: false,
    message,
    error: {
      code: errorCode,
      details,
    },
    metadata: {
      timestamp: new Date().toISOString(),
    },
  };

  return NextResponse.json(response, { status });
}

/**
 * Create a paginated response
 *
 * @param data - Array of data items
 * @param page - Current page number
 * @param limit - Items per page
 * @param total - Total number of items
 * @param message - Success message
 * @returns NextResponse with pagination metadata
 *
 * @example
 * ```typescript
 * return paginatedResponse(
 *   products,
 *   1,
 *   10,
 *   100,
 *   'Products retrieved successfully'
 * );
 * ```
 */
export function paginatedResponse<T = any>(
  data: T[],
  page: number,
  limit: number,
  total: number,
  message: string = 'Success'
): NextResponse<ApiResponse<T[]>> {
  const totalPages = Math.ceil(total / limit);

  const response: ApiResponse<T[]> = {
    success: true,
    message,
    data,
    metadata: {
      timestamp: new Date().toISOString(),
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    },
  };

  return NextResponse.json(response, { status: 200 });
}

/**
 * Common HTTP status codes
 */
export const HttpStatus = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  VALIDATION_ERROR: 422,
  INTERNAL_SERVER_ERROR: 500,
} as const;

/**
 * Common error codes
 */
export const ErrorCode = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  DUPLICATE_ERROR: 'DUPLICATE_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

/**
 * Validation error response
 *
 * @param errors - Validation errors object or ZodError
 * @returns NextResponse with validation errors
 *
 * @example
 * ```typescript
 * return validationErrorResponse({
 *   email: 'Email is required',
 *   password: 'Password must be at least 8 characters'
 * });
 * ```
 */
export function validationErrorResponse(
  errors: Record<string, string | string[]> | ZodError
): NextResponse<ApiResponse> {
  let errorDetails: Record<string, string | string[]>;

  if (errors instanceof ZodError) {
    // Convert Zod errors to simple object
    errorDetails = {};
    errors.errors.forEach((err) => {
      const path = err.path.join('.');
      errorDetails[path] = err.message;
    });
  } else {
    errorDetails = errors;
  }

  return errorResponse(
    'Validation failed',
    HttpStatus.VALIDATION_ERROR,
    ErrorCode.VALIDATION_ERROR,
    errorDetails
  );
}

/**
 * Unauthorized error response
 *
 * @param message - Custom error message
 * @returns NextResponse with 401 status
 */
export function unauthorizedResponse(
  message: string = 'Authentication required'
): NextResponse<ApiResponse> {
  return errorResponse(
    message,
    HttpStatus.UNAUTHORIZED,
    ErrorCode.AUTHENTICATION_ERROR
  );
}

/**
 * Forbidden error response
 *
 * @param message - Custom error message
 * @returns NextResponse with 403 status
 */
export function forbiddenResponse(
  message: string = 'Access forbidden'
): NextResponse<ApiResponse> {
  return errorResponse(
    message,
    HttpStatus.FORBIDDEN,
    ErrorCode.AUTHORIZATION_ERROR
  );
}

/**
 * Not found error response
 *
 * @param resource - Resource name that was not found
 * @returns NextResponse with 404 status
 */
export function notFoundResponse(
  resource: string = 'Resource'
): NextResponse<ApiResponse> {
  return errorResponse(
    `${resource} not found`,
    HttpStatus.NOT_FOUND,
    ErrorCode.NOT_FOUND
  );
}

/**
 * Internal server error response
 *
 * @param error - Error object (for logging)
 * @returns NextResponse with 500 status
 */
export function internalErrorResponse(
  error?: Error
): NextResponse<ApiResponse> {
  // Log error for debugging
  if (error) {
    console.error('Internal server error:', error);
  }

  // Don't expose internal error details to client in production
  const message =
    process.env.NODE_ENV === 'development'
      ? error?.message || 'Internal server error'
      : 'An unexpected error occurred';

  return errorResponse(
    message,
    HttpStatus.INTERNAL_SERVER_ERROR,
    ErrorCode.INTERNAL_ERROR
  );
}
