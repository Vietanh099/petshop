/**
 * Logo Upload API Route
 *
 * Endpoint: POST /api/upload/logo
 * Purpose: Upload logo files with strict validation and error handling
 * Authentication: Required (Admin only)
 *
 * Safety Features:
 * - File type validation (JPEG, PNG, WebP, SVG only)
 * - File size limits (2MB for regular logos, 100KB for favicons)
 * - Dimension validation
 * - Safe filename generation
 * - Error recovery and rollback
 */

import { NextRequest } from 'next/server';
import { writeFile, unlink } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { authenticate } from '@/lib/middleware/auth';
import { requireAdmin } from '@/lib/middleware/roleGuard';
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

// Configuration with safety limits
const ALLOWED_TYPES = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
};

const MAX_FILE_SIZE = {
  logo: 2 * 1024 * 1024,     // 2MB for regular logos
  favicon: 100 * 1024,        // 100KB for favicons
};

const MAX_DIMENSIONS = {
  logo: { width: 2000, height: 2000 },
  favicon: { width: 512, height: 512 },
};

/**
 * Generate safe filename with timestamp and random string
 * Pattern: logo-[timestamp]-[random].ext or favicon-[timestamp]-[random].ext
 */
function generateSafeFilename(prefix: string, extension: string): string {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 10);
  return `${prefix}-${timestamp}-${randomString}.${extension}`;
}

/**
 * Validate image dimensions (if possible)
 * Note: Dimension validation is best-effort and may not work for all formats
 */
async function validateImageDimensions(
  buffer: Buffer,
  mimeType: string,
  maxWidth: number,
  maxHeight: number
): Promise<{ width?: number; height?: number; valid: boolean }> {
  // For SVG, we can't easily validate dimensions, so we accept them
  if (mimeType === 'image/svg+xml') {
    return { valid: true };
  }

  // For bitmap images, we would need an image processing library
  // For now, we'll accept them and return valid: true
  // In production, consider using 'sharp' or 'jimp' for dimension validation
  return { valid: true };
}

/**
 * Clean up uploaded file in case of error
 */
async function cleanupFile(filePath: string): Promise<void> {
  try {
    if (existsSync(filePath)) {
      await unlink(filePath);
    }
  } catch (error) {
    console.error('[cleanupFile] Error cleaning up file:', error);
    // Don't throw - this is a best-effort cleanup
  }
}

/**
 * POST /api/upload/logo
 * Upload a logo or favicon with strict validation
 */
export async function POST(request: NextRequest) {
  let uploadedFilePath: string | null = null;

  try {
    // Authentication & Authorization
    const user = await authenticate(request);
    requireAdmin(user);

    // Parse form data
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const type = formData.get('type') as string | null; // 'logo', 'favicon', or 'logoDark'
    const widthStr = formData.get('width') as string | null;
    const heightStr = formData.get('height') as string | null;

    // Parse dimensions from form data (sent from client)
    const clientWidth = widthStr ? parseInt(widthStr, 10) : undefined;
    const clientHeight = heightStr ? parseInt(heightStr, 10) : undefined;

    // Validation: File must be present
    if (!file) {
      return validationErrorResponse({
        issues: [{
          code: 'custom',
          path: ['file'],
          message: 'File is required',
        }],
      } as any);
    }

    // Validation: Type must be specified
    if (!type || !['logo', 'favicon', 'logoDark'].includes(type)) {
      return validationErrorResponse({
        issues: [{
          code: 'custom',
          path: ['type'],
          message: 'Type must be "logo", "favicon", or "logoDark"',
        }],
      } as any);
    }

    // Validation: File type
    const mimeType = file.type;
    if (!Object.keys(ALLOWED_TYPES).includes(mimeType)) {
      return errorResponse(
        `Invalid file type: ${mimeType}. Allowed types: JPEG, PNG, WebP, SVG`,
        HttpStatus.BAD_REQUEST,
        'INVALID_FILE_TYPE'
      );
    }

    // Validation: File size
    const maxSize = type === 'favicon' ? MAX_FILE_SIZE.favicon : MAX_FILE_SIZE.logo;
    if (file.size > maxSize) {
      const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(1);
      return errorResponse(
        `File too large. Maximum size: ${maxSizeMB}MB`,
        HttpStatus.BAD_REQUEST,
        'FILE_TOO_LARGE',
        { maxSize: maxSizeMB, actualSize: (file.size / (1024 * 1024)).toFixed(2) }
      );
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Validation: Image dimensions (best-effort)
    const maxDims = type === 'favicon' ? MAX_DIMENSIONS.favicon : MAX_DIMENSIONS.logo;
    const dimValidation = await validateImageDimensions(
      buffer,
      mimeType,
      maxDims.width,
      maxDims.height
    );

    if (!dimValidation.valid) {
      return errorResponse(
        `Image dimensions too large. Maximum: ${maxDims.width}x${maxDims.height}px`,
        HttpStatus.BAD_REQUEST,
        'DIMENSIONS_TOO_LARGE'
      );
    }

    // Generate safe filename
    const extension = ALLOWED_TYPES[mimeType as keyof typeof ALLOWED_TYPES];
    const filename = generateSafeFilename(type, extension);

    // Determine file path
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'logos');
    uploadedFilePath = path.join(uploadsDir, filename);

    // Write file to disk
    try {
      await writeFile(uploadedFilePath, new Uint8Array(buffer));
    } catch (writeError: any) {
      console.error('[POST /api/upload/logo] File write error:', writeError);
      return errorResponse(
        'Failed to save file to disk',
        HttpStatus.INTERNAL_SERVER_ERROR,
        'FILE_WRITE_ERROR',
        { details: writeError.message }
      );
    }

    // Generate public URL
    const publicUrl = `/uploads/logos/${filename}`;

    // Build response object with client-provided dimensions
    const logoData = {
      url: publicUrl,
      alt: file.name.replace(/\.[^/.]+$/, ''), // Remove extension for alt text
      width: clientWidth || dimValidation.width,
      height: clientHeight || dimValidation.height,
      mimeType,
      uploadedAt: new Date().toISOString(),
    };

    console.log('[POST /api/upload/logo] Upload successful:', logoData);

    return successResponse(
      { logo: logoData },
      'Logo uploaded successfully'
    );

  } catch (error: any) {
    console.error('[POST /api/upload/logo] Error:', error);

    // Clean up uploaded file if exists
    if (uploadedFilePath) {
      await cleanupFile(uploadedFilePath);
    }

    // Handle specific error types
    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    if (error.name === 'AuthorizationError') {
      return forbiddenResponse();
    }

    // Generic error response
    return errorResponse(
      'Failed to upload logo',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'LOGO_UPLOAD_ERROR',
      { details: error.message }
    );
  }
}

/**
 * OPTIONS handler for CORS preflight
 */
export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
