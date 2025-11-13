/**
 * SePay Payment Initialization API
 *
 * POST /api/payment/sepay/init
 *
 * Khởi tạo thanh toán SePay cho đơn hàng
 *
 * Request Body:
 * {
 *   "orderId": string (MongoDB ObjectId của order)
 * }
 *
 * Response:
 * {
 *   "success": true,
 *   "data": {
 *     "checkoutUrl": string,
 *     "invoiceNumber": string,
 *     "formHtml": string
 *   }
 * }
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import Order from '@/lib/models/Order';
import { authenticate } from '@/lib/middleware/auth';
import { sePayClient, generateInvoiceNumber, SEPAY_CONFIG, generateSepayHtmlForm } from '@/lib/sepay/sepay-client';
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  unauthorizedResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';
import type { SePayCheckoutFields } from '@/lib/sepay/sepay-types';

/**
 * POST /api/payment/sepay/init
 * Khởi tạo thanh toán SePay
 */
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    // Authenticate user
    const user = await authenticate(request);

    // Validation schema
    const initPaymentSchema = z.object({
      orderId: z.string().min(1, 'Order ID is required'),
    });

    const body = await request.json();
    const validationResult = initPaymentSchema.safeParse(body);

    if (!validationResult.success) {
      return validationErrorResponse(validationResult.error);
    }

    const { orderId } = validationResult.data;

    // Lấy thông tin đơn hàng
    const order = await Order.findById(orderId).populate('customer', 'fullName email phone');

    if (!order) {
      return errorResponse(
        'Order not found',
        HttpStatus.NOT_FOUND,
        'ORDER_NOT_FOUND'
      );
    }

    // Kiểm tra quyền: chỉ customer của order hoặc admin mới được khởi tạo thanh toán
    if (order.customer._id.toString() !== user.id && user.role !== 'admin') {
      return errorResponse(
        'You are not authorized to initiate payment for this order',
        HttpStatus.FORBIDDEN,
        'FORBIDDEN'
      );
    }

    // Kiểm tra payment method phải là sepay
    if (order.payment.method !== 'sepay') {
      return errorResponse(
        'Payment method is not SePay',
        HttpStatus.BAD_REQUEST,
        'INVALID_PAYMENT_METHOD'
      );
    }

    // Kiểm tra order chưa thanh toán
    if (order.payment.status === 'paid') {
      return errorResponse(
        'Order has already been paid',
        HttpStatus.BAD_REQUEST,
        'ORDER_ALREADY_PAID'
      );
    }

    // Tạo invoice number cho SePay
    const invoiceNumber = generateInvoiceNumber(order.orderNumber);

    console.log('[SePay Init] Creating payment for order:', {
      orderId: order._id,
      orderNumber: order.orderNumber,
      invoiceNumber,
      amount: order.pricing.total,
      customer: order.customer.email,
    });

    // Tạo checkout fields
    const checkoutFields: SePayCheckoutFields = {
      operation: 'PURCHASE',
      order_invoice_number: invoiceNumber,
      order_amount: order.pricing.total,
      currency: 'VND',
      order_description: `Thanh toan don hang ${order.orderNumber} - Pet Shop`,
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?orderNumber=${order.orderNumber}`,
      error_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/error?orderNumber=${order.orderNumber}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout?orderNumber=${order.orderNumber}`,
      customer_email: order.customer.email,
      customer_phone: order.customer.phone || undefined,
      customer_name: order.customer.fullName,
    };

    // Generate signed checkout fields using SePay SDK
    const signedFields = sePayClient.checkout.initOneTimePaymentFields(checkoutFields);

    // Debug: Log the checkout endpoint being used
    console.log('[SePay Init] Using checkout endpoint:', SEPAY_CONFIG.checkoutEndpoint);
    console.log('[SePay Init] Environment:', process.env.SEPAY_ENV);
    console.log('[SePay Init] ENV Endpoint:', process.env.SEPAY_CHECKOUT_ENDPOINT);

    // Generate HTML form using our custom utility (SDK doesn't provide this method)
    const formHtml = generateSepayHtmlForm(signedFields, SEPAY_CONFIG.checkoutEndpoint);

    // Cập nhật order với thông tin SePay
    order.payment.sepayData = {
      invoiceNumber,
      checkoutUrl: SEPAY_CONFIG.checkoutEndpoint || '',
    };
    await order.save();

    console.log('[SePay Init] Payment initialized successfully:', {
      invoiceNumber,
      orderNumber: order.orderNumber,
    });

    return successResponse({
      checkoutUrl: SEPAY_CONFIG.checkoutEndpoint,
      invoiceNumber,
      formHtml,
      orderNumber: order.orderNumber,
      amount: order.pricing.total,
    }, 'Payment initialized successfully', HttpStatus.OK);

  } catch (error: any) {
    console.error('[SePay Init] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    const isDev = process.env.NODE_ENV !== 'production';
    const errorMessage = isDev
      ? `Failed to initialize payment: ${error.message}`
      : 'Failed to initialize payment';

    return errorResponse(
      errorMessage,
      HttpStatus.INTERNAL_SERVER_ERROR,
      'PAYMENT_INIT_ERROR'
    );
  }
}
