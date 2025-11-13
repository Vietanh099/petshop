/**
 * Category API Routes (Unified)
 *
 * GET /api/categories/[identifier] - Get category by slug or ID (Public)
 * PUT /api/categories/[identifier] - Update category by ID (Admin only)
 * DELETE /api/categories/[identifier] - Delete category by ID (Admin only)
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import Category from '@/lib/models/Category';
import { authenticate } from '@/lib/middleware/auth';
import { requireAdmin } from '@/lib/middleware/roleGuard';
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

// ==================== GET /api/categories/[identifier] ====================

/**
 * Get category by slug or ID
 * Public endpoint - no authentication required
 */
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { identifier } = await params;

    await dbConnect();

    // Determine if identifier is ID or slug
    const query = isMongoId(identifier)
      ? { _id: identifier }
      : { slug: identifier };

    // Find category
    const category = await Category.findOne(query)
      .populate({
        path: 'parentCategory',
        select: 'name slug',
      });

    if (!category) {
      return notFoundResponse('Category');
    }

    // Get product count
    const Product = (await import('@/lib/models/Product')).default;
    const productCount = await Product.countDocuments({
      category: category._id,
      isActive: true,
    });

    // Get child categories
    const childCategories = await Category.find({
      parentCategory: category._id,
      isActive: true,
    })
      .select('name slug image order')
      .sort({ order: 1, name: 1 });

    // Get sample products (top 6)
    const sampleProducts = await Product.find({
      category: category._id,
      isActive: true,
    })
      .select('name slug price originalPrice images rating reviewCount stock')
      .sort({ featured: -1, createdAt: -1 })
      .limit(6);

    return successResponse(
      {
        category: {
          id: category._id,
          name: category.name,
          slug: category.slug,
          description: category.description,
          image: category.image,
          parentCategory: category.parentCategory,
          order: category.order,
          isActive: category.isActive,
          productCount,
          childCategories: childCategories.map(child => ({
            id: child._id,
            name: child.name,
            slug: child.slug,
            image: child.image,
            order: child.order,
          })),
          sampleProducts: sampleProducts.map(product => ({
            id: product._id,
            name: product.name,
            slug: product.slug,
            price: product.price,
            originalPrice: product.originalPrice,
            discount: product.discount,
            images: product.images,
            rating: product.rating,
            reviewCount: product.reviewCount,
            stock: product.stock,
          })),
          createdAt: category.createdAt,
          updatedAt: category.updatedAt,
        },
      },
      'Category retrieved successfully',
      200
    );

  } catch (error) {
    console.error('Get category error:', error);

    return errorResponse(
      'Failed to retrieve category',
      500,
      'GET_CATEGORY_ERROR'
    );
  }
}

// ==================== PUT /api/categories/[identifier] ====================

const UpdateCategorySchema = z.object({
  name: z
    .string()
    .min(2, 'Category name must be at least 2 characters')
    .max(100, 'Category name must not exceed 100 characters')
    .trim()
    .optional(),
  description: z
    .string()
    .max(500, 'Description must not exceed 500 characters')
    .optional()
    .nullable()
    .transform(val => !val || val.trim() === '' ? null : val),
  image: z
    .string()
    .optional()
    .nullable()
    .transform(val => {
      if (!val || val.trim() === '') return null;
      return val;
    })
    .refine(
      (val) => {
        if (!val) return true; // null/empty is valid
        // Accept full URLs or GridFS paths (/api/images/[fileId])
        return /^https?:\/\/.+/.test(val) || /^\/api\/images\/[a-f0-9]{24}$/.test(val);
      },
      { message: 'Invalid image URL or GridFS path' }
    ),
  parentCategory: z
    .string()
    .optional()
    .nullable(),
  order: z
    .number()
    .int()
    .min(0, 'Order must be a positive number')
    .optional(),
  isActive: z
    .boolean()
    .optional(),
});

type UpdateCategoryInput = z.infer<typeof UpdateCategorySchema>;

/**
 * Update category
 * Admin only - requires authentication
 * Note: Only MongoDB ID is accepted for updates
 */
export async function PUT(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    // Authenticate and authorize
    const user = await authenticate(request);
    requireAdmin(user);

    const { identifier } = await params;

    // Only accept MongoDB ID for updates
    if (!isMongoId(identifier)) {
      return errorResponse(
        'Invalid category ID. Please use MongoDB ObjectID for updates.',
        400,
        'INVALID_ID_FORMAT'
      );
    }

    // Parse and validate input
    const body = await request.json();
    const validation = UpdateCategorySchema.safeParse(body);

    if (!validation.success) {
      return validationErrorResponse(validation.error);
    }

    const data: UpdateCategoryInput = validation.data;

    await dbConnect();

    // Find category
    const category = await Category.findById(identifier);

    if (!category) {
      return notFoundResponse('Category');
    }

    // If name is being updated, check for duplicates
    if (data.name && data.name !== category.name) {
      const existingCategory = await Category.findOne({
        _id: { $ne: identifier },
        name: { $regex: new RegExp(`^${data.name}$`, 'i') },
      });

      if (existingCategory) {
        return errorResponse(
          'Category with this name already exists',
          409,
          'CATEGORY_EXISTS'
        );
      }
    }

    // If parentCategory is being updated, verify it exists and prevent circular reference
    if (data.parentCategory !== undefined) {
      if (data.parentCategory) {
        // Check if parent exists
        const parentExists = await Category.findById(data.parentCategory);
        if (!parentExists) {
          return errorResponse(
            'Parent category not found',
            404,
            'PARENT_NOT_FOUND'
          );
        }

        // Prevent setting itself as parent
        if (data.parentCategory === identifier) {
          return errorResponse(
            'Category cannot be its own parent',
            400,
            'CIRCULAR_REFERENCE'
          );
        }

        // Prevent circular reference (check if new parent is a child of current category)
        const isCircular = await Category.findOne({
          _id: data.parentCategory,
          parentCategory: identifier,
        });

        if (isCircular) {
          return errorResponse(
            'Circular reference detected. Parent category cannot be a child of this category',
            400,
            'CIRCULAR_REFERENCE'
          );
        }
      } else {
        // Setting parent to null (making it a root category)
        data.parentCategory = null;
      }
    }

    // Update category
    Object.assign(category, data);
    await category.save();

    // Populate parent category for response
    await category.populate('parentCategory', 'name slug');

    return successResponse(
      {
        category: {
          id: category._id,
          name: category.name,
          slug: category.slug,
          description: category.description,
          image: category.image,
          parentCategory: category.parentCategory,
          order: category.order,
          isActive: category.isActive,
          updatedAt: category.updatedAt,
        },
      },
      'Category updated successfully',
      200
    );

  } catch (error: any) {
    console.error('Update category error:', error);

    // Handle authentication/authorization errors
    if (error.name === 'AuthenticationError' || error.name === 'AuthorizationError') {
      return errorResponse(
        error.message,
        error.statusCode || 401,
        error.name.toUpperCase()
      );
    }

    return errorResponse(
      'Failed to update category',
      500,
      'UPDATE_CATEGORY_ERROR'
    );
  }
}

// ==================== DELETE /api/categories/[identifier] ====================

/**
 * Delete category
 * Admin only - requires authentication
 * Note: Only MongoDB ID is accepted for deletion
 */
export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    // Authenticate and authorize
    const user = await authenticate(request);
    requireAdmin(user);

    const { identifier } = await params;

    // Only accept MongoDB ID for deletion
    if (!isMongoId(identifier)) {
      return errorResponse(
        'Invalid category ID. Please use MongoDB ObjectID for deletion.',
        400,
        'INVALID_ID_FORMAT'
      );
    }

    await dbConnect();

    // Find category
    const category = await Category.findById(identifier);

    if (!category) {
      return notFoundResponse('Category');
    }

    // Check if category has child categories
    const hasChildren = await Category.countDocuments({
      parentCategory: identifier,
    });

    if (hasChildren > 0) {
      return errorResponse(
        'Cannot delete category with child categories. Please delete or reassign child categories first.',
        400,
        'HAS_CHILDREN'
      );
    }

    // Check if category has products
    const Product = (await import('@/lib/models/Product')).default;
    const hasProducts = await Product.countDocuments({
      category: identifier,
    });

    if (hasProducts > 0) {
      return errorResponse(
        'Cannot delete category with products. Please reassign or delete products first.',
        400,
        'HAS_PRODUCTS'
      );
    }

    // Delete category
    await category.deleteOne();

    return successResponse(
      {
        deletedCategory: {
          id: category._id,
          name: category.name,
          slug: category.slug,
        },
      },
      'Category deleted successfully',
      200
    );

  } catch (error: any) {
    console.error('Delete category error:', error);

    // Handle authentication/authorization errors
    if (error.name === 'AuthenticationError' || error.name === 'AuthorizationError') {
      return errorResponse(
        error.message,
        error.statusCode || 401,
        error.name.toUpperCase()
      );
    }

    return errorResponse(
      'Failed to delete category',
      500,
      'DELETE_CATEGORY_ERROR'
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
