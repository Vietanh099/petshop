/**
 * File Upload API
 *
 * Handles image uploads for posts
 * - POST /api/upload - Upload image file
 */

import { NextRequest, NextResponse } from 'next/server';
import { authenticate } from '@/lib/middleware/auth';
import { requireRoleLevel } from '@/lib/middleware/roleGuard';
import { uploadToGridFS, generateGridFSUrl } from '@/lib/utils/gridfs';
import dbConnect from '@/lib/db/mongodb';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * POST /api/upload - Upload image
 *
 * Authentication: Required
 * Authorization: Staff/Admin only
 */
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const user = await authenticate(request);

    // Only staff/admin can upload
    requireRoleLevel(user, 'staff');

    const formData = await request.formData();

    // Check for single file upload (key: 'file')
    const singleFile = formData.get('file') as File | null;

    // Check for multiple files upload (key: 'images')
    const multipleFiles = formData.getAll('images') as File[];

    // Determine which mode: single or multiple
    const isMultiple = multipleFiles.length > 0;
    const files = isMultiple ? multipleFiles : (singleFile ? [singleFile] : []);

    if (files.length === 0) {
      return errorResponse(
        'No file provided',
        HttpStatus.BAD_REQUEST,
        'NO_FILE'
      );
    }

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    const maxSize = 5 * 1024 * 1024; // 5MB
    const uploadedImages: Array<{ url: string; fileId: string; size: number; type: string }> = [];

    // Process all files
    for (const file of files) {
      // Validate file type
      if (!allowedTypes.includes(file.type)) {
        return errorResponse(
          `Invalid file type for ${file.name}. Only JPEG, PNG, WebP, and GIF are allowed`,
          HttpStatus.BAD_REQUEST,
          'INVALID_FILE_TYPE'
        );
      }

      // Validate file size
      if (file.size > maxSize) {
        return errorResponse(
          `File ${file.name} exceeds 5MB limit`,
          HttpStatus.BAD_REQUEST,
          'FILE_TOO_LARGE'
        );
      }

      // Convert file to buffer
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      // Upload to MongoDB GridFS
      const fileId = await uploadToGridFS(buffer, file.name, {
        mimeType: file.type,
        category: 'product',
        uploadedBy: user.id,
      });

      // Generate public URL
      const fileUrl = generateGridFSUrl(fileId);

      uploadedImages.push({
        url: fileUrl,
        fileId: fileId,
        size: file.size,
        type: file.type
      });
    }

    // Return response based on mode
    if (isMultiple) {
      return successResponse({
        images: uploadedImages,
        count: uploadedImages.length
      }, `${uploadedImages.length} file(s) uploaded successfully`, HttpStatus.CREATED);
    } else {
      return successResponse(uploadedImages[0], 'File uploaded successfully', HttpStatus.CREATED);
    }

  } catch (error: any) {
    console.error('[POST /api/upload] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    if (error.name === 'AuthorizationError') {
      return forbiddenResponse();
    }

    return errorResponse(
      'Failed to upload file',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'UPLOAD_ERROR'
    );
  }
}
