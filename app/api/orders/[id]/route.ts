/**
 * Order Detail & Update API
 *
 * Endpoints:
 * - GET   /api/orders/:id - Get order details
 * - PATCH /api/orders/:id - Update order (admin/staff only)
 */

import { NextRequest } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import Order from '@/lib/models/Order';
import { authenticate } from '@/lib/middleware/auth';
import { hasRole, requireResourceAccess, requireAdmin } from '@/lib/middleware/roleGuard';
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
 * GET /api/orders/:id - Get order details
 *
 * Authentication: Required
 * Authorization: Customer can only view own orders, Admin/Staff can view all
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const user = await authenticate(request);
    const { id } = await params;

    // Find order
    const order = await Order.findById(id)
      .populate('customer', 'fullName email phone avatar');

    if (!order) {
      return notFoundResponse('Order');
    }

    // Check authorization
    // Customer can only view their own orders
    // Admin/Staff can view all orders
    if (!hasRole(user, ['admin', 'staff'])) {
      if (order.customer._id.toString() !== user.id) {
        return forbiddenResponse();
      }
    }

    // Format response - disable virtuals to avoid errors
    const orderObj = order.toObject({ virtuals: false });

    // Manually calculate virtual properties
    const addr = orderObj.shippingAddress;
    const fullShippingAddress = addr
      ? `${addr.address}, ${addr.ward}, ${addr.district}, ${addr.city}`
      : '';

    return successResponse({
      order: {
        id: orderObj._id,
        orderNumber: orderObj.orderNumber,
        customer: orderObj.customer,
        items: orderObj.items.map((item: any) => {
          // Ensure image fallback
          const imageUrl = item.image && item.image.trim() !== ''
            ? item.image
            : '/placeholder.svg';

          return {
            ...item,
            image: imageUrl
          };
        }),
        totalItems: orderObj.items.reduce((sum: number, item: any) => sum + item.quantity, 0),
        shippingAddress: orderObj.shippingAddress,
        pricing: orderObj.pricing,
        payment: orderObj.payment,
        status: orderObj.status,
        notes: orderObj.notes,
        adminNotes: hasRole(user, ['admin', 'staff']) ? orderObj.adminNotes : undefined,
        tracking: orderObj.tracking,
        statusHistory: orderObj.statusHistory,
        createdAt: orderObj.createdAt,
        updatedAt: orderObj.updatedAt,
        deliveredAt: orderObj.deliveredAt,
        cancelledAt: orderObj.cancelledAt,
        isPaid: orderObj.payment.status === 'paid',
        isDelivered: orderObj.status === 'delivered',
        fullShippingAddress: fullShippingAddress
      }
    }, 'Order retrieved successfully');

  } catch (error: any) {
    console.error('[GET /api/orders/:id] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    if (error.name === 'AuthorizationError') {
      return forbiddenResponse();
    }

    return errorResponse(
      'Failed to retrieve order',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'ORDER_RETRIEVAL_ERROR'
    );
  }
}

/**
 * PATCH /api/orders/:id - Update order
 *
 * Authentication: Required
 * Authorization: Admin/Staff only
 *
 * Request Body (all optional):
 * {
 *   "status": "pending" | "confirmed" | "processing" | "shipping" | "delivered" | "cancelled",
 *   "paymentStatus": "pending" | "paid" | "failed" | "refunded",
 *   "adminNotes": string,
 *   "tracking": {
 *     "carrier": string,
 *     "trackingNumber": string
 *   }
 * }
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const user = await authenticate(request);
    const { id } = await params;

    // Only admin/staff can update orders
    requireAdmin(user);

    // Validation schema
    const updateOrderSchema = z.object({
      status: z.enum(['pending', 'confirmed', 'processing', 'shipping', 'delivered', 'cancelled']).optional(),
      paymentStatus: z.enum(['pending', 'paid', 'failed', 'refunded']).optional(),
      adminNotes: z.string().max(1000).optional(),
      tracking: z.object({
        carrier: z.string().max(100).optional(),
        trackingNumber: z.string().max(100).optional()
      }).optional()
    });

    const body = await request.json();
    const validationResult = updateOrderSchema.safeParse(body);

    if (!validationResult.success) {
      return validationErrorResponse(validationResult.error);
    }

    const updates = validationResult.data;

    // Find order
    const order = await Order.findById(id);

    if (!order) {
      return notFoundResponse('Order');
    }

    // Update fields
    if (updates.status) {
      order.status = updates.status;
      // Status history is automatically tracked by pre-save middleware
    }

    if (updates.paymentStatus) {
      order.payment.status = updates.paymentStatus;

      // Set paidAt timestamp when payment is marked as paid
      if (updates.paymentStatus === 'paid' && !order.payment.paidAt) {
        order.payment.paidAt = new Date();
      }
    }

    if (updates.adminNotes !== undefined) {
      order.adminNotes = updates.adminNotes;
    }

    if (updates.tracking) {
      if (updates.tracking.carrier !== undefined) {
        order.tracking.carrier = updates.tracking.carrier;
      }
      if (updates.tracking.trackingNumber !== undefined) {
        order.tracking.trackingNumber = updates.tracking.trackingNumber;
      }
    }

    // Save order (triggers pre-save middleware for status history)
    await order.save();

    // Populate customer info
    await order.populate('customer', 'fullName email phone');

    // Format response - disable virtuals
    const orderObj = order.toObject({ virtuals: false });

    return successResponse({
      order: {
        id: orderObj._id,
        orderNumber: orderObj.orderNumber,
        customer: orderObj.customer,
        items: orderObj.items.map((item: any) => {
          // Ensure image fallback
          const imageUrl = item.image && item.image.trim() !== ''
            ? item.image
            : '/placeholder.svg';

          return {
            ...item,
            image: imageUrl
          };
        }),
        totalItems: orderObj.items.reduce((sum: number, item: any) => sum + item.quantity, 0),
        shippingAddress: orderObj.shippingAddress,
        pricing: orderObj.pricing,
        payment: orderObj.payment,
        status: orderObj.status,
        notes: orderObj.notes,
        adminNotes: orderObj.adminNotes,
        tracking: orderObj.tracking,
        statusHistory: orderObj.statusHistory,
        updatedAt: orderObj.updatedAt,
        isPaid: orderObj.payment.status === 'paid',
        isDelivered: orderObj.status === 'delivered'
      }
    }, 'Order updated successfully');

  } catch (error: any) {
    console.error('[PATCH /api/orders/:id] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    if (error.name === 'AuthorizationError') {
      return forbiddenResponse();
    }

    return errorResponse(
      'Failed to update order',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'ORDER_UPDATE_ERROR'
    );
  }
}
