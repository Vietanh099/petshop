/**
 * Category Model - Mongoose Schema
 *
 * Handles product categories and subcategories
 * Features:
 * - Automatic slug generation from name
 * - Parent-child category relationships
 * - Display order management
 * - Active/inactive status
 */

import mongoose, { Schema, Document, Model } from 'mongoose';

// TypeScript Interface
export interface ICategory extends Document {
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parentCategory?: mongoose.Types.ObjectId;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;

  // Virtual properties
  subcategories?: ICategory[];
}

// Category Schema
const CategorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
      minlength: [2, 'Category name must be at least 2 characters'],
      maxlength: [100, 'Category name must not exceed 100 characters'],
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
      trim: true,
      maxlength: [500, 'Description must not exceed 500 characters'],
    },
    image: {
      type: String,
      default: null,
    },
    parentCategory: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    order: {
      type: Number,
      default: 0,
      min: [0, 'Order cannot be negative'],
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ==================== INDEXES ====================

// Slug index (unique) - automatically created by unique: true
// isActive index - created above
// Order index for sorting
CategorySchema.index({ order: 1 });
// Compound index for active categories sorted by order
CategorySchema.index({ isActive: 1, order: 1 });
// Parent category index for finding subcategories
CategorySchema.index({ parentCategory: 1 });

// ==================== PRE-SAVE MIDDLEWARE ====================

/**
 * Generate slug from name if not provided
 */
CategorySchema.pre('save', function(next) {
  if (!this.slug || this.isModified('name')) {
    // Generate slug from name
    this.slug = this.name
      .toLowerCase()
      .normalize('NFD') // Normalize Vietnamese characters
      .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single
      .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
  }
  next();
});

/**
 * Prevent circular parent-child relationships
 */
CategorySchema.pre('save', async function(next) {
  if (this.isModified('parentCategory') && this.parentCategory) {
    // Check if parent exists
    const parent = await mongoose.model('Category').findById(this.parentCategory);

    if (!parent) {
      return next(new Error('Parent category does not exist'));
    }

    // Prevent setting itself as parent
    if (this.parentCategory.toString() === this._id?.toString()) {
      return next(new Error('Category cannot be its own parent'));
    }

    // Prevent circular relationship (parent's parent cannot be this category)
    if (parent.parentCategory?.toString() === this._id?.toString()) {
      return next(new Error('Circular parent-child relationship detected'));
    }
  }
  next();
});

// ==================== PRE-DELETE MIDDLEWARE ====================

/**
 * Handle deletion of category with subcategories
 */
CategorySchema.pre('deleteOne', { document: true, query: false }, async function(next) {
  try {
    // Find all subcategories
    const subcategories = await mongoose.model('Category').find({
      parentCategory: this._id
    });

    // Option 1: Prevent deletion if has subcategories
    if (subcategories.length > 0) {
      return next(new Error('Cannot delete category with subcategories. Delete or reassign subcategories first.'));
    }

    // Option 2: Auto-delete subcategories (uncomment if preferred)
    // await mongoose.model('Category').deleteMany({ parentCategory: this._id });

    // Option 3: Set subcategories' parent to null (uncomment if preferred)
    // await mongoose.model('Category').updateMany(
    //   { parentCategory: this._id },
    //   { $set: { parentCategory: null } }
    // );

    next();
  } catch (error) {
    next(error as Error);
  }
});

// ==================== STATIC METHODS ====================

/**
 * Find all active categories
 */
CategorySchema.statics.findActive = function() {
  return this.find({ isActive: true }).sort({ order: 1 });
};

/**
 * Find top-level categories (no parent)
 */
CategorySchema.statics.findTopLevel = function() {
  return this.find({ parentCategory: null, isActive: true }).sort({ order: 1 });
};

/**
 * Find category by slug
 */
CategorySchema.statics.findBySlug = function(slug: string) {
  return this.findOne({ slug: slug.toLowerCase() });
};

/**
 * Find subcategories of a parent
 */
CategorySchema.statics.findSubcategories = function(parentId: mongoose.Types.ObjectId) {
  return this.find({ parentCategory: parentId, isActive: true }).sort({ order: 1 });
};

/**
 * Get category tree (hierarchical structure)
 */
CategorySchema.statics.getCategoryTree = async function() {
  const categories = await this.find({ isActive: true }).sort({ order: 1 }).lean();

  // Build tree structure
  const categoryMap = new Map();
  const tree: any[] = [];

  // First pass: create map
  categories.forEach(cat => {
    categoryMap.set(cat._id.toString(), { ...cat, children: [] });
  });

  // Second pass: build tree
  categories.forEach(cat => {
    const category = categoryMap.get(cat._id.toString());
    if (cat.parentCategory) {
      const parent = categoryMap.get(cat.parentCategory.toString());
      if (parent) {
        parent.children.push(category);
      } else {
        tree.push(category); // Parent not found, add to root
      }
    } else {
      tree.push(category); // Top-level category
    }
  });

  return tree;
};

// ==================== VIRTUAL PROPERTIES ====================

/**
 * Virtual populate for subcategories
 */
CategorySchema.virtual('subcategories', {
  ref: 'Category',
  localField: '_id',
  foreignField: 'parentCategory',
  options: { sort: { order: 1 } },
});

/**
 * Virtual populate for products in this category
 */
CategorySchema.virtual('products', {
  ref: 'Product',
  localField: '_id',
  foreignField: 'category',
});

/**
 * Get product count in category
 */
CategorySchema.virtual('productCount', {
  ref: 'Product',
  localField: '_id',
  foreignField: 'category',
  count: true,
});

/**
 * Check if category is top-level
 */
CategorySchema.virtual('isTopLevel').get(function() {
  return !this.parentCategory;
});

// ==================== MODEL CREATION ====================

/**
 * Prevent model recompilation in Next.js hot reload
 */
const Category: Model<ICategory> =
  mongoose.models.Category || mongoose.model<ICategory>('Category', CategorySchema);

export default Category;
