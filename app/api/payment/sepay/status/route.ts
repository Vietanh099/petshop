/**
 * SePay Payment Status Check API
 *
 * GET /api/payment/sepay/status?orderNumber=ORD-20251112-0001
 *
 * Kiểm tra trạng thái thanh toán SePay của đơn hàng
 *
 * Query Parameters:
 * - orderNumber: string (required)
 *
 * Response:
 * {
 *   "success": true,
 *   "data": {
 *     "orderNumber": "ORD-20251112-0001",
 *     "invoiceNumber": "DHORD202511120001",
 *     "paymentStatus": "paid",
 *     "amount": 100000,
 *     "paidAt": "2025-11-12T10:00:00Z",
 *     "transactionId": "SEP123456"
 *   }
 * }
 */

import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Order from '@/lib/models/Order';
import { authenticate } from '@/lib/middleware/auth';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * GET /api/payment/sepay/status
 * Kiểm tra trạng thái thanh toán
 */
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    // Authenticate user
    const user = await authenticate(request);

    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const orderNumber = searchParams.get('orderNumber');

    if (!orderNumber) {
      return errorResponse(
        'Order number is required',
        HttpStatus.BAD_REQUEST,
        'MISSING_ORDER_NUMBER'
      );
    }

    // Tìm order
    const order = await Order.findOne({ orderNumber });

    if (!order) {
      return errorResponse(
        'Order not found',
        HttpStatus.NOT_FOUND,
        'ORDER_NOT_FOUND'
      );
    }

    // Kiểm tra quyền truy cập
    if (order.customer.toString() !== user.id && user.role !== 'admin') {
      return errorResponse(
        'You are not authorized to view this order',
        HttpStatus.FORBIDDEN,
        'FORBIDDEN'
      );
    }

    // Kiểm tra payment method
    if (order.payment.method !== 'sepay') {
      return errorResponse(
        'Payment method is not SePay',
        HttpStatus.BAD_REQUEST,
        'INVALID_PAYMENT_METHOD'
      );
    }

    console.log('[SePay Status] Checking payment status:', {
      orderNumber,
      paymentStatus: order.payment.status,
      invoiceNumber: order.payment.sepayData?.invoiceNumber,
    });

    // Trả về trạng thái
    return successResponse({
      orderNumber: order.orderNumber,
      invoiceNumber: order.payment.sepayData?.invoiceNumber,
      paymentStatus: order.payment.status,
      orderStatus: order.status,
      amount: order.pricing.total,
      paidAt: order.payment.paidAt,
      transactionId: order.payment.transactionId,
      webhookReceived: order.payment.sepayData?.webhookReceived,
    }, 'Payment status retrieved successfully', HttpStatus.OK);

  } catch (error: any) {
    console.error('[SePay Status] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    return errorResponse(
      'Failed to check payment status',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'STATUS_CHECK_ERROR'
    );
  }
}
