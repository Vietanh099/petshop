/**
 * Blog Posts Management API
 *
 * Endpoints:
 * - GET  /api/posts - List blog posts
 * - POST /api/posts - Create blog post (Admin/Staff only)
 */

import { NextRequest } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import Post from '@/lib/models/Post';
import { authenticate, optionalAuthenticate } from '@/lib/middleware/auth';
import { requireRoleLevel, hasRole } from '@/lib/middleware/roleGuard';
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  paginatedResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * GET /api/posts - List blog posts
 *
 * Authentication: Optional
 *
 * Query Parameters:
 * - page: number (default: 1)
 * - limit: number (default: 10)
 * - category: string (filter by category)
 * - tag: string (filter by tag)
 * - search: string (full-text search)
 * - published: boolean (default: true for public)
 */
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const user = await optionalAuthenticate(request);
    const searchParams = request.nextUrl.searchParams;

    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(parseInt(searchParams.get('limit') || '10', 10), 100);
    const category = searchParams.get('category');
    const tag = searchParams.get('tag');
    const search = searchParams.get('search');
    const published = searchParams.get('published');

    // Build query
    const query: any = {};

    // Non-admin users can only see published posts
    if (!user || !hasRole(user, ['admin', 'staff'])) {
      query.isPublished = true;
    } else {
      // Admin can filter by published status
      if (published !== null && published !== 'all') {
        query.isPublished = published === 'true';
      }
      // If published === 'all', don't add isPublished filter (show all posts)
    }

    if (category) {
      query.category = { $regex: category, $options: 'i' };
    }

    if (tag) {
      query.tags = { $regex: tag, $options: 'i' };
    }

    if (search) {
      query.$text = { $search: search };
    }

    // Count total
    const total = await Post.countDocuments(query);

    // Fetch posts
    const posts = await Post.find(query)
      .populate('author', 'fullName avatar role')
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-content'); // Exclude full content in list view

    // Format response
    const formattedPosts = posts.map(post => {
      const postObj = post.toObject();
      return {
        id: postObj._id,
        title: postObj.title,
        slug: postObj.slug,
        excerpt: postObj.excerpt,
        author: postObj.author,
        featuredImage: postObj.featuredImage,
        category: postObj.category,
        tags: postObj.tags,
        viewCount: postObj.viewCount,
        isPublished: postObj.isPublished,
        publishedAt: postObj.publishedAt,
        createdAt: postObj.createdAt,
        readingTime: postObj.readingTime,
        isRecent: postObj.isRecent
      };
    });

    return paginatedResponse(
      formattedPosts,
      page,
      limit,
      total,
      'Posts retrieved successfully'
    );

  } catch (error: any) {
    console.error('[GET /api/posts] Error:', error);
    return errorResponse(
      'Failed to retrieve posts',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'POSTS_RETRIEVAL_ERROR'
    );
  }
}

/**
 * POST /api/posts - Create blog post
 *
 * Authentication: Required
 * Authorization: Staff/Admin only
 *
 * Request Body:
 * {
 *   "title": string,
 *   "excerpt": string,
 *   "content": string,
 *   "featuredImage": string (URL, optional),
 *   "category": string,
 *   "tags": string[],
 *   "isPublished": boolean (default: false),
 *   "seo": {
 *     "metaTitle": string (optional),
 *     "metaDescription": string (optional),
 *     "keywords": string[] (optional)
 *   }
 * }
 */
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const user = await authenticate(request);

    // Only staff/admin can create posts
    requireRoleLevel(user, 'staff');

    // Validation schema
    const createPostSchema = z.object({
      title: z.string().min(5, 'Title must be at least 5 characters').max(200),
      excerpt: z.string().min(10, 'Excerpt must be at least 10 characters').max(500),
      content: z.string().min(50, 'Content must be at least 50 characters'),
      featuredImage: z.string().optional(),
      category: z.string().min(2).max(100),
      tags: z.array(z.string()).min(1, 'At least one tag is required').max(10),
      isPublished: z.boolean().default(false),
      seo: z.object({
        metaTitle: z.string().max(100).optional(),
        metaDescription: z.string().max(200).optional(),
        keywords: z.array(z.string()).max(20).optional()
      }).optional()
    });

    const body = await request.json();
    const validationResult = createPostSchema.safeParse(body);

    if (!validationResult.success) {
      return validationErrorResponse(validationResult.error);
    }

    const postData = validationResult.data;

    // Check for duplicate title
    const existingPost = await Post.findOne({
      title: { $regex: new RegExp(`^${postData.title}$`, 'i') }
    });

    if (existingPost) {
      return errorResponse(
        'A post with this title already exists',
        HttpStatus.CONFLICT,
        'TITLE_EXISTS'
      );
    }

    // Create post
    const newPost = await Post.create({
      ...postData,
      author: user.id,
      viewCount: 0
    });

    // Populate author
    await newPost.populate('author', 'fullName avatar role');

    return successResponse({
      post: newPost.toObject()
    }, 'Post created successfully', HttpStatus.CREATED);

  } catch (error: any) {
    console.error('[POST /api/posts] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    if (error.name === 'AuthorizationError') {
      return forbiddenResponse();
    }

    return errorResponse(
      'Failed to create post',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'POST_CREATION_ERROR'
    );
  }
}
