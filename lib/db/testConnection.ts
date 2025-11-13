/**
 * MongoDB Connection Test Script
 *
 * Run this script to test MongoDB connection
 * Usage: npx ts-node lib/db/testConnection.ts
 */

import dbConnect, { getConnectionState } from './mongodb';

async function testConnection() {
  console.log('🔍 Testing MongoDB connection...\n');

  try {
    console.log('Current connection state:', getConnectionState());

    const startTime = Date.now();
    await dbConnect();
    const endTime = Date.now();

    console.log('\n✅ MongoDB connection successful!');
    console.log(`⏱️  Connection time: ${endTime - startTime}ms`);
    console.log('📊 Connection state:', getConnectionState());

    // Get connection details
    const db = (await dbConnect()).connection.db;
    if (db) {
      console.log('\n📦 Database Details:');
      console.log('   Database name:', db.databaseName);

      // List collections
      const collections = await db.listCollections().toArray();
      console.log('\n📚 Collections:', collections.length);
      if (collections.length > 0) {
        collections.forEach((col) => {
          console.log(`   - ${col.name}`);
        });
      } else {
        console.log('   No collections yet (fresh database)');
      }

      // Test a simple query
      console.log('\n🧪 Testing database query...');
      const testResult = await db.admin().ping();
      console.log('   Ping result:', testResult);
    }

    console.log('\n✨ All tests passed!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ MongoDB connection failed:');
    console.error(error);
    process.exit(1);
  }
}

// Run the test
testConnection();
