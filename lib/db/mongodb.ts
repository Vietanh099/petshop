/**
 * MongoDB Connection Module
 *
 * This module provides a cached MongoDB connection using Mongoose
 * for Next.js serverless functions. It ensures that connections
 * are reused across function invocations to improve performance
 * and avoid connection pool exhaustion.
 *
 * Best practices for Next.js + Mongoose integration:
 * - Uses connection caching via global variable
 * - Prevents multiple connections in development hot reload
 * - Optimized for serverless environments
 */

import mongoose from 'mongoose';

if (!process.env.MONGODB_URI) {
  throw new Error(
    'Please define the MONGODB_URI environment variable inside .env.local'
  );
}

const MONGODB_URI: string = process.env.MONGODB_URI;

/**
 * Global mongoose cache to prevent multiple connections
 * in serverless environments and during development hot reloads
 */
declare global {
  // eslint-disable-next-line no-var
  var mongoose: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  };
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

/**
 * Connect to MongoDB database
 *
 * @returns Promise<typeof mongoose> - Mongoose instance
 *
 * @example
 * ```typescript
 * import dbConnect from '@/lib/db/mongodb';
 *
 * export async function GET() {
 *   await dbConnect();
 *   // Your database operations here
 * }
 * ```
 */
async function dbConnect(): Promise<typeof mongoose> {
  // Return existing connection if available
  if (cached.conn) {
    console.log('Using cached MongoDB connection');
    return cached.conn;
  }

  // Create new connection if promise doesn't exist
  if (!cached.promise) {
    const opts = {
      bufferCommands: false, // Disable mongoose buffering
      maxPoolSize: 10, // Maximum number of connections in the pool
      minPoolSize: 2, // Minimum number of connections
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
      serverSelectionTimeoutMS: 10000, // Timeout for initial connection
      family: 4, // Use IPv4, skip trying IPv6
    };

    console.log('Creating new MongoDB connection...');

    cached.promise = mongoose
      .connect(MONGODB_URI, opts)
      .then((mongoose) => {
        console.log('✅ MongoDB connected successfully');
        return mongoose;
      })
      .catch((error) => {
        console.error('❌ MongoDB connection error:', error);
        throw error;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

/**
 * Disconnect from MongoDB
 * Primarily used for testing or cleanup
 */
export async function dbDisconnect(): Promise<void> {
  if (cached.conn) {
    await cached.conn.disconnect();
    cached.conn = null;
    cached.promise = null;
    console.log('MongoDB disconnected');
  }
}

/**
 * Get current connection state
 */
export function getConnectionState(): string {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  return states[mongoose.connection.readyState];
}

export default dbConnect;
