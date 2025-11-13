/**
 * User Address Management API
 *
 * Endpoints:
 * - GET    /api/users/me/addresses - Get all addresses
 * - POST   /api/users/me/addresses - Add new address
 * - PATCH  /api/users/me/addresses/:index - Update address
 * - DELETE /api/users/me/addresses/:index - Remove address
 */

import { NextRequest } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import { authenticate } from '@/lib/middleware/auth';
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  unauthorizedResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * GET /api/users/me/addresses - Get all addresses
 *
 * Authentication: Required
 */
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const currentUser = await authenticate(request);

    const user = await User.findById(currentUser.id).select('addresses');

    if (!user) {
      return errorResponse(
        'User not found',
        HttpStatus.NOT_FOUND,
        'USER_NOT_FOUND'
      );
    }

    return successResponse({
      addresses: user.addresses || []
    }, 'Addresses retrieved successfully');

  } catch (error: any) {
    console.error('[GET /api/users/me/addresses] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    return errorResponse(
      'Failed to retrieve addresses',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'ADDRESSES_RETRIEVAL_ERROR'
    );
  }
}

/**
 * POST /api/users/me/addresses - Add new address
 *
 * Authentication: Required
 *
 * Request Body:
 * {
 *   "type": "shipping" | "billing",
 *   "fullName": string,
 *   "phone": string,
 *   "address": string,
 *   "ward": string,
 *   "district": string,
 *   "city": string,
 *   "isDefault": boolean
 * }
 */
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const currentUser = await authenticate(request);

    // Validation schema
    const addressSchema = z.object({
      type: z.enum(['shipping', 'billing']),
      fullName: z.string().min(2).max(100),
      phone: z.string().regex(/^\d{10,11}$/),
      address: z.string().min(5).max(200),
      ward: z.string().min(2).max(100),
      district: z.string().min(2).max(100),
      city: z.string().min(2).max(100),
      isDefault: z.boolean().default(false)
    });

    const body = await request.json();
    const validationResult = addressSchema.safeParse(body);

    if (!validationResult.success) {
      return validationErrorResponse(validationResult.error);
    }

    const newAddress = validationResult.data;

    const user = await User.findById(currentUser.id);

    if (!user) {
      return errorResponse(
        'User not found',
        HttpStatus.NOT_FOUND,
        'USER_NOT_FOUND'
      );
    }

    // If this is set as default, unset other defaults of the same type
    if (newAddress.isDefault) {
      user.addresses?.forEach(addr => {
        if (addr.type === newAddress.type) {
          addr.isDefault = false;
        }
      });
    }

    // Add new address
    if (!user.addresses) {
      user.addresses = [];
    }

    user.addresses.push(newAddress as any);

    await user.save();

    return successResponse({
      addresses: user.addresses,
      addedAddress: user.addresses[user.addresses.length - 1]
    }, 'Address added successfully', HttpStatus.CREATED);

  } catch (error: any) {
    console.error('[POST /api/users/me/addresses] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    return errorResponse(
      'Failed to add address',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'ADDRESS_ADD_ERROR'
    );
  }
}
