/**
 * Categories API Routes
 *
 * GET /api/categories - List all categories (Public)
 * POST /api/categories - Create category (Admin only)
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import Category from '@/lib/models/Category';
import { authenticate } from '@/lib/middleware/auth';
import { requireAdmin } from '@/lib/middleware/roleGuard';
import { successResponse, errorResponse, validationErrorResponse } from '@/lib/utils/apiResponse';

// ==================== GET /api/categories ====================

/**
 * Get all categories
 * Public endpoint - no authentication required
 *
 * Query params:
 * - active: boolean (filter by isActive)
 * - parentId: string (filter by parent category)
 */
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active') === 'true';
    const parentId = searchParams.get('parentId');

    // Build query
    const query: any = {};

    if (activeOnly) {
      query.isActive = true;
    }

    if (parentId) {
      if (parentId === 'null' || parentId === 'root') {
        query.parentCategory = null;
      } else {
        query.parentCategory = parentId;
      }
    }

    // Get categories with children populated
    const categories = await Category.find(query)
      .populate({
        path: 'parentCategory',
        select: 'name slug',
      })
      .sort({ order: 1, name: 1 });

    // Get product counts for each category
    const Product = (await import('@/lib/models/Product')).default;

    const categoriesWithCounts = await Promise.all(
      categories.map(async (category) => {
        const productCount = await Product.countDocuments({
          category: category._id,
          isActive: true,
        });

        return {
          id: category._id,
          name: category.name,
          slug: category.slug,
          description: category.description,
          image: category.image,
          parentCategory: category.parentCategory,
          order: category.order,
          isActive: category.isActive,
          productCount,
          createdAt: category.createdAt,
          updatedAt: category.updatedAt,
        };
      })
    );

    return successResponse(
      {
        categories: categoriesWithCounts,
        total: categoriesWithCounts.length,
      },
      'Categories retrieved successfully',
      200
    );

  } catch (error) {
    console.error('Get categories error:', error);

    return errorResponse(
      'Failed to retrieve categories',
      500,
      'GET_CATEGORIES_ERROR'
    );
  }
}

// ==================== POST /api/categories ====================

const CreateCategorySchema = z.object({
  name: z
    .string()
    .min(2, 'Category name must be at least 2 characters')
    .max(100, 'Category name must not exceed 100 characters')
    .trim(),
  description: z
    .string()
    .max(500, 'Description must not exceed 500 characters')
    .optional()
    .transform(val => !val || val.trim() === '' ? undefined : val),
  image: z
    .string()
    .optional()
    .nullable()
    .transform(val => {
      if (!val || val.trim() === '') return undefined;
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
    .default(0),
  isActive: z
    .boolean()
    .default(true),
});

type CreateCategoryInput = z.infer<typeof CreateCategorySchema>;

/**
 * Create new category
 * Admin only - requires authentication
 */
export async function POST(request: NextRequest) {
  try {
    // Authenticate and authorize
    const user = await authenticate(request);
    requireAdmin(user);

    // Parse and validate input
    const body = await request.json();
    const validation = CreateCategorySchema.safeParse(body);

    if (!validation.success) {
      return validationErrorResponse(validation.error);
    }

    const data: CreateCategoryInput = validation.data;

    await dbConnect();

    // Check if category with same name exists
    const existingCategory = await Category.findOne({
      name: { $regex: new RegExp(`^${data.name}$`, 'i') },
    });

    if (existingCategory) {
      return errorResponse(
        'Category with this name already exists',
        409,
        'CATEGORY_EXISTS'
      );
    }

    // If parentCategory provided, verify it exists
    if (data.parentCategory) {
      const parentExists = await Category.findById(data.parentCategory);
      if (!parentExists) {
        return errorResponse(
          'Parent category not found',
          404,
          'PARENT_NOT_FOUND'
        );
      }
    }

    // Create category (slug will be auto-generated by pre-save hook)
    const category = await Category.create({
      name: data.name,
      description: data.description,
      image: data.image,
      parentCategory: data.parentCategory || null,
      order: data.order,
      isActive: data.isActive,
    });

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
          createdAt: category.createdAt,
        },
      },
      'Category created successfully',
      201
    );

  } catch (error: any) {
    console.error('Create category error:', error);

    // Handle authentication/authorization errors
    if (error.name === 'AuthenticationError' || error.name === 'AuthorizationError') {
      return errorResponse(
        error.message,
        error.statusCode || 401,
        error.name.toUpperCase()
      );
    }

    return errorResponse(
      'Failed to create category',
      500,
      'CREATE_CATEGORY_ERROR'
    );
  }
}

// Method not allowed for other HTTP methods
export async function PUT() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}

export async function DELETE() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}

export async function PATCH() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}
