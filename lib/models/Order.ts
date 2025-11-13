/**
 * Order Model - Mongoose Schema
 *
 * Handles customer orders and order management
 * Features:
 * - Auto-generated order numbers
 * - Embedded order items (snapshot of products at purchase time)
 * - Complete shipping and payment information
 * - Order status tracking with history
 * - Admin notes and customer notes
 */

import mongoose, { Schema, Document, Model } from 'mongoose';

// TypeScript Interfaces
export interface IOrderItem {
  product: mongoose.Types.ObjectId;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface IShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  ward: string;
  district: string;
  city: string;
}

export interface IPricing {
  subtotal: number;
  shippingFee: number;
  discount: number;
  tax: number;
  total: number;
}

export interface IPayment {
  method: 'cod' | 'bank_transfer' | 'momo' | 'zalopay' | 'vnpay' | 'sepay';
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  transactionId?: string;
  paidAt?: Date;
  sepayData?: {
    invoiceNumber?: string;
    checkoutUrl?: string;
    webhookReceived?: Date;
  };
}

export interface ITracking {
  carrier?: string;
  trackingNumber?: string;
}

export interface IStatusHistory {
  status: string;
  timestamp: Date;
  note?: string;
  updatedBy?: mongoose.Types.ObjectId;
}

export interface IOrder extends Document {
  orderNumber: string;
  customer: mongoose.Types.ObjectId;
  items: IOrderItem[];
  shippingAddress: IShippingAddress;
  pricing: IPricing;
  payment: IPayment;
  status: 'pending' | 'confirmed' | 'processing' | 'shipping' | 'delivered' | 'cancelled';
  notes?: string;
  adminNotes?: string;
  tracking: ITracking;
  statusHistory: IStatusHistory[];
  createdAt: Date;
  updatedAt: Date;
  deliveredAt?: Date;
  cancelledAt?: Date;

  // Virtual properties
  totalItems?: number;
  isPaid?: boolean;
  isDelivered?: boolean;
}

// Sub-Schemas
const OrderItemSchema = new Schema<IOrderItem>({
  product: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: [0, 'Price must be positive'],
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1'],
  },
  image: {
    type: String,
    required: [true, 'Product image is required'],
  },
}, { _id: false });

const ShippingAddressSchema = new Schema<IShippingAddress>({
  fullName: {
    type: String,
    required: [true, 'Recipient name is required'],
    trim: true,
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true,
  },
  ward: {
    type: String,
    required: [true, 'Ward is required'],
    trim: true,
  },
  district: {
    type: String,
    required: [true, 'District is required'],
    trim: true,
  },
  city: {
    type: String,
    required: [true, 'City is required'],
    trim: true,
  },
}, { _id: false });

const PricingSchema = new Schema<IPricing>({
  subtotal: {
    type: Number,
    required: [true, 'Subtotal is required'],
    min: [0, 'Subtotal must be positive'],
  },
  shippingFee: {
    type: Number,
    default: 0,
    min: [0, 'Shipping fee must be positive'],
  },
  discount: {
    type: Number,
    default: 0,
    min: [0, 'Discount must be positive'],
  },
  tax: {
    type: Number,
    default: 0,
    min: [0, 'Tax must be positive'],
  },
  total: {
    type: Number,
    required: [true, 'Total is required'],
    min: [0, 'Total must be positive'],
  },
}, { _id: false });

const PaymentSchema = new Schema<IPayment>({
  method: {
    type: String,
    enum: {
      values: ['cod', 'bank_transfer', 'momo', 'zalopay', 'vnpay', 'sepay'],
      message: '{VALUE} is not a valid payment method',
    },
    required: [true, 'Payment method is required'],
  },
  status: {
    type: String,
    enum: {
      values: ['pending', 'paid', 'failed', 'refunded'],
      message: '{VALUE} is not a valid payment status',
    },
    default: 'pending',
    index: true,
  },
  transactionId: {
    type: String,
    trim: true,
  },
  paidAt: {
    type: Date,
  },
  sepayData: {
    invoiceNumber: String,
    checkoutUrl: String,
    webhookReceived: Date,
  },
}, { _id: false });

const TrackingSchema = new Schema<ITracking>({
  carrier: {
    type: String,
    trim: true,
  },
  trackingNumber: {
    type: String,
    trim: true,
  },
}, { _id: false });

const StatusHistorySchema = new Schema<IStatusHistory>({
  status: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  note: {
    type: String,
    trim: true,
  },
  updatedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
  },
}, { _id: false });

// Order Schema
const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      unique: true,
      required: false, // Auto-generated by pre-save middleware
      index: true,
    },
    customer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer is required'],
      // Index created by compound index below: { customer: 1, createdAt: -1 }
    },
    items: {
      type: [OrderItemSchema],
      validate: {
        validator: function(items: IOrderItem[]) {
          return items && items.length > 0;
        },
        message: 'Order must contain at least one item',
      },
    },
    shippingAddress: {
      type: ShippingAddressSchema,
      required: [true, 'Shipping address is required'],
    },
    pricing: {
      type: PricingSchema,
      required: [true, 'Pricing information is required'],
    },
    payment: {
      type: PaymentSchema,
      required: [true, 'Payment information is required'],
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'confirmed', 'processing', 'shipping', 'delivered', 'cancelled'],
        message: '{VALUE} is not a valid order status',
      },
      default: 'pending',
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes must not exceed 1000 characters'],
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Admin notes must not exceed 1000 characters'],
    },
    tracking: {
      type: TrackingSchema,
      default: {},
    },
    statusHistory: {
      type: [StatusHistorySchema],
      default: [],
    },
    deliveredAt: {
      type: Date,
    },
    cancelledAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ==================== INDEXES ====================

// orderNumber index (unique) - created above
// customer index - created above
// status index - created above
// payment.status index - created in sub-schema

// createdAt index for sorting
OrderSchema.index({ createdAt: -1 });

// Compound index for customer's orders sorted by date
OrderSchema.index({ customer: 1, createdAt: -1 });

// Compound index for active orders
OrderSchema.index({ status: 1, createdAt: -1 });

// ==================== PRE-SAVE MIDDLEWARE ====================

/**
 * Generate order number if not provided
 * Format: ORD-YYYYMMDD-XXXX
 */
OrderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}${month}${day}`;

    // Find the last order of the day
    const lastOrder = await mongoose.model('Order')
      .findOne({
        orderNumber: new RegExp(`^ORD-${dateStr}-`)
      })
      .sort({ orderNumber: -1 })
      .select('orderNumber')
      .lean();

    let sequence = 1;
    if (lastOrder) {
      const lastSequence = parseInt(lastOrder.orderNumber.split('-')[2]);
      sequence = lastSequence + 1;
    }

    const sequenceStr = String(sequence).padStart(4, '0');
    this.orderNumber = `ORD-${dateStr}-${sequenceStr}`;
  }
  next();
});

/**
 * Initialize status history on creation
 */
OrderSchema.pre('save', function(next) {
  if (this.isNew) {
    this.statusHistory.push({
      status: this.status,
      timestamp: new Date(),
      note: 'Order created',
    });
  }
  next();
});

/**
 * Track status changes
 */
OrderSchema.pre('save', function(next) {
  if (!this.isNew && this.isModified('status')) {
    this.statusHistory.push({
      status: this.status,
      timestamp: new Date(),
    });

    // Auto-set delivered/cancelled dates
    if (this.status === 'delivered' && !this.deliveredAt) {
      this.deliveredAt = new Date();
    }
    if (this.status === 'cancelled' && !this.cancelledAt) {
      this.cancelledAt = new Date();
    }
  }
  next();
});

/**
 * Validate pricing calculation
 */
OrderSchema.pre('save', function(next) {
  const calculatedTotal =
    this.pricing.subtotal +
    this.pricing.shippingFee +
    this.pricing.tax -
    this.pricing.discount;

  // Allow small floating point differences
  if (Math.abs(calculatedTotal - this.pricing.total) > 0.01) {
    return next(new Error('Total price calculation mismatch'));
  }

  next();
});

// ==================== STATIC METHODS ====================

/**
 * Find orders by customer
 */
OrderSchema.statics.findByCustomer = function(customerId: mongoose.Types.ObjectId) {
  return this.find({ customer: customerId })
    .sort({ createdAt: -1 })
    .populate('customer', 'fullName email phone');
};

/**
 * Find orders by status
 */
OrderSchema.statics.findByStatus = function(status: string) {
  return this.find({ status })
    .sort({ createdAt: -1 })
    .populate('customer', 'fullName email phone');
};

/**
 * Find pending orders
 */
OrderSchema.statics.findPending = function() {
  return this.find({ status: 'pending' })
    .sort({ createdAt: 1 })
    .populate('customer', 'fullName email phone');
};

/**
 * Find order by order number
 */
OrderSchema.statics.findByOrderNumber = function(orderNumber: string) {
  return this.findOne({ orderNumber })
    .populate('customer', 'fullName email phone avatar');
};

/**
 * Get order statistics
 */
OrderSchema.statics.getStatistics = async function(startDate?: Date, endDate?: Date) {
  const match: any = {};

  if (startDate || endDate) {
    match.createdAt = {};
    if (startDate) match.createdAt.$gte = startDate;
    if (endDate) match.createdAt.$lte = endDate;
  }

  const stats = await this.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: '$pricing.total' },
        averageOrderValue: { $avg: '$pricing.total' },
        pendingOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
        },
        deliveredOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
        },
        cancelledOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
        },
      }
    }
  ]);

  return stats[0] || {
    totalOrders: 0,
    totalRevenue: 0,
    averageOrderValue: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0,
  };
};

// ==================== VIRTUAL PROPERTIES ====================

/**
 * Total items in order
 */
OrderSchema.virtual('totalItems').get(function() {
  return this.items?.reduce((total, item) => total + item.quantity, 0) || 0;
});

/**
 * Check if order is paid
 */
OrderSchema.virtual('isPaid').get(function() {
  return this.payment.status === 'paid';
});

/**
 * Check if order is delivered
 */
OrderSchema.virtual('isDelivered').get(function() {
  return this.status === 'delivered';
});

/**
 * Full shipping address string
 */
OrderSchema.virtual('fullShippingAddress').get(function() {
  const addr = this.shippingAddress;
  return `${addr.address}, ${addr.ward}, ${addr.district}, ${addr.city}`;
});

// ==================== MODEL CREATION ====================

/**
 * Prevent model recompilation in Next.js hot reload
 */
const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);

export default Order;
