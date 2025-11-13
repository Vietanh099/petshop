/**
 * Cart Model - Mongoose Schema
 *
 * Handles persistent shopping carts (optional)
 * Features:
 * - User cart (for logged-in users)
 * - Guest cart (session-based)
 * - Auto-expiration (TTL)
 * - Cart item management
 */

import mongoose, { Schema, Document, Model } from 'mongoose';

// TypeScript Interface
export interface ICartItem {
  product: mongoose.Types.ObjectId;
  quantity: number;
  addedAt: Date;
}

export interface ICart extends Document {
  user?: mongoose.Types.ObjectId;
  sessionId?: string;
  items: ICartItem[];
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;

  // Virtual properties
  totalItems?: number;
}

// Cart Item Sub-Schema
const CartItemSchema = new Schema<ICartItem>({
  product: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'Product is required'],
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1'],
    max: [999, 'Quantity cannot exceed 999'],
  },
  addedAt: {
    type: Date,
    default: Date.now,
  },
}, { _id: false });

// Cart Schema
const CartSchema = new Schema<ICart>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      // Index created below with unique constraint
      sparse: true, // Allow null but unique if set
    },
    sessionId: {
      type: String,
      // Index created below with unique constraint
      sparse: true,
    },
    items: {
      type: [CartItemSchema],
      default: [],
    },
    expiresAt: {
      type: Date,
      default: () => {
        const date = new Date();
        date.setDate(date.getDate() + 30); // Expire after 30 days
        return date;
      },
      // TTL index created below
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ==================== INDEXES ====================

// user index (sparse) - created above
// sessionId index (sparse) - created above

// TTL index - auto-delete expired carts
CartSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Ensure one cart per user (unique)
CartSchema.index({ user: 1 }, { unique: true, sparse: true });

// Ensure one cart per session (unique)
CartSchema.index({ sessionId: 1 }, { unique: true, sparse: true });

// ==================== PRE-SAVE MIDDLEWARE ====================

/**
 * Ensure either user or sessionId is set (not both, not neither)
 */
CartSchema.pre('save', function(next) {
  const hasUser = !!this.user;
  const hasSession = !!this.sessionId;

  if (hasUser && hasSession) {
    return next(new Error('Cart cannot have both user and sessionId'));
  }

  if (!hasUser && !hasSession) {
    return next(new Error('Cart must have either user or sessionId'));
  }

  next();
});

/**
 * Remove duplicate products (keep latest)
 */
CartSchema.pre('save', function(next) {
  if (this.isModified('items')) {
    const productMap = new Map();

    // Keep only the last occurrence of each product
    this.items.forEach(item => {
      const productId = item.product.toString();

      if (productMap.has(productId)) {
        // Sum quantities if duplicate
        const existing = productMap.get(productId);
        existing.quantity += item.quantity;
        existing.addedAt = item.addedAt; // Keep latest addedAt
        productMap.set(productId, existing);
      } else {
        productMap.set(productId, item);
      }
    });

    this.items = Array.from(productMap.values());
  }

  next();
});

/**
 * Extend expiration when cart is modified
 */
CartSchema.pre('save', function(next) {
  if (this.isModified('items') && this.items.length > 0) {
    const newExpiry = new Date();
    newExpiry.setDate(newExpiry.getDate() + 30);
    this.expiresAt = newExpiry;
  }

  next();
});

// ==================== STATIC METHODS ====================

/**
 * Find cart by user
 */
CartSchema.statics.findByUser = function(userId: mongoose.Types.ObjectId) {
  return this.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'name price images stock isActive',
  });
};

/**
 * Find cart by session ID
 */
CartSchema.statics.findBySession = function(sessionId: string) {
  return this.findOne({ sessionId }).populate({
    path: 'items.product',
    select: 'name price images stock isActive',
  });
};

/**
 * Create or get user cart
 */
CartSchema.statics.getOrCreateUserCart = async function(userId: mongoose.Types.ObjectId) {
  let cart = await this.findOne({ user: userId });

  if (!cart) {
    cart = await this.create({
      user: userId,
      items: [],
    });
  }

  await cart.populate({
    path: 'items.product',
    select: 'name price images stock isActive',
  });

  return cart;
};

/**
 * Create or get guest cart
 */
CartSchema.statics.getOrCreateGuestCart = async function(sessionId: string) {
  let cart = await this.findOne({ sessionId });

  if (!cart) {
    cart = await this.create({
      sessionId,
      items: [],
    });
  }

  await cart.populate({
    path: 'items.product',
    select: 'name price images stock isActive',
  });

  return cart;
};

/**
 * Merge guest cart into user cart (after login)
 */
CartSchema.statics.mergeGuestCart = async function(
  userId: mongoose.Types.ObjectId,
  sessionId: string
) {
  const userCart = await this.getOrCreateUserCart(userId);
  const guestCart = await this.findOne({ sessionId });

  if (!guestCart || guestCart.items.length === 0) {
    return userCart;
  }

  // Merge items
  guestCart.items.forEach(guestItem => {
    const existingItem = userCart.items.find(
      item => item.product.toString() === guestItem.product.toString()
    );

    if (existingItem) {
      // Sum quantities
      existingItem.quantity += guestItem.quantity;
    } else {
      // Add new item
      userCart.items.push(guestItem);
    }
  });

  await userCart.save();

  // Delete guest cart
  await guestCart.deleteOne();

  return userCart;
};

/**
 * Clean up expired carts manually (TTL index should handle this automatically)
 */
CartSchema.statics.cleanupExpired = async function() {
  const result = await this.deleteMany({
    expiresAt: { $lt: new Date() },
  });

  return result.deletedCount;
};

// ==================== INSTANCE METHODS ====================

/**
 * Add item to cart
 */
CartSchema.methods.addItem = async function(
  productId: mongoose.Types.ObjectId,
  quantity: number = 1
) {
  const existingItem = this.items.find(
    (item: ICartItem) => item.product.toString() === productId.toString()
  );

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    this.items.push({
      product: productId,
      quantity,
      addedAt: new Date(),
    });
  }

  await this.save();
  await this.populate({
    path: 'items.product',
    select: 'name price images stock isActive',
  });

  return this;
};

/**
 * Update item quantity
 */
CartSchema.methods.updateItem = async function(
  productId: mongoose.Types.ObjectId,
  quantity: number
) {
  const item = this.items.find(
    (item: ICartItem) => item.product.toString() === productId.toString()
  );

  if (!item) {
    throw new Error('Product not found in cart');
  }

  if (quantity <= 0) {
    // Remove item if quantity is 0 or negative
    return this.removeItem(productId);
  }

  item.quantity = quantity;
  await this.save();
  await this.populate({
    path: 'items.product',
    select: 'name price images stock isActive',
  });

  return this;
};

/**
 * Remove item from cart
 */
CartSchema.methods.removeItem = async function(productId: mongoose.Types.ObjectId) {
  this.items = this.items.filter(
    (item: ICartItem) => item.product.toString() !== productId.toString()
  );

  await this.save();
  await this.populate({
    path: 'items.product',
    select: 'name price images stock isActive',
  });

  return this;
};

/**
 * Clear cart
 */
CartSchema.methods.clear = async function() {
  this.items = [];
  await this.save();
  return this;
};

// ==================== VIRTUAL PROPERTIES ====================

/**
 * Get total number of items in cart
 */
CartSchema.virtual('totalItems').get(function() {
  return this.items?.reduce((total: number, item: ICartItem) => total + item.quantity, 0) || 0;
});

/**
 * Check if cart is expired
 */
CartSchema.virtual('isExpired').get(function() {
  return this.expiresAt < new Date();
});

/**
 * Check if cart is empty
 */
CartSchema.virtual('isEmpty').get(function() {
  return this.items.length === 0;
});

// ==================== MODEL CREATION ====================

/**
 * Prevent model recompilation in Next.js hot reload
 */
const Cart: Model<ICart> =
  mongoose.models.Cart || mongoose.model<ICart>('Cart', CartSchema);

export default Cart;
