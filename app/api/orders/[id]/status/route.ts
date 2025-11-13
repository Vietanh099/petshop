/**
 * Order Status Update API
 *
 * Endpoint:
 * - PATCH /api/orders/:id/status - Update order status
 */

import { NextRequest } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import Order from '@/lib/models/Order';
import { authenticate } from '@/lib/middleware/auth';
import { requireRoleLevel } from '@/lib/middleware/roleGuard';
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
 * PATCH /api/orders/:id/status - Update order status
 *
 * Authentication: Required
 * Authorization: Staff/Admin only
 *
 * Request Body:
 * {
 *   "status": "pending" | "confirmed" | "processing" | "shipping" | "delivered" | "cancelled",
 *   "note": string (optional)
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

    // Only staff/admin can update order status
    requireRoleLevel(user, 'staff');

    // Validation schema
    const updateStatusSchema = z.object({
      status: z.enum([
        'pending',
        'confirmed',
        'processing',
        'shipping',
        'delivered',
        'cancelled'
      ]),
      note: z.string().max(500).optional()
    });

    const body = await request.json();
    const validationResult = updateStatusSchema.safeParse(body);

    if (!validationResult.success) {
      return validationErrorResponse(validationResult.error);
    }

    const { status, note } = validationResult.data;

    // Find order
    const order = await Order.findById(id);

    if (!order) {
      return notFoundResponse('Order');
    }

    // Status labels in Vietnamese
    const statusLabels: Record<string, string> = {
      pending: 'Chờ xác nhận',
      confirmed: 'Đã xác nhận',
      processing: 'Đang xử lý',
      shipping: 'Đang giao',
      delivered: 'Đã giao',
      cancelled: 'Đã hủy'
    };

    // Validate status transitions
    const currentStatus = order.status;
    const validTransitions: Record<string, string[]> = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['processing', 'cancelled'],
      processing: ['shipping', 'cancelled'],
      shipping: ['delivered', 'cancelled'],
      delivered: [], // Cannot change from delivered
      cancelled: [] // Cannot change from cancelled
    };

    if (!validTransitions[currentStatus].includes(status)) {
      const currentLabel = statusLabels[currentStatus] || currentStatus;
      const requestedLabel = statusLabels[status] || status;
      const allowedLabels = validTransitions[currentStatus]
        .map(s => statusLabels[s] || s)
        .join(', ');

      let errorMessage: string;
      if (validTransitions[currentStatus].length === 0) {
        errorMessage = `Không thể thay đổi trạng thái đơn hàng từ "${currentLabel}". Đơn hàng đã ở trạng thái cuối cùng.`;
      } else {
        errorMessage = `Không thể chuyển trạng thái từ "${currentLabel}" sang "${requestedLabel}". Các trạng thái được phép: ${allowedLabels}.`;
      }

      return errorResponse(
        errorMessage,
        HttpStatus.BAD_REQUEST,
        'INVALID_STATUS_TRANSITION',
        {
          currentStatus,
          currentLabel,
          requestedStatus: status,
          requestedLabel,
          allowedTransitions: validTransitions[currentStatus],
          allowedLabels: validTransitions[currentStatus].map(s => statusLabels[s] || s)
        }
      );
    }

    // Update status
    order.status = status;

    // AUTO-UPDATE PAYMENT STATUS: COD + Delivered = Paid
    // Logic: Nếu đơn hàng COD được giao thành công, tự động đánh dấu đã thanh toán
    if (
      status === 'delivered' &&
      order.payment.method === 'cod' &&
      order.payment.status === 'pending'
    ) {
      order.payment.status = 'paid';
      order.payment.paidAt = new Date();
      console.log(`[Auto Payment] Order ${order.orderNumber} COD marked as paid on delivery`);
    }

    // Add note to status history if provided
    if (note) {
      // The pre-save middleware will handle adding to statusHistory
      // But we can add the note to the most recent entry after save
    }

    // Save order (triggers pre-save middleware)
    await order.save();

    // If note was provided, update the latest status history entry
    if (note && order.statusHistory.length > 0) {
      const latestHistory = order.statusHistory[order.statusHistory.length - 1];
      latestHistory.note = note;
      latestHistory.updatedBy = user.id as any;
      await order.save();
    }

    // Populate customer info
    await order.populate('customer', 'fullName email phone');

    // Format response - return full order object for frontend
    const orderObj = order.toObject({ virtuals: false });

    return successResponse({
      order: {
        id: orderObj._id,
        orderNumber: orderObj.orderNumber,
        customer: orderObj.customer,
        items: orderObj.items,
        totalItems: orderObj.totalItems,
        pricing: orderObj.pricing,
        shippingAddress: orderObj.shippingAddress,
        payment: orderObj.payment,
        status: orderObj.status,
        notes: orderObj.notes,
        createdAt: orderObj.createdAt,
        updatedAt: orderObj.updatedAt,
        statusHistory: orderObj.statusHistory,
        updatedBy: {
          id: user.id,
          name: user.fullName,
          role: user.role
        }
      }
    }, `Order status updated to "${status}" successfully`);

  } catch (error: any) {
    console.error('[PATCH /api/orders/:id/status] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    if (error.name === 'AuthorizationError') {
      return forbiddenResponse();
    }

    return errorResponse(
      'Failed to update order status',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'ORDER_STATUS_UPDATE_ERROR'
    );
  }
}
