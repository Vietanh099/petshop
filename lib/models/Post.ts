/**
 * Post Model - Mongoose Schema
 *
 * Handles blog posts and articles
 * Features:
 * - Automatic slug generation
 * - SEO optimization
 * - Author tracking
 * - Category and tag system
 * - View count tracking
 * - Published/draft status
 */

import mongoose, { Schema, Document, Model } from 'mongoose';

// TypeScript Interface
export interface IPostSEO {
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
}

export interface IPost extends Document {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  author: mongoose.Types.ObjectId;
  featuredImage?: string;
  category: string;
  tags: string[];
  seo: IPostSEO;
  viewCount: number;
  isPublished: boolean;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;

  // Virtual properties
  readingTime?: number;
}

// SEO Sub-Schema
const PostSEOSchema = new Schema<IPostSEO>({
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

// Post Schema
const PostSchema = new Schema<IPost>(
  {
    title: {
      type: String,
      required: [true, 'Post title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [200, 'Title must not exceed 200 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    excerpt: {
      type: String,
      required: [true, 'Post excerpt is required'],
      trim: true,
      minlength: [20, 'Excerpt must be at least 20 characters'],
      maxlength: [500, 'Excerpt must not exceed 500 characters'],
    },
    content: {
      type: String,
      required: [true, 'Post content is required'],
      minlength: [100, 'Content must be at least 100 characters'],
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Author is required'],
    },
    featuredImage: {
      type: String,
      default: null,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      enum: {
        values: [
          'Kiến thức nuôi con',
          'Dinh dưỡng',
          'Sức khỏe',
          'Làm mẹ',
          'Sản phẩm',
          'Tin tức',
        ],
        message: '{VALUE} is not a valid category',
      },
    },
    tags: [{
      type: String,
      trim: true,
      lowercase: true,
    }],
    seo: {
      type: PostSEOSchema,
      default: {},
    },
    viewCount: {
      type: Number,
      default: 0,
      min: [0, 'View count cannot be negative'],
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
    publishedAt: {
      type: Date,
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

// Slug index (unique) - created above
// isPublished index - created above
// publishedAt index (descending) - for sorting
PostSchema.index({ publishedAt: -1 });

// Compound index for published posts sorted by date
PostSchema.index({ isPublished: 1, publishedAt: -1 });

// Text search index for title and content
PostSchema.index({ title: 'text', content: 'text', excerpt: 'text' }, {
  weights: {
    title: 10,
    excerpt: 5,
    content: 3,
  },
  name: 'PostTextIndex',
});

// Category index for filtering
PostSchema.index({ category: 1, isPublished: 1 });

// Tags index
PostSchema.index({ tags: 1 });

// ==================== PRE-SAVE MIDDLEWARE ====================

/**
 * Generate slug from title if not provided
 */
PostSchema.pre('save', function(next) {
  if (!this.slug || this.isModified('title')) {
    this.slug = this.title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    // Add random suffix for uniqueness
    const timestamp = Date.now().toString(36);
    this.slug = `${this.slug}-${timestamp}`;
  }
  next();
});

/**
 * Set publishedAt when publishing
 */
PostSchema.pre('save', function(next) {
  if (this.isModified('isPublished') && this.isPublished && !this.publishedAt) {
    this.publishedAt = new Date();
  }

  // Clear publishedAt if unpublishing
  if (this.isModified('isPublished') && !this.isPublished) {
    this.publishedAt = undefined;
  }

  next();
});

/**
 * Auto-generate SEO fields if not provided
 */
PostSchema.pre('save', function(next) {
  if (!this.seo.metaTitle) {
    this.seo.metaTitle = this.title.substring(0, 60);
  }

  if (!this.seo.metaDescription) {
    this.seo.metaDescription = this.excerpt.substring(0, 160);
  }

  // Auto-generate keywords from tags
  if (this.tags && this.tags.length > 0 && (!this.seo.keywords || this.seo.keywords.length === 0)) {
    this.seo.keywords = this.tags.slice(0, 5);
  }

  next();
});

// ==================== STATIC METHODS ====================

/**
 * Find published posts
 */
PostSchema.statics.findPublished = function(limit = 10) {
  return this.find({ isPublished: true })
    .sort({ publishedAt: -1 })
    .limit(limit)
    .populate('author', 'fullName avatar');
};

/**
 * Find post by slug
 */
PostSchema.statics.findBySlug = function(slug: string) {
  return this.findOne({ slug: slug.toLowerCase() })
    .populate('author', 'fullName avatar');
};

/**
 * Find posts by category
 */
PostSchema.statics.findByCategory = function(category: string, limit = 10) {
  return this.find({ category, isPublished: true })
    .sort({ publishedAt: -1 })
    .limit(limit)
    .populate('author', 'fullName avatar');
};

/**
 * Find posts by tag
 */
PostSchema.statics.findByTag = function(tag: string, limit = 10) {
  return this.find({ tags: tag.toLowerCase(), isPublished: true })
    .sort({ publishedAt: -1 })
    .limit(limit)
    .populate('author', 'fullName avatar');
};

/**
 * Search posts (full-text search)
 */
PostSchema.statics.searchPosts = function(query: string, limit = 10) {
  return this.find(
    {
      $text: { $search: query },
      isPublished: true,
    },
    { score: { $meta: 'textScore' } }
  )
    .sort({ score: { $meta: 'textScore' } })
    .limit(limit)
    .populate('author', 'fullName avatar');
};

/**
 * Get popular posts (by view count)
 */
PostSchema.statics.getPopular = function(limit = 5) {
  return this.find({ isPublished: true })
    .sort({ viewCount: -1 })
    .limit(limit)
    .populate('author', 'fullName avatar');
};

/**
 * Get related posts (same category or tags)
 */
PostSchema.statics.getRelated = async function(postId: mongoose.Types.ObjectId, limit = 3) {
  const post = await this.findById(postId);

  if (!post) return [];

  return this.find({
    _id: { $ne: postId },
    $or: [
      { category: post.category },
      { tags: { $in: post.tags } },
    ],
    isPublished: true,
  })
    .sort({ publishedAt: -1 })
    .limit(limit)
    .populate('author', 'fullName avatar');
};

// ==================== INSTANCE METHODS ====================

/**
 * Increment view count
 */
PostSchema.methods.incrementViews = async function() {
  this.viewCount += 1;
  await this.save({ validateBeforeSave: false });
  return this;
};

/**
 * Publish post
 */
PostSchema.methods.publish = async function() {
  this.isPublished = true;
  this.publishedAt = new Date();
  await this.save();
  return this;
};

/**
 * Unpublish post
 */
PostSchema.methods.unpublish = async function() {
  this.isPublished = false;
  this.publishedAt = undefined;
  await this.save();
  return this;
};

// ==================== VIRTUAL PROPERTIES ====================

/**
 * Calculate estimated reading time (words per minute: 200)
 */
PostSchema.virtual('readingTime').get(function() {
  if (!this.content) return 0;

  const words = this.content.trim().split(/\s+/).length;
  const minutes = Math.ceil(words / 200);
  return minutes;
});

/**
 * Check if post is recent (published within last 7 days)
 */
PostSchema.virtual('isRecent').get(function() {
  if (!this.publishedAt) return false;

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  return this.publishedAt > weekAgo;
});

// ==================== MODEL CREATION ====================

/**
 * Prevent model recompilation in Next.js hot reload
 */
const Post: Model<IPost> =
  mongoose.models.Post || mongoose.model<IPost>('Post', PostSchema);

export default Post;
