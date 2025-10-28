/**
 * Upload API - Handle image uploads
 * POST /api/upload - Upload images
 */

import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { authenticate } from '@/lib/middleware/auth';
import { requireStaff } from '@/lib/middleware/roleGuard';
import { successResponse, errorResponse } from '@/lib/utils/apiResponse';

// Allowed image types
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(request: NextRequest) {
  try {
    // Authenticate and authorize
    const user = await authenticate(request);
    requireStaff(user);

    const formData = await request.formData();
    const files = formData.getAll('images') as File[];

    if (!files || files.length === 0) {
      return errorResponse(
        'No files provided',
        400,
        'NO_FILES'
      );
    }

    // Validate files
    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        return errorResponse(
          `File type ${file.type} not allowed. Only JPEG, PNG, and WebP are supported.`,
          400,
          'INVALID_FILE_TYPE'
        );
      }

      if (file.size > MAX_FILE_SIZE) {
        return errorResponse(
          `File ${file.name} exceeds maximum size of 5MB`,
          400,
          'FILE_TOO_LARGE'
        );
      }
    }

    // Create uploads directory if it doesn't exist
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'products');
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Process and save files
    const uploadedUrls: string[] = [];

    for (const file of files) {
      // Generate unique filename
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 15);
      const extension = file.name.split('.').pop();
      const filename = `${timestamp}-${randomString}.${extension}`;

      // Convert file to buffer
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      // Save file
      const filepath = path.join(uploadDir, filename);
      await writeFile(filepath, buffer);

      // Create public URL
      const url = `/uploads/products/${filename}`;
      uploadedUrls.push(url);
    }

    return successResponse(
      {
        images: uploadedUrls.map((url, index) => ({
          url,
          alt: files[index].name.replace(/\.[^/.]+$/, ''), // Remove extension
          isPrimary: index === 0
        })),
      },
      'Images uploaded successfully',
      201
    );

  } catch (error: any) {
    console.error('Upload error:', error);

    // Handle authentication/authorization errors
    if (error.name === 'AuthenticationError' || error.name === 'AuthorizationError') {
      return errorResponse(
        error.message,
        error.statusCode || 401,
        error.name.toUpperCase()
      );
    }

    return errorResponse(
      'Failed to upload images',
      500,
      'UPLOAD_ERROR'
    );
  }
}

// Method not allowed for other HTTP methods
export async function GET() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}

export async function PUT() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}

export async function DELETE() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}

export async function PATCH() {
  return errorResponse('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
}
