/**
 * SePay Webhook Handler (IPN)
 *
 * POST /api/payment/sepay/webhook
 *
 * Nhận thông báo từ SePay khi có giao dịch thành công/thất bại
 *
 * Webhook Payload:
 * {
 *   "notification_type": "ORDER_PAID" | "ORDER_FAILED" | "TRANSACTION_VOID",
 *   "order": {
 *     "order_invoice_number": "DH123456",
 *     "order_amount": 100000
 *   },
 *   "transaction": {
 *     "id": 12345,
 *     "amount": 100000
 *   },
 *   "timestamp": "2025-11-12T10:00:00Z"
 * }
 *
 * IMPORTANT:
 * - Webhook URL phải là HTTPS
 * - Luôn trả về HTTP 200 để SePay không retry
 * - Xử lý idempotent (tránh xử lý trùng lặp)
 */

import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Order from '@/lib/models/Order';
import { verifyWebhookSignature } from '@/lib/sepay/sepay-client';
import type { SePayWebhookPayload } from '@/lib/sepay/sepay-types';

/**
 * POST /api/payment/sepay/webhook
 * Nhận webhook từ SePay
 */
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    // Parse webhook payload
    const payload: SePayWebhookPayload = await request.json();

    console.log('[SePay Webhook] Received:', {
      type: payload.notification_type,
      invoice: payload.order?.order_invoice_number,
      amount: payload.order?.order_amount,
      timestamp: payload.timestamp,
    });

    // Verify signature (tuỳ chọn)
    const signature = request.headers.get('x-sepay-signature');
    // const isValidSignature = verifyWebhookSignature(payload, signature || undefined);
    // if (!isValidSignature) {
    //   console.error('[SePay Webhook] Invalid signature');
    //   // Vẫn trả 200 để SePay không retry
    //   return NextResponse.json({ success: true, message: 'Invalid signature' }, { status: 200 });
    // }

    // Validate payload
    if (!payload.order?.order_invoice_number) {
      console.error('[SePay Webhook] Missing invoice number');
      return NextResponse.json({ success: true, message: 'Missing invoice number' }, { status: 200 });
    }

    const invoiceNumber = payload.order.order_invoice_number;
    const notificationType = payload.notification_type;

    // Tìm order theo SePay invoice number
    const order = await Order.findOne({
      'payment.sepayData.invoiceNumber': invoiceNumber,
    });

    if (!order) {
      console.error('[SePay Webhook] Order not found for invoice:', invoiceNumber);
      // Vẫn trả 200 để SePay không retry
      return NextResponse.json({ success: true, message: 'Order not found' }, { status: 200 });
    }

    console.log('[SePay Webhook] Order found:', {
      orderId: order._id,
      orderNumber: order.orderNumber,
      currentPaymentStatus: order.payment.status,
    });

    // Xử lý theo notification_type
    switch (notificationType) {
      case 'ORDER_PAID':
        // Kiểm tra idempotent: nếu đã paid rồi thì không xử lý nữa
        if (order.payment.status === 'paid') {
          console.log('[SePay Webhook] Order already paid, skipping update');
          return NextResponse.json({ success: true, message: 'Order already paid' }, { status: 200 });
        }

        // Cập nhật payment status
        order.payment.status = 'paid';
        order.payment.transactionId = payload.transaction?.id?.toString();
        order.payment.paidAt = new Date();
        if (order.payment.sepayData) {
          order.payment.sepayData.webhookReceived = new Date();
        }

        // Cập nhật order status
        if (order.status === 'pending') {
          order.status = 'confirmed';
        }

        await order.save();

        console.log('[SePay Webhook] ✅ Order paid successfully:', {
          orderNumber: order.orderNumber,
          invoiceNumber,
          transactionId: payload.transaction?.id,
          amount: payload.order.order_amount,
        });

        // TODO: Gửi email xác nhận thanh toán
        // TODO: Gửi thông báo Telegram/SMS
        // TODO: Trigger business logic khác (cập nhật inventory, etc.)

        break;

      case 'ORDER_FAILED':
        order.payment.status = 'failed';
        if (order.payment.sepayData) {
          order.payment.sepayData.webhookReceived = new Date();
        }
        await order.save();

        console.log('[SePay Webhook] ❌ Order payment failed:', {
          orderNumber: order.orderNumber,
          invoiceNumber,
        });

        // TODO: Gửi email thông báo thanh toán thất bại

        break;

      case 'TRANSACTION_VOID':
        order.payment.status = 'refunded';
        if (order.payment.sepayData) {
          order.payment.sepayData.webhookReceived = new Date();
        }
        order.status = 'cancelled';
        await order.save();

        console.log('[SePay Webhook] 🔄 Transaction voided:', {
          orderNumber: order.orderNumber,
          invoiceNumber,
        });

        // TODO: Xử lý hoàn tiền, cập nhật inventory

        break;

      default:
        console.warn('[SePay Webhook] Unknown notification type:', notificationType);
    }

    // Luôn trả về 200 OK để SePay biết webhook đã được nhận
    return NextResponse.json({
      success: true,
      message: 'Webhook processed successfully',
    }, { status: 200 });

  } catch (error: any) {
    console.error('[SePay Webhook] Error processing webhook:', error);

    // Vẫn trả về 200 để SePay không retry
    // Lưu error vào log để debug sau
    return NextResponse.json({
      success: true,
      message: 'Webhook received (error processing)',
      error: process.env.NODE_ENV !== 'production' ? error.message : undefined,
    }, { status: 200 });
  }
}

/**
 * GET /api/payment/sepay/webhook
 * Để test webhook endpoint có hoạt động không
 */
export async function GET(request: NextRequest) {
  return NextResponse.json({
    success: true,
    message: 'SePay webhook endpoint is active',
    endpoint: '/api/payment/sepay/webhook',
    method: 'POST',
  }, { status: 200 });
}
