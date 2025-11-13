/**
 * Cancel Order API
 *
 * Endpoint:
 * - POST /api/orders/:id/cancel - Cancel an order
 */

import { NextRequest } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import Order from '@/lib/models/Order';
import Product from '@/lib/models/Product';
import { authenticate } from '@/lib/middleware/auth';
import { hasRole } from '@/lib/middleware/roleGuard';
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * POST /api/orders/:id/cancel - Cancel an order
 *
 * Authentication: Required
 * Authorization:
 * - Customer: Can cancel own orders if status is 'pending' or 'confirmed'
 * - Admin/Staff: Can cancel any order (except 'delivered')
 *
 * Request Body:
 * {
 *   "reason": string
 * }
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const user = await authenticate(request);
    const { id } = await params;

    // Validation schema
    const cancelOrderSchema = z.object({
      reason: z.string().min(5, 'Cancellation reason must be at least 5 characters').max(500)
    });

    const body = await request.json();
    const validationResult = cancelOrderSchema.safeParse(body);

    if (!validationResult.success) {
      return validationErrorResponse(validationResult.error);
    }

    const { reason } = validationResult.data;

    // Find order
    const order = await Order.findById(id)
      .populate('customer', 'fullName email phone');

    if (!order) {
      return notFoundResponse('Order');
    }

    // Check if order already cancelled or delivered
    if (order.status === 'cancelled') {
      return errorResponse(
        'Order is already cancelled',
        HttpStatus.BAD_REQUEST,
        'ORDER_ALREADY_CANCELLED'
      );
    }

    if (order.status === 'delivered') {
      return errorResponse(
        'Cannot cancel delivered order. Please contact support for returns.',
        HttpStatus.BAD_REQUEST,
        'ORDER_ALREADY_DELIVERED'
      );
    }

    // Authorization check
    const isAdmin = hasRole(user, ['admin', 'staff']);
    const isOwner = order.customer._id.toString() === user.id;

    if (!isAdmin && !isOwner) {
      return forbiddenResponse();
    }

    // Customer restrictions
    if (!isAdmin) {
      // Customers can only cancel 'pending' or 'confirmed' orders
      if (!['pending', 'confirmed'].includes(order.status)) {
        return errorResponse(
          `Cannot cancel order in "${order.status}" status. Please contact support.`,
          HttpStatus.BAD_REQUEST,
          'INVALID_STATUS_FOR_CANCELLATION',
          { currentStatus: order.status }
        );
      }
    }

    // Restore product stock
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product) {
        product.stock += item.quantity;
        await product.save();

        console.log(`[ORDER CANCEL] Restored ${item.quantity} units of "${item.name}" (Stock: ${product.stock})`);
      }
    }

    // Update order status to cancelled
    order.status = 'cancelled';

    // Add cancellation note to admin notes
    const cancellationNote = `Order cancelled by ${isAdmin ? user.role : 'customer'}: ${user.fullName}\nReason: ${reason}`;
    order.adminNotes = order.adminNotes
      ? `${order.adminNotes}\n\n${cancellationNote}`
      : cancellationNote;

    // Save order (triggers pre-save middleware for status history)
    await order.save();

    // If payment was made, mark for refund
    if (order.payment.status === 'paid') {
      // In a real system, initiate refund process here
      console.log(`[ORDER CANCEL] Order ${order.orderNumber} requires refund processing`);
    }

    // Format response
    const orderObj = order.toObject({ virtuals: false });

    return successResponse({
      order: {
        id: orderObj._id,
        orderNumber: orderObj.orderNumber,
        status: orderObj.status,
        cancelledAt: orderObj.cancelledAt,
        cancellationReason: reason,
        cancelledBy: {
          id: user.id,
          name: user.fullName,
          role: user.role
        },
        refundRequired: order.payment.status === 'paid',
        stockRestored: true
      }
    }, 'Order cancelled successfully');

  } catch (error: any) {
    console.error('[POST /api/orders/:id/cancel] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    if (error.name === 'AuthorizationError') {
      return forbiddenResponse();
    }

    return errorResponse(
      'Failed to cancel order',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'ORDER_CANCELLATION_ERROR'
    );
  }
}
