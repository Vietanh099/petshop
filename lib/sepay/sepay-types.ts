/**
 * SePay TypeScript Interfaces
 *
 * Định nghĩa các types cho SePay integration
 */

export interface SePayConfig {
  merchantId: string;
  secretKey: string;
  env: 'sandbox' | 'production';
  apiEndpoint?: string;
  checkoutEndpoint?: string;
}

export interface SePayCheckoutFields {
  operation: 'PURCHASE';
  order_invoice_number: string;
  order_amount: number;
  currency: 'VND';
  order_description: string;
  success_url: string;
  error_url: string;
  cancel_url: string;
  customer_email?: string;
  customer_phone?: string;
  customer_name?: string;
}

export interface SePayInitResponse {
  success: boolean;
  data?: {
    checkoutUrl: string;
    invoiceNumber: string;
    formHtml?: string;
  };
  error?: string;
  message?: string;
}

export interface SePayWebhookPayload {
  notification_type: 'ORDER_PAID' | 'ORDER_FAILED' | 'TRANSACTION_VOID';
  order?: {
    order_invoice_number: string;
    order_amount: number;
    order_description?: string;
  };
  transaction?: {
    id: number | string;
    amount: number;
    description?: string;
    bank_code?: string;
    account_number?: string;
  };
  timestamp: string;
  signature?: string;
}

export interface SePayWebhookResponse {
  success: boolean;
  message: string;
  data?: any;
}

export interface SePayOrderStatus {
  success: boolean;
  data?: {
    invoiceNumber: string;
    status: 'pending' | 'paid' | 'failed' | 'cancelled';
    amount: number;
    paidAt?: Date;
    transactionId?: string;
  };
  error?: string;
}
