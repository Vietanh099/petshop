/**
 * Global Error Handler Middleware
 *
 * Centralized error handling for API routes
 */

import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { errorResponse, HttpStatus } from '@/lib/utils/apiResponse';

/**
 * Custom Error Classes
 */
export class ApiError extends Error {
  statusCode: number;
  errorCode?: string;
  details?: any;

  constructor(
    message: string,
    statusCode: number = HttpStatus.INTERNAL_SERVER_ERROR,
    errorCode?: string,
    details?: any
  ) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
  }
}

export class ValidationError extends ApiError {
  constructor(message: string, details?: any) {
    super(message, HttpStatus.VALIDATION_ERROR, 'VALIDATION_ERROR', details);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends ApiError {
  constructor(resource: string = 'Resource') {
    super(`${resource} not found`, HttpStatus.NOT_FOUND, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message: string = 'Unauthorized') {
    super(message, HttpStatus.UNAUTHORIZED, 'UNAUTHORIZED');
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends ApiError {
  constructor(message: string = 'Forbidden') {
    super(message, HttpStatus.FORBIDDEN, 'FORBIDDEN');
    this.name = 'ForbiddenError';
  }
}

/**
 * Error Handler Function
 *
 * Converts various error types into standardized API responses
 */
export function handleError(error: any): NextResponse {
  console.error('[Error Handler]', {
    name: error.name,
    message: error.message,
    stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
  });

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    const errors: Record<string, string> = {};
    error.errors.forEach((err) => {
      const path = err.path.join('.');
      errors[path] = err.message;
    });

    return errorResponse(
      'Validation failed',
      HttpStatus.VALIDATION_ERROR,
      'VALIDATION_ERROR',
      errors
    );
  }

  // Handle custom API errors
  if (error instanceof ApiError) {
    return errorResponse(
      error.message,
      error.statusCode,
      error.errorCode,
      error.details
    );
  }

  // Handle Mongoose validation errors
  if (error.name === 'ValidationError') {
    const errors: Record<string, string> = {};
    Object.keys(error.errors || {}).forEach((key) => {
      errors[key] = error.errors[key].message;
    });

    return errorResponse(
      'Validation failed',
      HttpStatus.VALIDATION_ERROR,
      'VALIDATION_ERROR',
      errors
    );
  }

  // Handle Mongoose duplicate key errors
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0];
    return errorResponse(
      `${field} already exists`,
      HttpStatus.CONFLICT,
      'DUPLICATE_KEY',
      { field }
    );
  }

  // Handle Mongoose cast errors
  if (error.name === 'CastError') {
    return errorResponse(
      `Invalid ${error.path}: ${error.value}`,
      HttpStatus.BAD_REQUEST,
      'INVALID_ID'
    );
  }

  // Handle JWT errors
  if (error.name === 'JsonWebTokenError') {
    return errorResponse(
      'Invalid token',
      HttpStatus.UNAUTHORIZED,
      'INVALID_TOKEN'
    );
  }

  if (error.name === 'TokenExpiredError') {
    return errorResponse(
      'Token expired',
      HttpStatus.UNAUTHORIZED,
      'TOKEN_EXPIRED'
    );
  }

  // Default internal server error
  return errorResponse(
    process.env.NODE_ENV === 'development'
      ? error.message
      : 'Internal server error',
    HttpStatus.INTERNAL_SERVER_ERROR,
    'INTERNAL_ERROR'
  );
}

/**
 * Async Error Wrapper
 *
 * Wraps async route handlers to catch errors automatically
 */
export function asyncHandler<T>(
  handler: (req: any, context?: any) => Promise<T>
) {
  return async (req: any, context?: any) => {
    try {
      return await handler(req, context);
    } catch (error) {
      return handleError(error);
    }
  };
}
