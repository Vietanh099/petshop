/**
 * GridFS Utility for MongoDB File Storage
 *
 * Purpose: Store and retrieve files (images) in MongoDB using GridFS
 * Perfect for serverless environments like Vercel where filesystem is ephemeral
 *
 * Features:
 * - Upload files to MongoDB GridFS
 * - Download files from GridFS as streams
 * - Delete files from GridFS
 * - Get file metadata
 * - 100% MongoDB-based storage (no filesystem needed)
 */

import mongoose from 'mongoose';
import { Readable } from 'stream';

// GridFS bucket instance (cached)
let gridfsBucket: mongoose.mongo.GridFSBucket | null = null;

/**
 * Get or create GridFS bucket
 * Uses existing mongoose connection
 */
function getGridFSBucket(): mongoose.mongo.GridFSBucket {
  if (!gridfsBucket) {
    if (!mongoose.connection.db) {
      throw new Error('MongoDB connection not established. Call dbConnect() first.');
    }

    gridfsBucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: 'images', // Collection prefix: images.files, images.chunks
    });
  }

  return gridfsBucket;
}

/**
 * Upload file to GridFS
 *
 * @param buffer - File buffer
 * @param filename - Original filename
 * @param metadata - Additional metadata (mimeType, width, height, etc.)
 * @returns fileId - ObjectId of uploaded file
 */
export async function uploadToGridFS(
  buffer: Buffer,
  filename: string,
  metadata: {
    mimeType: string;
    width?: number;
    height?: number;
    category?: 'product' | 'logo' | 'favicon' | 'banner';
    uploadedBy?: string;
    [key: string]: any;
  }
): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      const bucket = getGridFSBucket();

      // Generate unique filename with timestamp
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 10);
      const extension = filename.split('.').pop() || 'jpg';
      const safeFilename = `${timestamp}-${randomString}.${extension}`;

      // Create upload stream
      const uploadStream = bucket.openUploadStream(safeFilename, {
        metadata: {
          ...metadata,
          originalFilename: filename,
          uploadedAt: new Date(),
        },
      });

      // Convert buffer to readable stream
      const readableStream = Readable.from(buffer);

      // Handle errors
      uploadStream.on('error', (error) => {
        console.error('[GridFS Upload Error]', error);
        reject(new Error(`Failed to upload file to GridFS: ${error.message}`));
      });

      // Handle success
      uploadStream.on('finish', () => {
        console.log(`[GridFS Upload Success] File ID: ${uploadStream.id}, Filename: ${safeFilename}`);
        resolve(uploadStream.id.toString());
      });

      // Pipe buffer to upload stream
      readableStream.pipe(uploadStream);

    } catch (error: any) {
      console.error('[GridFS Upload Error]', error);
      reject(new Error(`Failed to upload file: ${error.message}`));
    }
  });
}

/**
 * Download file from GridFS as buffer
 *
 * @param fileId - ObjectId of the file
 * @returns Object with buffer and metadata
 */
export async function downloadFromGridFS(
  fileId: string
): Promise<{ buffer: Buffer; metadata: any; filename: string; contentType: string }> {
  return new Promise((resolve, reject) => {
    try {
      const bucket = getGridFSBucket();
      const objectId = new mongoose.Types.ObjectId(fileId);

      // Get file metadata first
      bucket.find({ _id: objectId }).toArray((err, files) => {
        if (err) {
          return reject(new Error(`Failed to find file: ${err.message}`));
        }

        if (!files || files.length === 0) {
          return reject(new Error('File not found in GridFS'));
        }

        const fileInfo = files[0];
        const chunks: Buffer[] = [];

        // Create download stream
        const downloadStream = bucket.openDownloadStream(objectId);

        // Handle errors
        downloadStream.on('error', (error) => {
          console.error('[GridFS Download Error]', error);
          reject(new Error(`Failed to download file: ${error.message}`));
        });

        // Collect chunks
        downloadStream.on('data', (chunk) => {
          chunks.push(chunk);
        });

        // Handle completion
        downloadStream.on('end', () => {
          const buffer = Buffer.concat(chunks);
          resolve({
            buffer,
            metadata: fileInfo.metadata || {},
            filename: fileInfo.filename,
            contentType: fileInfo.metadata?.mimeType || 'application/octet-stream',
          });
        });
      });

    } catch (error: any) {
      console.error('[GridFS Download Error]', error);
      reject(new Error(`Failed to download file: ${error.message}`));
    }
  });
}

/**
 * Get file stream from GridFS (for efficient serving)
 *
 * @param fileId - ObjectId of the file
 * @returns ReadableStream and metadata
 */
export async function getFileStreamFromGridFS(
  fileId: string
): Promise<{ stream: mongoose.mongo.GridFSBucketReadStream; metadata: any; contentType: string; filename: string }> {
  try {
    const bucket = getGridFSBucket();
    const objectId = new mongoose.Types.ObjectId(fileId);

    // Get file metadata using async/await instead of callback
    const files = await bucket.find({ _id: objectId }).toArray();

    if (!files || files.length === 0) {
      throw new Error('File not found in GridFS');
    }

    const fileInfo = files[0];

    // Create download stream
    const downloadStream = bucket.openDownloadStream(objectId);

    // Add error handler to stream
    downloadStream.on('error', (error) => {
      console.error('[GridFS Stream Error]', error);
    });

    return {
      stream: downloadStream,
      metadata: fileInfo.metadata || {},
      contentType: fileInfo.metadata?.mimeType || 'application/octet-stream',
      filename: fileInfo.filename,
    };

  } catch (error: any) {
    console.error('[GridFS Stream Error]', error);
    throw new Error(`Failed to get file stream: ${error.message}`);
  }
}

/**
 * Delete file from GridFS
 *
 * @param fileId - ObjectId of the file to delete
 */
export async function deleteFromGridFS(fileId: string): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      const bucket = getGridFSBucket();
      const objectId = new mongoose.Types.ObjectId(fileId);

      bucket.delete(objectId, (error) => {
        if (error) {
          console.error('[GridFS Delete Error]', error);
          return reject(new Error(`Failed to delete file: ${error.message}`));
        }

        console.log(`[GridFS Delete Success] File ID: ${fileId}`);
        resolve();
      });

    } catch (error: any) {
      console.error('[GridFS Delete Error]', error);
      reject(new Error(`Failed to delete file: ${error.message}`));
    }
  });
}

/**
 * Get file metadata from GridFS
 *
 * @param fileId - ObjectId of the file
 * @returns File metadata
 */
export async function getFileMetadata(fileId: string): Promise<any> {
  return new Promise((resolve, reject) => {
    try {
      const bucket = getGridFSBucket();
      const objectId = new mongoose.Types.ObjectId(fileId);

      bucket.find({ _id: objectId }).toArray((err, files) => {
        if (err) {
          return reject(new Error(`Failed to find file: ${err.message}`));
        }

        if (!files || files.length === 0) {
          return reject(new Error('File not found in GridFS'));
        }

        resolve(files[0]);
      });

    } catch (error: any) {
      console.error('[GridFS Metadata Error]', error);
      reject(new Error(`Failed to get file metadata: ${error.message}`));
    }
  });
}

/**
 * Extract file ID from GridFS URL
 * URL format: /api/images/[fileId] or /api/images/[fileId].[ext]
 *
 * @param url - GridFS URL
 * @returns fileId or null
 */
export function extractFileIdFromUrl(url: string): string | null {
  const match = url.match(/\/api\/images\/([a-f0-9]{24})/);
  return match ? match[1] : null;
}

/**
 * Generate GridFS URL for file
 *
 * @param fileId - ObjectId of the file
 * @returns URL string
 */
export function generateGridFSUrl(fileId: string): string {
  return `/api/images/${fileId}`;
}
