/**
 * Product Model - Mongoose Schema
 *
 * Handles all product information for the e-commerce system
 * Features:
 * - Multi-image support
 * - SEO optimization
 * - Inventory tracking
 * - Rating and review integration
 * - Category relationships
 * - Full-text search capabilities
 */

import mongoose, { Schema, Document, Model } from 'mongoose';

// TypeScript Interfaces
export interface IProductImage {
  url: string;
  alt?: string;
  isPrimary: boolean;
}

export interface IProductDimensions {
  length: number;
  width: number;
  height: number;
}

export interface IProductSEO {
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  price: number;
  originalPrice?: number;
  discount?: number;

  category: mongoose.Types.ObjectId;
  ageGroup: string;
  brand: string;
  origin: string;

  images: IProductImage[];
  stock: number;
  sku?: string;
  weight?: number;
  dimensions?: IProductDimensions;

  rating: number;
  reviewCount: number;

  featured: boolean;
  isActive: boolean;

  seo: IProductSEO;

  createdAt: Date;
  updatedAt: Date;

  // Virtual properties
  discountedPrice?: number;
  isInStock?: boolean;
  primaryImage?: IProductImage;
}

// Sub-Schemas
const ProductImageSchema = new Schema<IProductImage>({
  url: {
    type: String,
    required: [true, 'Image URL is required'],
  },
  alt: {
    type: String,
    trim: true,
  },
  isPrimary: {
    type: Boolean,
    default: false,
  },
}, { _id: false });

const ProductDimensionsSchema = new Schema<IProductDimensions>({
  length: {
    type: Number,
    required: true,
    min: [0, 'Length must be positive'],
  },
  width: {
    type: Number,
    required: true,
    min: [0, 'Width must be positive'],
  },
  height: {
    type: Number,
    required: true,
    min: [0, 'Height must be positive'],
  },
}, { _id: false });

const ProductSEOSchema = new Schema<IProductSEO>({
  metaTitle: {
    type: String,
    trim: true,
    maxlength: [60, 'Meta title should not exceed 60 characters'],
  },
  metaDescription: {
    type: String,
    trim: true,
    maxlength: [160, 'Meta description should not exceed 160 characters'],
  },
  keywords: [{
    type: String,
    trim: true,
  }],
}, { _id: false });

// Product Schema
const ProductSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: [3, 'Product name must be at least 3 characters'],
      maxlength: [200, 'Product name must not exceed 200 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: [500, 'Short description must not exceed 500 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be positive'],
      index: true,
    },
    originalPrice: {
      type: Number,
      min: [0, 'Original price must be positive'],
    },
    discount: {
      type: Number,
      min: [0, 'Discount cannot be negative'],
      max: [100, 'Discount cannot exceed 100%'],
      default: 0,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
      index: true,
    },
    ageGroup: {
      type: String,
      required: [true, 'Age group is required'],
      enum: {
        values: ['0-6', '6-12', '1-3', '3+', 'all'],
        message: '{VALUE} is not a valid age group',
      },
    },
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
      index: true,
    },
    origin: {
      type: String,
      required: [true, 'Origin is required'],
      trim: true,
    },
    images: {
      type: [ProductImageSchema],
      validate: {
        validator: function(images: IProductImage[]) {
          return images && images.length > 0;
        },
        message: 'At least one product image is required',
      },
    },
    stock: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
      index: true,
    },
    sku: {
      type: String,
      unique: true,
      sparse: true, // Allow null but unique if set
      trim: true,
      uppercase: true,
    },
    weight: {
      type: Number,
      min: [0, 'Weight must be positive'],
    },
    dimensions: {
      type: ProductDimensionsSchema,
      default: null,
    },
    rating: {
      type: Number,
      default: 0,
      min: [0, 'Rating cannot be negative'],
      max: [5, 'Rating cannot exceed 5'],
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: [0, 'Review count cannot be negative'],
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    seo: {
      type: ProductSEOSchema,
      default: {},
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ==================== INDEXES ====================

// Slug index (unique) - automatically created
// Price index - created above
// Stock index - created above
// Brand index - created above
// Category index - created above
// Featured index - created above
// isActive index - created above

// Compound index for active products by category and price
ProductSchema.index({ category: 1, isActive: 1, price: 1 });

// Compound index for featured active products
ProductSchema.index({ featured: 1, isActive: 1 });

// Text search index for product name and description
ProductSchema.index({ name: 'text', description: 'text' }, {
  weights: {
    name: 10,
    description: 5,
  },
  name: 'ProductTextIndex',
});

// Index for low stock alerts
ProductSchema.index({ stock: 1, isActive: 1 });

// ==================== PRE-SAVE MIDDLEWARE ====================

/**
 * Generate slug from product name if not provided
 */
ProductSchema.pre('save', function(next) {
  if (!this.slug || this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    // Add random suffix if slug exists
    const timestamp = Date.now().toString(36);
    this.slug = `${this.slug}-${timestamp}`;
  }
  next();
});

/**
 * Ensure only one primary image
 */
ProductSchema.pre('save', function(next) {
  if (this.isModified('images')) {
    const primaryImages = this.images.filter(img => img.isPrimary);

    if (primaryImages.length === 0 && this.images.length > 0) {
      // Set first image as primary if none selected
      this.images[0].isPrimary = true;
    } else if (primaryImages.length > 1) {
      // Keep only first primary, unset others
      let foundPrimary = false;
      this.images.forEach(img => {
        if (img.isPrimary) {
          if (foundPrimary) {
            img.isPrimary = false;
          }
          foundPrimary = true;
        }
      });
    }
  }
  next();
});

/**
 * Calculate original price from price and discount if not set
 */
ProductSchema.pre('save', function(next) {
  if (this.discount && this.discount > 0 && !this.originalPrice) {
    // Calculate original price from discounted price
    this.originalPrice = Math.round(this.price / (1 - this.discount / 100));
  }
  next();
});

/**
 * Auto-generate SEO fields if not provided
 */
ProductSchema.pre('save', function(next) {
  if (!this.seo.metaTitle) {
    this.seo.metaTitle = this.name.substring(0, 60);
  }

  if (!this.seo.metaDescription && this.shortDescription) {
    this.seo.metaDescription = this.shortDescription.substring(0, 160);
  } else if (!this.seo.metaDescription) {
    this.seo.metaDescription = this.description.substring(0, 160);
  }

  next();
});

// ==================== STATIC METHODS ====================

/**
 * Find active products
 */
ProductSchema.statics.findActive = function() {
  return this.find({ isActive: true });
};

/**
 * Find featured products
 */
ProductSchema.statics.findFeatured = function(limit = 4) {
  return this.find({ featured: true, isActive: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('category');
};

/**
 * Find products by category
 */
ProductSchema.statics.findByCategory = function(categoryId: mongoose.Types.ObjectId) {
  return this.find({ category: categoryId, isActive: true });
};

/**
 * Find product by slug
 */
ProductSchema.statics.findBySlug = function(slug: string) {
  return this.findOne({ slug: slug.toLowerCase() })
    .populate('category');
};

/**
 * Search products (full-text search)
 */
ProductSchema.statics.searchProducts = function(query: string, options: any = {}) {
  const { limit = 20, skip = 0, category, minPrice, maxPrice, ageGroup, brand } = options;

  const filter: any = {
    $text: { $search: query },
    isActive: true,
  };

  if (category) filter.category = category;
  if (minPrice !== undefined) filter.price = { $gte: minPrice };
  if (maxPrice !== undefined) filter.price = { ...filter.price, $lte: maxPrice };
  if (ageGroup) filter.ageGroup = ageGroup;
  if (brand) filter.brand = brand;

  return this.find(filter, { score: { $meta: 'textScore' } })
    .sort({ score: { $meta: 'textScore' } })
    .limit(limit)
    .skip(skip)
    .populate('category');
};

/**
 * Find low stock products (for admin alerts)
 */
ProductSchema.statics.findLowStock = function(threshold = 10) {
  return this.find({ stock: { $lte: threshold }, isActive: true })
    .sort({ stock: 1 });
};

/**
 * Get products with filters (admin)
 */
ProductSchema.statics.getFiltered = function(filters: any = {}) {
  const query: any = {};

  if (filters.category) query.category = filters.category;
  if (filters.brand) query.brand = filters.brand;
  if (filters.ageGroup) query.ageGroup = filters.ageGroup;
  if (filters.featured !== undefined) query.featured = filters.featured;
  if (filters.isActive !== undefined) query.isActive = filters.isActive;

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    query.price = {};
    if (filters.minPrice !== undefined) query.price.$gte = filters.minPrice;
    if (filters.maxPrice !== undefined) query.price.$lte = filters.maxPrice;
  }

  return this.find(query).populate('category');
};

// ==================== VIRTUAL PROPERTIES ====================

/**
 * Calculate discounted price
 */
ProductSchema.virtual('discountedPrice').get(function() {
  if (this.discount && this.discount > 0 && this.originalPrice) {
    return Math.round(this.originalPrice * (1 - this.discount / 100));
  }
  return this.price;
});

/**
 * Check if product is in stock
 */
ProductSchema.virtual('isInStock').get(function() {
  return this.stock > 0;
});

/**
 * Get primary image
 */
ProductSchema.virtual('primaryImage').get(function() {
  return this.images?.find(img => img.isPrimary) || this.images?.[0];
});

/**
 * Virtual populate for reviews
 */
ProductSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'product',
  options: { sort: { createdAt: -1 } },
});

// ==================== MODEL CREATION ====================

/**
 * Prevent model recompilation in Next.js hot reload
 */
const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);

export default Product;
