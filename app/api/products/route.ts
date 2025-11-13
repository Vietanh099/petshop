/**
 * Products API Routes
 *
 * GET /api/products - List products with filters & pagination (Public)
 * POST /api/products - Create product (Admin/Staff only)
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { Types } from 'mongoose';
import dbConnect from '@/lib/db/mongodb';
import Product from '@/lib/models/Product';
import Category from '@/lib/models/Category';
import { authenticate } from '@/lib/middleware/auth';
import { requireStaff } from '@/lib/middleware/roleGuard';
import { successResponse, errorResponse, paginatedResponse, validationErrorResponse } from '@/lib/utils/apiResponse';

// ==================== GET /api/products ====================

/**
 * Get products with filters, search, and pagination
 * Public endpoint - no authentication required
 *
 * Query params:
 * - page: number (default: 1)
 * - limit: number (default: 12, max: 100)
 * - category: string (category slug or ID)
 * - productType: string (pet, food, toy, cage, clothing, accessory, healthcare)
 * - species: string (dog, cat, bird, hamster, rabbit, fish, reptile, all)
 * - petSize: string (small, medium, large, all)
 * - petAge: string (puppy, kitten, junior, adult, senior, all)
 * - brand: string
 * - minPrice: number
 * - maxPrice: number
 * - search: string (full-text search)
 * - sort: string (newest, price-asc, price-desc, rating, popular)
 * - featured: boolean
 * - inStock: boolean
 */
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);

    // Pagination
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '12'), 100);
    const skip = (page - 1) * limit;

    // Filters
    const categoryParam = searchParams.get('category');
    const productType = searchParams.get('productType');
    const species = searchParams.get('species');
    const petSize = searchParams.get('petSize');
    const petAge = searchParams.get('petAge');
    const brand = searchParams.get('brand');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const search = searchParams.get('search');
    const sortParam = searchParams.get('sort') || 'newest';
    const featured = searchParams.get('featured') === 'true';
    const inStock = searchParams.get('inStock') === 'true';

    // Build query
    const query: any = {
      isActive: true,
    };

    // Category filter
    if (categoryParam) {
      // Check if categoryParam is a valid ObjectId
      const isValidObjectId = Types.ObjectId.isValid(categoryParam);

      // Build query conditions
      const conditions: any[] = [{ slug: categoryParam }];

      // Only add _id condition if it's a valid ObjectId
      if (isValidObjectId) {
        conditions.push({ _id: categoryParam });
      }

      // Try to find category by slug first, then by ID (if valid)
      const category = await Category.findOne({
        $or: conditions,
      });

      if (category) {
        query.category = category._id;
      }
    }

    // Product type filter
    if (productType) {
      query.productType = productType;
    }

    // Species filter (search in both petInfo.species and suitableFor.species)
    if (species && species !== 'all') {
      query.$or = [
        { 'petInfo.species': species },
        { 'suitableFor.species': species },
      ];
    }

    // Pet size filter
    if (petSize && petSize !== 'all') {
      query['suitableFor.petSize'] = petSize;
    }

    // Pet age filter
    if (petAge && petAge !== 'all') {
      query['suitableFor.petAge'] = petAge;
    }

    // Brand filter
    if (brand) {
      query.brand = { $regex: new RegExp(brand, 'i') };
    }

    // Price range filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // Featured filter
    if (featured) {
      query.featured = true;
    }

    // In stock filter
    if (inStock) {
      query.stock = { $gt: 0 };
    }

    // Search filter (full-text search)
    if (search) {
      query.$text = { $search: search };
    }

    // Sorting
    let sort: any = {};
    switch (sortParam) {
      case 'newest':
        sort = { createdAt: -1 };
        break;
      case 'price-asc':
        sort = { price: 1 };
        break;
      case 'price-desc':
        sort = { price: -1 };
        break;
      case 'rating':
        sort = { rating: -1, reviewCount: -1 };
        break;
      case 'popular':
        sort = { reviewCount: -1, rating: -1 };
        break;
      default:
        sort = { createdAt: -1 };
    }

    // If search is used, sort by text score
    if (search) {
      sort = { score: { $meta: 'textScore' }, ...sort };
    }

    // Execute query
    const [products, total] = await Promise.all([
      Product.find(query)
        .select('name slug description price originalPrice discount category productType petInfo suitableFor brand images stock rating reviewCount featured isActive createdAt')
        .populate({
          path: 'category',
          select: 'name slug',
        })
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(query),
    ]);

    // Format response
    const formattedProducts = products.map((product: any) => ({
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
      rating: product.rating,
      reviewCount: product.reviewCount,
      featured: product.featured,
      isActive: product.isActive,
      createdAt: product.createdAt,
    }));

    return paginatedResponse(
      formattedProducts,
      page,
      limit,
      total,
      'Products retrieved successfully'
    );

  } catch (error) {
    console.error('Get products error:', error);

    return errorResponse(
      'Failed to retrieve products',
      500,
      'GET_PRODUCTS_ERROR'
    );
  }
}

// ==================== POST /api/products ====================

const ProductImageSchema = z.object({
  url: z.string().min(1, 'Image URL is required').refine(
    (val) => val.startsWith('http://') || val.startsWith('https://') || val.startsWith('/'),
    { message: 'Image URL must be a valid path (http://, https://, or /)' }
  ),
  alt: z.string().optional(),
  isPrimary: z.boolean(),
});

const ProductDimensionsSchema = z.object({
  weight: z.number().positive('Weight must be positive').optional(),
  length: z.number().positive('Length must be positive').optional(),
  width: z.number().positive('Width must be positive').optional(),
  height: z.number().positive('Height must be positive').optional(),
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

const CreateProductSchema = z.object({
  name: z.string().min(2).max(200).trim(),
  description: z.string().min(10),
  shortDescription: z.string().max(500).optional(),
  price: z.number().positive('Price must be positive'),
  originalPrice: z.number().positive().optional().nullable(),
  category: z.string(),
  productType: z.enum(['pet', 'food', 'toy', 'cage', 'clothing', 'accessory', 'healthcare']),
  petInfo: PetInfoSchema.optional(),
  suitableFor: SuitableForSchema.optional(),
  brand: z.string(),
  origin: z.string(),
  images: z.array(ProductImageSchema).min(1, 'At least one image is required'),
  stock: z.number().int().min(0, 'Stock cannot be negative').default(0),
  sku: z.string().optional().nullable(),
  dimensions: ProductDimensionsSchema.optional(),
  featured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  seo: ProductSEOSchema.optional(),
}).refine(
  (data) => {
    // If productType is 'pet', petInfo is required
    if (data.productType === 'pet') {
      return !!data.petInfo;
    }
    return true;
  },
  {
    message: 'petInfo is required when productType is "pet"',
    path: ['petInfo'],
  }
);

type CreateProductInput = z.infer<typeof CreateProductSchema>;

/**
 * Create new product
 * Admin/Staff only - requires authentication
 */
export async function POST(request: NextRequest) {
  try {
    // Authenticate and authorize
    const user = await authenticate(request);
    requireStaff(user);

    // Parse and validate input
    const body = await request.json();
    console.log('=== Backend received body ===');
    console.log(JSON.stringify(body, null, 2));

    const validation = CreateProductSchema.safeParse(body);

    if (!validation.success) {
      console.log('=== Validation FAILED ===');
      console.log('Errors:', validation.error.errors);
      return validationErrorResponse(validation.error);
    }

    console.log('=== Validation SUCCESS ===');
    const data: CreateProductInput = validation.data;

    await dbConnect();

    // Verify category exists
    const categoryExists = await Category.findById(data.category);
    if (!categoryExists) {
      return errorResponse(
        'Category not found',
        404,
        'CATEGORY_NOT_FOUND'
      );
    }

    // Check if product with same name exists
    const existingProduct = await Product.findOne({
      name: { $regex: new RegExp(`^${data.name}$`, 'i') },
    });

    if (existingProduct) {
      return errorResponse(
        'Product with this name already exists',
        409,
        'PRODUCT_EXISTS'
      );
    }

    // If SKU provided, check uniqueness
    if (data.sku) {
      const existingSKU = await Product.findOne({ sku: data.sku });
      if (existingSKU) {
        return errorResponse(
          'Product with this SKU already exists',
          409,
          'SKU_EXISTS'
        );
      }
    }

    // Calculate discount if originalPrice provided
    let discount = 0;
    if (data.originalPrice && data.originalPrice > data.price) {
      discount = Math.round(((data.originalPrice - data.price) / data.originalPrice) * 100);
    }

    // Create product (slug will be auto-generated by pre-save hook)
    const product = await Product.create({
      ...data,
      discount,
      rating: 0,
      reviewCount: 0,
    });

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
          productType: product.productType,
          petInfo: product.petInfo,
          suitableFor: product.suitableFor,
          brand: product.brand,
          images: product.images,
          stock: product.stock,
          sku: product.sku,
          featured: product.featured,
          isActive: product.isActive,
          rating: product.rating,
          reviewCount: product.reviewCount,
          createdAt: product.createdAt,
        },
      },
      'Product created successfully',
      201
    );

  } catch (error: any) {
    console.error('Create product error:', error);

    // Handle authentication/authorization errors
    if (error.name === 'AuthenticationError' || error.name === 'AuthorizationError') {
      return errorResponse(
        error.message,
        error.statusCode || 401,
        error.name.toUpperCase()
      );
    }

    return errorResponse(
      'Failed to create product',
      500,
      'CREATE_PRODUCT_ERROR'
    );
  }
}

// Method not allowed
export async function PUT() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}

export async function DELETE() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}

export async function PATCH() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}
