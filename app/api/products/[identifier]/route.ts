/**
 * Product API Routes (Unified)
 *
 * GET /api/products/[identifier] - Get product by slug or ID (Public)
 * PUT /api/products/[identifier] - Update product by ID (Admin/Staff only)
 * DELETE /api/products/[identifier] - Delete product by ID (Admin only)
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import Product from '@/lib/models/Product';
import Category from '@/lib/models/Category';
import { authenticate } from '@/lib/middleware/auth';
import { requireStaff, requireAdmin } from '@/lib/middleware/roleGuard';
import { successResponse, errorResponse, notFoundResponse, validationErrorResponse } from '@/lib/utils/apiResponse';

interface RouteParams {
  params: {
    identifier: string;
  };
}

// Helper function to check if identifier is a MongoDB ObjectID
function isMongoId(id: string): boolean {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

// ==================== GET /api/products/[identifier] ====================

/**
 * Get product by slug or ID with related products and reviews
 * Public endpoint - no authentication required
 */
export async function GET(
  request: NextRequest,
  context: RouteParams
) {
  try {
    // Await params if it's a Promise (Next.js 15+)
    const params = await Promise.resolve(context.params);
    const { identifier } = await params;

    await dbConnect();

    // Determine if identifier is ID or slug
    const query = isMongoId(identifier)
      ? { _id: identifier, isActive: true }
      : { slug: identifier, isActive: true };

    // Find product
    const product = await Product.findOne(query)
      .populate({
        path: 'category',
        select: 'name slug parentCategory',
        populate: {
          path: 'parentCategory',
          select: 'name slug',
        },
      });

    if (!product) {
      return notFoundResponse('Product');
    }

    // Get related products (same category, exclude current product)
    const relatedProducts = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      isActive: true,
    })
      .select('name slug price originalPrice discount images rating reviewCount stock')
      .sort({ featured: -1, rating: -1 })
      .limit(6)
      .lean();

    // Get recent reviews (top 5)
    const Review = (await import('@/lib/models/Review')).default;
    const reviews = await Review.find({
      product: product._id,
      isApproved: true,
    })
      .populate({
        path: 'customer',
        select: 'fullName avatar',
      })
      .select('rating comment isVerifiedPurchase helpful adminResponse createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    // Format reviews
    const formattedReviews = reviews.map((review: any) => ({
      id: review._id,
      customer: {
        name: review.customer?.fullName || 'Khách hàng',
        avatar: review.customer?.avatar,
      },
      rating: review.rating,
      comment: review.comment,
      isVerifiedPurchase: review.isVerifiedPurchase,
      helpfulCount: review.helpful?.length || 0,
      adminResponse: review.adminResponse,
      createdAt: review.createdAt,
    }));

    // Return full product details
    return successResponse(
      {
        product: {
          id: product._id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: product.price,
          originalPrice: product.originalPrice,
          discount: product.discount,
          category: product.category,
          productType: product.productType,
          petInfo: product.petInfo,
          suitableFor: product.suitableFor,
          brand: product.brand,
          images: product.images,
          stock: product.stock,
          sku: product.sku,
          dimensions: product.dimensions,
          rating: product.rating,
          reviewCount: product.reviewCount,
          featured: product.featured,
          seo: product.seo,
          createdAt: product.createdAt,
          updatedAt: product.updatedAt,
        },
        relatedProducts: relatedProducts.map((p: any) => ({
          id: p._id,
          name: p.name,
          slug: p.slug,
          price: p.price,
          originalPrice: p.originalPrice,
          discount: p.discount,
          images: p.images,
          rating: p.rating,
          reviewCount: p.reviewCount,
          stock: p.stock,
        })),
        recentReviews: formattedReviews,
      },
      'Product retrieved successfully',
      200
    );

  } catch (error) {
    console.error('Get product error:', error);

    return errorResponse(
      'Failed to retrieve product',
      500,
      'GET_PRODUCT_ERROR'
    );
  }
}

// ==================== PUT /api/products/[identifier] ====================

const ProductImageSchema = z.object({
  url: z.string().min(1, 'Image URL is required').refine(
    (val) => val.startsWith('http://') || val.startsWith('https://') || val.startsWith('/'),
    { message: 'Image URL must be a valid path (http://, https://, or /)' }
  ),
  alt: z.string().optional(),
  isPrimary: z.boolean().default(false),
});

const ProductDimensionsSchema = z.object({
  weight: z.number().positive().optional(),
  length: z.number().positive().optional(),
  width: z.number().positive().optional(),
  height: z.number().positive().optional(),
});

const ProductSEOSchema = z.object({
  metaTitle: z.string().max(60).optional(),
  metaDescription: z.string().max(160).optional(),
  keywords: z.array(z.string()).optional(),
});

const PetInfoSchema = z.object({
  species: z.enum(['dog', 'cat', 'bird', 'hamster', 'rabbit', 'fish', 'reptile', 'other']),
  breed: z.string().optional(),
  age: z.string().optional(),
  gender: z.enum(['male', 'female']).optional(),
  color: z.string().optional(),
  size: z.enum(['small', 'medium', 'large']).optional(),
  weight: z.number().positive().optional(),
  healthStatus: z.string().optional(),
  vaccinated: z.boolean().optional(),
  certifications: z.array(z.string()).optional(),
  temperament: z.string().optional(),
  specialNeeds: z.string().optional(),
});

const SuitableForSchema = z.object({
  species: z.array(z.enum(['dog', 'cat', 'bird', 'hamster', 'rabbit', 'fish', 'reptile', 'all'])),
  petSize: z.array(z.enum(['small', 'medium', 'large', 'all'])).optional(),
  petAge: z.array(z.enum(['puppy', 'kitten', 'junior', 'adult', 'senior', 'all'])).optional(),
});

const UpdateProductSchema = z.object({
  name: z.string().min(2).max(200).trim().optional(),
  description: z.string().min(10).optional(),
  price: z.number().positive().optional(),
  originalPrice: z.number().positive().optional().nullable(),
  category: z.string().optional(),
  productType: z.enum(['pet', 'food', 'toy', 'cage', 'clothing', 'accessory', 'healthcare']).optional(),
  petInfo: PetInfoSchema.optional().nullable(),
  suitableFor: SuitableForSchema.optional().nullable(),
  brand: z.string().optional(),
  origin: z.string().optional(),
  images: z.array(ProductImageSchema).optional(),
  stock: z.number().int().min(0).optional(),
  sku: z.string().optional().nullable(),
  dimensions: ProductDimensionsSchema.optional().nullable(),
  featured: z.boolean().optional(),
  isActive: z.boolean().optional(),
  seo: ProductSEOSchema.optional().nullable(),
});

type UpdateProductInput = z.infer<typeof UpdateProductSchema>;

/**
 * Update product
 * Admin/Staff only - requires authentication
 * Note: Only MongoDB ID is accepted for updates
 */
export async function PUT(
  request: NextRequest,
  context: RouteParams
) {
  try {
    // Authenticate and authorize
    const user = await authenticate(request);
    requireStaff(user);

    // Await params if it's a Promise (Next.js 15+)
    const params = await Promise.resolve(context.params);
    const { identifier } = await params;

    // Only accept MongoDB ID for updates
    if (!isMongoId(identifier)) {
      return errorResponse(
        'Invalid product ID. Please use MongoDB ObjectID for updates.',
        400,
        'INVALID_ID_FORMAT'
      );
    }

    // Parse and validate input
    const body = await request.json();
    const validation = UpdateProductSchema.safeParse(body);

    if (!validation.success) {
      return validationErrorResponse(validation.error);
    }

    const data: UpdateProductInput = validation.data;

    await dbConnect();

    // Find product
    const product = await Product.findById(identifier);

    if (!product) {
      return notFoundResponse('Product');
    }

    // If name is being updated, check for duplicates
    if (data.name && data.name !== product.name) {
      const existingProduct = await Product.findOne({
        _id: { $ne: identifier },
        name: { $regex: new RegExp(`^${data.name}$`, 'i') },
      });

      if (existingProduct) {
        return errorResponse(
          'Product with this name already exists',
          409,
          'PRODUCT_EXISTS'
        );
      }
    }

    // If category is being updated, verify it exists
    if (data.category) {
      const categoryExists = await Category.findById(data.category);
      if (!categoryExists) {
        return errorResponse(
          'Category not found',
          404,
          'CATEGORY_NOT_FOUND'
        );
      }
    }

    // If SKU is being updated, check uniqueness
    if (data.sku && data.sku !== product.sku) {
      const existingSKU = await Product.findOne({
        _id: { $ne: identifier },
        sku: data.sku,
      });

      if (existingSKU) {
        return errorResponse(
          'Product with this SKU already exists',
          409,
          'SKU_EXISTS'
        );
      }
    }

    // Recalculate discount if price or originalPrice changes
    if (data.price !== undefined || data.originalPrice !== undefined) {
      const newPrice = data.price !== undefined ? data.price : product.price;
      const newOriginalPrice = data.originalPrice !== undefined
        ? data.originalPrice
        : product.originalPrice;

      if (newOriginalPrice && newOriginalPrice > newPrice) {
        data.discount = Math.round(((newOriginalPrice - newPrice) / newOriginalPrice) * 100);
      } else {
        data.discount = 0;
      }
    }

    // Update product
    Object.assign(product, data);
    await product.save();

    // Populate category for response
    await product.populate('category', 'name slug');

    return successResponse(
      {
        product: {
          id: product._id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: product.price,
          originalPrice: product.originalPrice,
          discount: product.discount,
          category: product.category,
          ageGroup: product.ageGroup,
          brand: product.brand,
          images: product.images,
          stock: product.stock,
          sku: product.sku,
          unit: product.unit,
          featured: product.featured,
          isActive: product.isActive,
          rating: product.rating,
          reviewCount: product.reviewCount,
          updatedAt: product.updatedAt,
        },
      },
      'Product updated successfully',
      200
    );

  } catch (error: any) {
    console.error('Update product error:', error);

    // Handle authentication/authorization errors
    if (error.name === 'AuthenticationError' || error.name === 'AuthorizationError') {
      return errorResponse(
        error.message,
        error.statusCode || 401,
        error.name.toUpperCase()
      );
    }

    return errorResponse(
      'Failed to update product',
      500,
      'UPDATE_PRODUCT_ERROR'
    );
  }
}

// ==================== DELETE /api/products/[identifier] ====================

/**
 * Delete product
 * Admin only - requires authentication
 * Note: Only MongoDB ID is accepted for deletion
 */
export async function DELETE(
  request: NextRequest,
  context: RouteParams
) {
  try {
    // Authenticate and authorize
    const user = await authenticate(request);
    requireAdmin(user);

    // Await params if it's a Promise (Next.js 15+)
    const params = await Promise.resolve(context.params);
    const { identifier } = await params;

    // Debug logging
    console.log('DELETE request - ID:', identifier);
    console.log('ID length:', identifier.length);
    console.log('ID chars:', identifier.split('').map(c => c.charCodeAt(0)));

    // Only accept MongoDB ID for deletion
    if (!isMongoId(identifier)) {
      console.error('Invalid ID format:', { identifier, length: identifier.length });
      return errorResponse(
        'Invalid product ID. Please use MongoDB ObjectID for deletion.',
        400,
        'INVALID_ID_FORMAT'
      );
    }

    await dbConnect();

    // Find product
    const product = await Product.findById(identifier);

    if (!product) {
      return notFoundResponse('Product');
    }

    // Check if product has orders
    const Order = (await import('@/lib/models/Order')).default;
    const hasOrders = await Order.countDocuments({
      'items.product': identifier,
    });

    if (hasOrders > 0) {
      // Soft delete - just mark as inactive
      product.isActive = false;
      await product.save();

      return successResponse(
        {
          product: {
            id: product._id,
            name: product.name,
            slug: product.slug,
            isActive: false,
          },
          message: 'Product has existing orders. Marked as inactive instead of deleting.',
        },
        'Product deactivated successfully',
        200
      );
    }

    // Hard delete if no orders
    await product.deleteOne();

    return successResponse(
      {
        deletedProduct: {
          id: product._id,
          name: product.name,
          slug: product.slug,
        },
      },
      'Product deleted successfully',
      200
    );

  } catch (error: any) {
    console.error('Delete product error:', error);

    // Handle authentication/authorization errors
    if (error.name === 'AuthenticationError' || error.name === 'AuthorizationError') {
      return errorResponse(
        error.message,
        error.statusCode || 401,
        error.name.toUpperCase()
      );
    }

    return errorResponse(
      'Failed to delete product',
      500,
      'DELETE_PRODUCT_ERROR'
    );
  }
}

// Method not allowed for other HTTP methods
export async function POST() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}

export async function PATCH() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}
