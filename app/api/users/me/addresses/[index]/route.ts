/**
 * Single Address Management API
 *
 * Endpoints:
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
  notFoundResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * PATCH /api/users/me/addresses/:index - Update address
 *
 * Authentication: Required
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ index: string }> }
) {
  try {
    await dbConnect();

    const currentUser = await authenticate(request);
    const addressIndex = parseInt(params.index, 10);

    if (isNaN(addressIndex) || addressIndex < 0) {
      return errorResponse(
        'Invalid address index',
        HttpStatus.BAD_REQUEST,
        'INVALID_INDEX'
      );
    }

    // Validation schema
    const updateAddressSchema = z.object({
      type: z.enum(['shipping', 'billing']).optional(),
      fullName: z.string().min(2).max(100).optional(),
      phone: z.string().regex(/^\d{10,11}$/).optional(),
      address: z.string().min(5).max(200).optional(),
      ward: z.string().min(2).max(100).optional(),
      district: z.string().min(2).max(100).optional(),
      city: z.string().min(2).max(100).optional(),
      isDefault: z.boolean().optional()
    });

    const body = await request.json();
    const validationResult = updateAddressSchema.safeParse(body);

    if (!validationResult.success) {
      return validationErrorResponse(validationResult.error);
    }

    const updates = validationResult.data;

    const user = await User.findById(currentUser.id);

    if (!user) {
      return errorResponse(
        'User not found',
        HttpStatus.NOT_FOUND,
        'USER_NOT_FOUND'
      );
    }

    if (!user.addresses || addressIndex >= user.addresses.length) {
      return notFoundResponse('Address');
    }

    const address = user.addresses[addressIndex];

    // Update fields
    if (updates.type !== undefined) address.type = updates.type;
    if (updates.fullName !== undefined) address.fullName = updates.fullName;
    if (updates.phone !== undefined) address.phone = updates.phone;
    if (updates.address !== undefined) address.address = updates.address;
    if (updates.ward !== undefined) address.ward = updates.ward;
    if (updates.district !== undefined) address.district = updates.district;
    if (updates.city !== undefined) address.city = updates.city;

    // Handle default flag
    if (updates.isDefault !== undefined) {
      address.isDefault = updates.isDefault;

      // If setting as default, unset other defaults of the same type
      if (updates.isDefault) {
        user.addresses.forEach((addr, idx) => {
          if (idx !== addressIndex && addr.type === address.type) {
            addr.isDefault = false;
          }
        });
      }
    }

    await user.save();

    return successResponse({
      addresses: user.addresses,
      updatedAddress: user.addresses[addressIndex]
    }, 'Address updated successfully');

  } catch (error: any) {
    console.error('[PATCH /api/users/me/addresses/:index] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    return errorResponse(
      'Failed to update address',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'ADDRESS_UPDATE_ERROR'
    );
  }
}

/**
 * DELETE /api/users/me/addresses/:index - Remove address
 *
 * Authentication: Required
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ index: string }> }
) {
  try {
    await dbConnect();

    const currentUser = await authenticate(request);
    const addressIndex = parseInt(params.index, 10);

    if (isNaN(addressIndex) || addressIndex < 0) {
      return errorResponse(
        'Invalid address index',
        HttpStatus.BAD_REQUEST,
        'INVALID_INDEX'
      );
    }

    const user = await User.findById(currentUser.id);

    if (!user) {
      return errorResponse(
        'User not found',
        HttpStatus.NOT_FOUND,
        'USER_NOT_FOUND'
      );
    }

    if (!user.addresses || addressIndex >= user.addresses.length) {
      return notFoundResponse('Address');
    }

    // Remove address
    const removedAddress = user.addresses.splice(addressIndex, 1)[0];

    await user.save();

    return successResponse({
      addresses: user.addresses,
      removedAddress
    }, 'Address removed successfully');

  } catch (error: any) {
    console.error('[DELETE /api/users/me/addresses/:index] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    return errorResponse(
      'Failed to remove address',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'ADDRESS_REMOVE_ERROR'
    );
  }
}
