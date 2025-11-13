/**
 * Input Validation Middleware
 *
 * Utility functions for validating and sanitizing user inputs
 */

import { z } from 'zod';

/**
 * Common Validation Schemas
 */

export const schemas = {
  // Email validation
  email: z.string().email('Invalid email address').toLowerCase().trim(),

  // Vietnamese phone number (10-11 digits)
  phone: z.string().regex(/^\d{10,11}$/, 'Invalid phone number (10-11 digits required)'),

  // Password (min 6 characters)
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),

  // MongoDB ObjectId
  objectId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format'),

  // URL validation
  url: z.string().url('Invalid URL'),

  // Positive number
  positiveNumber: z.number().positive('Must be a positive number'),

  // Non-negative integer
  nonNegativeInteger: z.number().int().min(0, 'Must be a non-negative integer'),

  // Slug (URL-friendly string)
  slug: z.string().regex(/^[a-z0-9-]+$/, 'Invalid slug format'),

  // ISO date string
  isoDate: z.string().datetime({ message: 'Invalid date format' }),

  // Pagination
  pagination: z.object({
    page: z.number().int().min(1).default(1),
    limit: z.number().int().min(1).max(100).default(20)
  })
};

/**
 * Sanitization Functions
 */

/**
 * Sanitize HTML to prevent XSS attacks
 */
export function sanitizeHtml(input: string): string {
  // Basic HTML escaping
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Sanitize string input (trim and limit length)
 */
export function sanitizeString(input: string, maxLength: number = 1000): string {
  return input.trim().substring(0, maxLength);
}

/**
 * Remove special characters except alphanumeric, spaces, and Vietnamese characters
 */
export function sanitizeText(input: string): string {
  return input.replace(/[^\w\sÀ-ỹ]/gi, '');
}

/**
 * Validate and sanitize email
 */
export function validateEmail(email: string): { valid: boolean; email?: string; error?: string } {
  try {
    const validatedEmail = schemas.email.parse(email);
    return { valid: true, email: validatedEmail };
  } catch (error: any) {
    return { valid: false, error: error.errors?.[0]?.message || 'Invalid email' };
  }
}

/**
 * Validate and sanitize phone number
 */
export function validatePhone(phone: string): { valid: boolean; phone?: string; error?: string } {
  try {
    const validatedPhone = schemas.phone.parse(phone);
    return { valid: true, phone: validatedPhone };
  } catch (error: any) {
    return { valid: false, error: error.errors?.[0]?.message || 'Invalid phone number' };
  }
}

/**
 * Validate MongoDB ObjectId
 */
export function isValidObjectId(id: string): boolean {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

/**
 * Validate Vietnamese text (allows Vietnamese characters)
 */
export const vietnameseTextSchema = z.string().regex(
  /^[\w\sÀ-ỹ.,!?;:'"()\-]+$/,
  'Contains invalid characters'
);

/**
 * Validate address components
 */
export const addressSchema = z.object({
  fullName: z.string().min(2).max(100).trim(),
  phone: schemas.phone,
  address: z.string().min(5).max(200).trim(),
  ward: z.string().min(2).max(100).trim(),
  district: z.string().min(2).max(100).trim(),
  city: z.string().min(2).max(100).trim()
});

/**
 * Validate price range
 */
export function validatePriceRange(min?: number, max?: number): { valid: boolean; error?: string } {
  if (min !== undefined && min < 0) {
    return { valid: false, error: 'Minimum price cannot be negative' };
  }

  if (max !== undefined && max < 0) {
    return { valid: false, error: 'Maximum price cannot be negative' };
  }

  if (min !== undefined && max !== undefined && min > max) {
    return { valid: false, error: 'Minimum price cannot be greater than maximum price' };
  }

  return { valid: true };
}

/**
 * Validate pagination parameters
 */
export function validatePagination(page?: any, limit?: any): {
  page: number;
  limit: number;
} {
  const parsedPage = parseInt(page as string, 10) || 1;
  const parsedLimit = Math.min(parseInt(limit as string, 10) || 20, 100);

  return {
    page: Math.max(1, parsedPage),
    limit: Math.max(1, Math.min(100, parsedLimit))
  };
}
