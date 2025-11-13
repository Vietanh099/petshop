/**
 * Review Model - Mongoose Schema
 *
 * Handles product reviews and ratings
 * Features:
 * - Verified purchase validation
 * - Rating system (1-5 stars)
 * - Image attachments
 * - Helpful votes
 * - Admin response capability
 * - Approval workflow
 */

import mongoose, { Schema, Document, Model } from 'mongoose';

// TypeScript Interface
export interface IAdminResponse {
  comment: string;
  respondedBy: mongoose.Types.ObjectId;
  respondedAt: Date;
}

export interface IReview extends Document {
  product: mongoose.Types.ObjectId;
  customer: mongoose.Types.ObjectId;
  order: mongoose.Types.ObjectId;
  rating: number;
  title?: string;
  comment: string;
  images?: string[];
  isVerifiedPurchase: boolean;
  helpful: mongoose.Types.ObjectId[];
  adminResponse?: IAdminResponse;
  isApproved: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;

  // Virtual properties
  helpfulCount?: number;
}

// Admin Response Sub-Schema
const AdminResponseSchema = new Schema<IAdminResponse>({
  comment: {
    type: String,
    required: [true, 'Response comment is required'],
    trim: true,
    minlength: [10, 'Response must be at least 10 characters'],
    maxlength: [1000, 'Response must not exceed 1000 characters'],
  },
  respondedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  respondedAt: {
    type: Date,
    default: Date.now,
  },
}, { _id: false });

// Review Schema
const ReviewSchema = new Schema<IReview>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product is required'],
      index: true,
    },
    customer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer is required'],
      index: true,
    },
    order: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      required: [true, 'Order is required for verified purchase'],
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    title: {
      type: String,
      trim: true,
      maxlength: [100, 'Title must not exceed 100 characters'],
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      trim: true,
      minlength: [10, 'Comment must be at least 10 characters'],
      maxlength: [2000, 'Comment must not exceed 2000 characters'],
    },
    images: [{
      type: String,
    }],
    isVerifiedPurchase: {
      type: Boolean,
      default: false,
    },
    helpful: [{
      type: Schema.Types.ObjectId,
      ref: 'User',
    }],
    adminResponse: {
      type: AdminResponseSchema,
      default: null,
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ==================== INDEXES ====================

// Compound index for approved reviews of a product
ReviewSchema.index({ product: 1, isApproved: 1, createdAt: -1 });

// Customer index for finding user's reviews
ReviewSchema.index({ customer: 1 });

// Compound index for one review per order-product combination
ReviewSchema.index({ order: 1, product: 1 }, { unique: true });

// ==================== PRE-SAVE MIDDLEWARE ====================

/**
 * Verify purchase before saving
 */
ReviewSchema.pre('save', async function(next) {
  if (this.isNew) {
    try {
      // Check if order exists and belongs to customer
      const order = await mongoose.model('Order').findOne({
        _id: this.order,
        customer: this.customer,
        status: 'delivered', // Only allow reviews for delivered orders
      });

      if (!order) {
        return next(new Error('Invalid order or order not delivered yet'));
      }

      // Check if product is in the order
      const productInOrder = order.items.some(
        (item: any) => item.product.toString() === this.product.toString()
      );

      if (!productInOrder) {
        return next(new Error('Product not found in this order'));
      }

      // Mark as verified purchase
      this.isVerifiedPurchase = true;

      next();
    } catch (error) {
      next(error as Error);
    }
  } else {
    next();
  }
});

/**
 * Update product rating when review is saved/updated
 */
ReviewSchema.post('save', async function() {
  try {
    const Product = mongoose.model('Product');

    // Calculate average rating for the product
    const stats = await mongoose.model('Review').aggregate([
      {
        $match: {
          product: this.product,
          isApproved: true,
          isActive: true,
        }
      },
      {
        $group: {
          _id: '$product',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        }
      }
    ]);

    if (stats.length > 0) {
      await Product.findByIdAndUpdate(this.product, {
        rating: Math.round(stats[0].avgRating * 10) / 10, // Round to 1 decimal
        reviewCount: stats[0].count,
      });
    }
  } catch (error) {
    console.error('Error updating product rating:', error);
  }
});

/**
 * Update product rating when review is deleted
 */
ReviewSchema.post('deleteOne', { document: true, query: false }, async function() {
  try {
    const Product = mongoose.model('Product');

    const stats = await mongoose.model('Review').aggregate([
      {
        $match: {
          product: this.product,
          isApproved: true,
          isActive: true,
        }
      },
      {
        $group: {
          _id: '$product',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        }
      }
    ]);

    if (stats.length > 0) {
      await Product.findByIdAndUpdate(this.product, {
        rating: Math.round(stats[0].avgRating * 10) / 10,
        reviewCount: stats[0].count,
      });
    } else {
      // No reviews left, reset to 0
      await Product.findByIdAndUpdate(this.product, {
        rating: 0,
        reviewCount: 0,
      });
    }
  } catch (error) {
    console.error('Error updating product rating after delete:', error);
  }
});

// ==================== STATIC METHODS ====================

/**
 * Find approved reviews for a product
 */
ReviewSchema.statics.findByProduct = function(productId: mongoose.Types.ObjectId, limit = 10) {
  return this.find({
    product: productId,
    isApproved: true,
    isActive: true,
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('customer', 'fullName avatar');
};

/**
 * Find customer's reviews
 */
ReviewSchema.statics.findByCustomer = function(customerId: mongoose.Types.ObjectId) {
  return this.find({ customer: customerId })
    .sort({ createdAt: -1 })
    .populate('product', 'name slug images');
};

/**
 * Find pending reviews (for admin approval)
 */
ReviewSchema.statics.findPending = function() {
  return this.find({ isApproved: false, isActive: true })
    .sort({ createdAt: 1 })
    .populate('customer', 'fullName email')
    .populate('product', 'name slug');
};

/**
 * Get review statistics for a product
 */
ReviewSchema.statics.getProductStats = async function(productId: mongoose.Types.ObjectId) {
  const stats = await this.aggregate([
    {
      $match: {
        product: productId,
        isApproved: true,
        isActive: true,
      }
    },
    {
      $group: {
        _id: null,
        totalReviews: { $sum: 1 },
        averageRating: { $avg: '$rating' },
        rating5: {
          $sum: { $cond: [{ $eq: ['$rating', 5] }, 1, 0] }
        },
        rating4: {
          $sum: { $cond: [{ $eq: ['$rating', 4] }, 1, 0] }
        },
        rating3: {
          $sum: { $cond: [{ $eq: ['$rating', 3] }, 1, 0] }
        },
        rating2: {
          $sum: { $cond: [{ $eq: ['$rating', 2] }, 1, 0] }
        },
        rating1: {
          $sum: { $cond: [{ $eq: ['$rating', 1] }, 1, 0] }
        },
      }
    }
  ]);

  return stats[0] || {
    totalReviews: 0,
    averageRating: 0,
    rating5: 0,
    rating4: 0,
    rating3: 0,
    rating2: 0,
    rating1: 0,
  };
};

// ==================== INSTANCE METHODS ====================

/**
 * Mark review as helpful by a user
 */
ReviewSchema.methods.markHelpful = async function(userId: mongoose.Types.ObjectId) {
  if (!this.helpful.includes(userId)) {
    this.helpful.push(userId);
    await this.save();
  }
  return this;
};

/**
 * Remove helpful mark
 */
ReviewSchema.methods.unmarkHelpful = async function(userId: mongoose.Types.ObjectId) {
  this.helpful = this.helpful.filter(
    (id: mongoose.Types.ObjectId) => id.toString() !== userId.toString()
  );
  await this.save();
  return this;
};

/**
 * Add admin response
 */
ReviewSchema.methods.addAdminResponse = async function(
  comment: string,
  adminId: mongoose.Types.ObjectId
) {
  this.adminResponse = {
    comment,
    respondedBy: adminId,
    respondedAt: new Date(),
  };
  await this.save();
  return this;
};

// ==================== VIRTUAL PROPERTIES ====================

/**
 * Get helpful count
 */
ReviewSchema.virtual('helpfulCount').get(function() {
  return this.helpful?.length || 0;
});

// ==================== MODEL CREATION ====================

/**
 * Prevent model recompilation in Next.js hot reload
 */
const Review: Model<IReview> =
  mongoose.models.Review || mongoose.model<IReview>('Review', ReviewSchema);

export default Review;
