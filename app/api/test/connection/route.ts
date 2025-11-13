/**
 * MongoDB Connection Test API Route
 *
 * Access: GET /api/test/connection
 * Purpose: Test MongoDB connection and return database details
 */

import { NextRequest } from 'next/server';
import dbConnect, { getConnectionState } from '@/lib/db/mongodb';
import { successResponse, errorResponse, internalErrorResponse } from '@/lib/utils/apiResponse';

export async function GET(request: NextRequest) {
  try {
    console.log('\n🔍 Testing MongoDB connection...');
    console.log('Current connection state:', getConnectionState());

    const startTime = Date.now();
    const mongoose = await dbConnect();
    const endTime = Date.now();

    const db = mongoose.connection.db;

    if (!db) {
      return errorResponse('Database connection exists but db is null', 500);
    }

    // Get collections
    const collections = await db.listCollections().toArray();

    // Ping database
    const pingResult = await db.admin().ping();

    const connectionInfo = {
      status: 'Connected',
      connectionTime: `${endTime - startTime}ms`,
      connectionState: getConnectionState(),
      database: {
        name: db.databaseName,
        collections: collections.map(col => col.name),
        collectionsCount: collections.length,
      },
      ping: pingResult,
      timestamp: new Date().toISOString(),
    };

    console.log('✅ MongoDB connection successful!');
    console.log(`⏱️  Connection time: ${endTime - startTime}ms`);

    return successResponse(
      connectionInfo,
      'MongoDB connection test successful'
    );
  } catch (error) {
    console.error('❌ MongoDB connection test failed:', error);
    return internalErrorResponse(error as Error);
  }
}
