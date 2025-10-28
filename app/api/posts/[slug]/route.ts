/**
 * Blog Post Detail & Management API
 *
 * Endpoints:
 * - GET    /api/posts/:slug - Get post by slug
 * - PATCH  /api/posts/:slug - Update post (Admin/Staff only)
 * - DELETE /api/posts/:slug - Delete post (Admin only)
 */

import { NextRequest } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import Post from '@/lib/models/Post';
import { authenticate, optionalAuthenticate } from '@/lib/middleware/auth';
import { requireAdmin, hasRole } from '@/lib/middleware/roleGuard';
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * GET /api/posts/:slug - Get post by slug
 *
 * Authentication: Optional
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();

    const user = await optionalAuthenticate(request);
    const { slug } = await params;

    const post = await Post.findBySlug(slug);

    if (!post) {
      return notFoundResponse('Post');
    }

    // Non-admin users can only view published posts
    if (!post.isPublished && (!user || !hasRole(user, ['admin', 'staff']))) {
      return notFoundResponse('Post');
    }

    // Increment view count (not for admin/staff)
    if (!user || !hasRole(user, ['admin', 'staff'])) {
      await post.incrementViews();
    }

    // Populate author
    await post.populate('author', 'fullName avatar role');

    // Get related posts
    const relatedPosts = await Post.getRelated(post._id.toString(), 3);

    return successResponse({
      post: post.toObject(),
      relatedPosts: relatedPosts.map(p => ({
        id: p._id,
        title: p.title,
        slug: p.slug,
        excerpt: p.excerpt,
        featuredImage: p.featuredImage,
        publishedAt: p.publishedAt,
        readingTime: p.readingTime
      }))
    }, 'Post retrieved successfully');

  } catch (error: any) {
    console.error('[GET /api/posts/:slug] Error:', error);
    return errorResponse(
      'Failed to retrieve post',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'POST_RETRIEVAL_ERROR'
    );
  }
}

/**
 * PATCH /api/posts/:slug - Update post
 *
 * Authentication: Required
 * Authorization: Staff/Admin only
 *
 * Request Body (all optional):
 * {
 *   "title": string,
 *   "excerpt": string,
 *   "content": string,
 *   "featuredImage": string,
 *   "category": string,
 *   "tags": string[],
 *   "isPublished": boolean,
 *   "seo": { ... }
 * }
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();

    const user = await authenticate(request);
    const { slug } = await params;

    // Only staff/admin can update posts
    if (!hasRole(user, ['admin', 'staff'])) {
      return forbiddenResponse();
    }

    // Validation schema
    const updatePostSchema = z.object({
      title: z.string().min(5).max(200).optional(),
      excerpt: z.string().min(10).max(500).optional(),
      content: z.string().min(50).optional(),
      featuredImage: z.string().url().optional(),
      category: z.string().min(2).max(100).optional(),
      tags: z.array(z.string()).min(1).max(10).optional(),
      isPublished: z.boolean().optional(),
      seo: z.object({
        metaTitle: z.string().max(100).optional(),
        metaDescription: z.string().max(200).optional(),
        keywords: z.array(z.string()).max(20).optional()
      }).optional()
    });

    const body = await request.json();
    const validationResult = updatePostSchema.safeParse(body);

    if (!validationResult.success) {
      return validationErrorResponse(validationResult.error);
    }

    const updates = validationResult.data;

    // Find post
    const post = await Post.findOne({ slug });

    if (!post) {
      return notFoundResponse('Post');
    }

    // Check for duplicate title (if title is being updated)
    if (updates.title) {
      const existingPost = await Post.findOne({
        title: { $regex: new RegExp(`^${updates.title}$`, 'i') },
        _id: { $ne: post._id }
      });

      if (existingPost) {
        return errorResponse(
          'A post with this title already exists',
          HttpStatus.CONFLICT,
          'TITLE_EXISTS'
        );
      }
    }

    // Update fields
    if (updates.title !== undefined) post.title = updates.title;
    if (updates.excerpt !== undefined) post.excerpt = updates.excerpt;
    if (updates.content !== undefined) post.content = updates.content;
    if (updates.featuredImage !== undefined) post.featuredImage = updates.featuredImage;
    if (updates.category !== undefined) post.category = updates.category;
    if (updates.tags !== undefined) post.tags = updates.tags;

    // Handle publish status
    if (updates.isPublished !== undefined) {
      if (updates.isPublished && !post.isPublished) {
        // Publishing the post
        await post.publish();
      } else if (!updates.isPublished && post.isPublished) {
        // Unpublishing the post
        await post.unpublish();
      }
    }

    // Update SEO
    if (updates.seo) {
      if (updates.seo.metaTitle !== undefined) {
        post.seo.metaTitle = updates.seo.metaTitle;
      }
      if (updates.seo.metaDescription !== undefined) {
        post.seo.metaDescription = updates.seo.metaDescription;
      }
      if (updates.seo.keywords !== undefined) {
        post.seo.keywords = updates.seo.keywords;
      }
    }

    await post.save();

    // Populate author
    await post.populate('author', 'fullName avatar role');

    return successResponse({
      post: post.toObject()
    }, 'Post updated successfully');

  } catch (error: any) {
    console.error('[PATCH /api/posts/:slug] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    if (error.name === 'AuthorizationError') {
      return forbiddenResponse();
    }

    return errorResponse(
      'Failed to update post',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'POST_UPDATE_ERROR'
    );
  }
}

/**
 * DELETE /api/posts/:slug - Delete post
 *
 * Authentication: Required
 * Authorization: Admin only
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();

    const user = await authenticate(request);
    const { slug } = await params;

    // Only admin can delete posts
    requireAdmin(user);

    const post = await Post.findOne({ slug });

    if (!post) {
      return notFoundResponse('Post');
    }

    await post.deleteOne();

    return successResponse({
      deletedPost: {
        id: post._id,
        title: post.title,
        slug: post.slug
      }
    }, 'Post deleted successfully');

  } catch (error: any) {
    console.error('[DELETE /api/posts/:slug] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    if (error.name === 'AuthorizationError') {
      return forbiddenResponse();
    }

    return errorResponse(
      'Failed to delete post',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'POST_DELETE_ERROR'
    );
  }
}
