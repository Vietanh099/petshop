/**
 * SePay Client - Khởi tạo và cấu hình SePay SDK
 *
 * Sử dụng sepay-pg-node SDK để tích hợp thanh toán SePay
 *
 * @example
 * ```ts
 * import { sePayClient } from '@/lib/sepay/sepay-client';
 *
 * const checkoutData = sePayClient.checkout.initOneTimePaymentFields({
 *   operation: 'PURCHASE',
 *   order_invoice_number: 'DH123456',
 *   order_amount: 100000,
 *   currency: 'VND',
 *   ...
 * });
 * ```
 */

import { SePayPgClient } from 'sepay-pg-node';
import crypto from 'crypto';
import type { SePayConfig, SePayCheckoutFields } from './sepay-types';

/**
 * Cấu hình SePay từ environment variables
 */
const SEPAY_CONFIG: SePayConfig = {
  merchantId: process.env.NEXT_PUBLIC_SEPAY_MERCHANT_ID || '',
  secretKey: process.env.SEPAY_SECRET_KEY || '',
  env: (process.env.SEPAY_ENV as 'sandbox' | 'production') || 'sandbox',
  apiEndpoint: process.env.SEPAY_API_ENDPOINT || 'https://pgapi-sandbox.sepay.vn/v1',
  checkoutEndpoint: process.env.SEPAY_CHECKOUT_ENDPOINT || 'https://pay-sandbox.sepay.vn/v1/checkout/init',
};

/**
 * Validate cấu hình SePay
 */
function validateConfig(config: SePayConfig): void {
  if (!config.merchantId) {
    throw new Error('NEXT_PUBLIC_SEPAY_MERCHANT_ID is not configured');
  }
  if (!config.secretKey) {
    throw new Error('SEPAY_SECRET_KEY is not configured');
  }

  console.log('[SePay] Configuration loaded:', {
    merchantId: config.merchantId.substring(0, 10) + '...',
    env: config.env,
    apiEndpoint: config.apiEndpoint,
  });
}

// Validate config khi khởi tạo
if (process.env.NODE_ENV !== 'test') {
  try {
    validateConfig(SEPAY_CONFIG);
  } catch (error) {
    console.error('[SePay] Configuration error:', error);
  }
}

/**
 * Khởi tạo SePay Client
 */
export const sePayClient = new SePayPgClient({
  env: SEPAY_CONFIG.env,
  merchant_id: SEPAY_CONFIG.merchantId,
  secret_key: SEPAY_CONFIG.secretKey,
});

/**
 * Utility: Verify webhook signature
 *
 * @param payload - Webhook payload
 * @param signature - Signature từ header x-sepay-signature
 * @returns true nếu signature hợp lệ
 */
export function verifyWebhookSignature(
  payload: any,
  signature: string | undefined
): boolean {
  if (!signature) {
    console.warn('[SePay] No signature provided in webhook');
    return true; // Cho phép webhook không có signature (tuỳ cấu hình SePay)
  }

  try {
    const payloadString = JSON.stringify(payload);
    const expectedSignature = crypto
      .createHmac('sha256', SEPAY_CONFIG.secretKey)
      .update(payloadString)
      .digest('hex');

    const isValid = crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );

    if (!isValid) {
      console.error('[SePay] Invalid webhook signature');
    }

    return isValid;
  } catch (error) {
    console.error('[SePay] Error verifying signature:', error);
    return false;
  }
}

/**
 * Utility: Tạo invoice number theo format
 * Format: DH + timestamp hoặc DH + orderNumber
 */
export function generateInvoiceNumber(orderNumber?: string): string {
  if (orderNumber) {
    return `DH${orderNumber.replace(/[^a-zA-Z0-9]/g, '')}`;
  }
  return `DH${Date.now()}`;
}

/**
 * Utility: Generate HTML form for SePay checkout
 *
 * Since sepay-pg-node SDK doesn't provide generateHtmlForm method,
 * we need to manually create the form with signed fields.
 *
 * @param checkoutFields - Signed checkout fields from initOneTimePaymentFields()
 * @param checkoutUrl - SePay checkout endpoint URL
 * @returns HTML form string that auto-submits to SePay
 */
export function generateSepayHtmlForm(
  checkoutFields: Record<string, any>,
  checkoutUrl: string
): string {
  // Create form inputs for all fields
  const inputsHtml = Object.entries(checkoutFields)
    .filter(([_, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => {
      const escapedValue = String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

      return `<input type="hidden" name="${key}" value="${escapedValue}" />`;
    })
    .join('\n    ');

  // Generate complete HTML form with auto-submit
  const formHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Redirecting to SePay...</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      margin: 0;
      background-color: #f5f5f5;
    }
    .loader {
      text-align: center;
    }
    .spinner {
      border: 4px solid #f3f3f3;
      border-top: 4px solid #3498db;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      animation: spin 1s linear infinite;
      margin: 0 auto 20px;
    }
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  </style>
</head>
<body>
  <div class="loader">
    <div class="spinner"></div>
    <p>Đang chuyển hướng đến trang thanh toán SePay...</p>
    <p><small>Vui lòng không đóng trang này.</small></p>
  </div>

  <form id="sepayForm" action="${checkoutUrl}" method="POST">
    ${inputsHtml}
  </form>

  <script>
    // Auto-submit form after a brief delay
    setTimeout(function() {
      document.getElementById('sepayForm').submit();
    }, 500);
  </script>
</body>
</html>
`;

  return formHtml;
}

/**
 * Export config để sử dụng ở nơi khác
 */
export { SEPAY_CONFIG };
