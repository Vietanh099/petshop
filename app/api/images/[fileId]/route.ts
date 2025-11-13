/**
 * GridFS Image Serving API Route
 *
 * Endpoint: GET /api/images/[fileId]
 * Purpose: Serve images stored in MongoDB GridFS
 * Perfect for serverless deployments (Vercel, etc.)
 *
 * Features:
 * - Stream images directly from MongoDB
 * - Efficient caching headers
 * - Proper content-type handling
 * - Error handling for missing files
 */

import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import { getFileStreamFromGridFS } from '@/lib/utils/gridfs';
import { Readable } from 'stream';

/**
 * GET /api/images/[fileId]
 * Serve image from GridFS
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
) {
  try {
    // Connect to MongoDB
    await dbConnect();

    // Next.js 16: params is now a Promise
    const { fileId } = await params;

    // Validate fileId format (MongoDB ObjectId)
    if (!/^[a-f0-9]{24}$/.test(fileId)) {
      return new NextResponse('Invalid file ID format', { status: 400 });
    }

    // Get file stream from GridFS
    const { stream, contentType, metadata, filename } = await getFileStreamFromGridFS(fileId);

    // Convert GridFS stream to Web ReadableStream
    const webStream = Readable.toWeb(stream) as ReadableStream;

    // Encode filenames to prevent Unicode errors in headers
    // HTTP headers only support ASCII characters
    const safeFilename = encodeURIComponent(filename);
    const safeOriginalFilename = metadata.originalFilename
      ? encodeURIComponent(metadata.originalFilename)
      : safeFilename;

    // Return image with appropriate headers
    return new NextResponse(webStream, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable', // Cache for 1 year
        'Content-Disposition': `inline; filename="${safeFilename}"`,
        // Optional: Add metadata headers (encoded to prevent Unicode errors)
        'X-File-Id': fileId,
        'X-Original-Filename': safeOriginalFilename,
      },
    });

  } catch (error: any) {
    console.error('[GET /api/images/[fileId]] Error:', error);

    // Handle file not found
    if (error.message.includes('not found')) {
      return new NextResponse('Image not found', { status: 404 });
    }

    // Handle other errors
    return new NextResponse('Failed to load image', { status: 500 });
  }
}

/**
 * HEAD /api/images/[fileId]
 * Get image metadata without downloading (useful for checking if exists)
 */
export async function HEAD(
  request: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
) {
  try {
    await dbConnect();

    // Next.js 16: params is now a Promise
    const { fileId } = await params;

    if (!/^[a-f0-9]{24}$/.test(fileId)) {
      return new NextResponse(null, { status: 400 });
    }

    const { contentType, metadata, filename } = await getFileStreamFromGridFS(fileId);

    // Encode filenames to prevent Unicode errors in headers
    const safeFilename = encodeURIComponent(filename);
    const safeOriginalFilename = metadata.originalFilename
      ? encodeURIComponent(metadata.originalFilename)
      : safeFilename;

    return new NextResponse(null, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Disposition': `inline; filename="${safeFilename}"`,
        'X-File-Id': fileId,
        'X-Original-Filename': safeOriginalFilename,
      },
    });

  } catch (error: any) {
    if (error.message.includes('not found')) {
      return new NextResponse(null, { status: 404 });
    }

    return new NextResponse(null, { status: 500 });
  }
}
