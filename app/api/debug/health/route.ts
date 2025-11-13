/**
 * Health Check & Debug Endpoint
 *
 * GET /api/debug/health
 *
 * Kiểm tra:
 * - Environment variables
 * - MongoDB connection
 * - Models loading
 * - SePay configuration
 */

import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Order from '@/lib/models/Order';
import Product from '@/lib/models/Product';
import User from '@/lib/models/User';
import { SEPAY_CONFIG } from '@/lib/sepay/sepay-client';

export async function GET(request: NextRequest) {
  const checks: any = {
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    checks: {}
  };

  // 1. Environment Variables Check
  checks.checks.envVariables = {
    status: 'checking',
    variables: {
      MONGODB_URI: process.env.MONGODB_URI ? '✓ Set' : '✗ Missing',
      MONGODB_DB_NAME: process.env.MONGODB_DB_NAME || '✗ Missing',
      JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET ? '✓ Set' : '✗ Missing',
      JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET ? '✓ Set' : '✗ Missing',
      NEXT_PUBLIC_SEPAY_MERCHANT_ID: process.env.NEXT_PUBLIC_SEPAY_MERCHANT_ID ? '✓ Set' : '✗ Missing',
      SEPAY_SECRET_KEY: process.env.SEPAY_SECRET_KEY ? '✓ Set' : '✗ Missing',
      SEPAY_ENV: process.env.SEPAY_ENV || '✗ Missing',
    }
  };

  const missingEnvVars = Object.entries(checks.checks.envVariables.variables)
    .filter(([_, value]) => value === '✗ Missing')
    .map(([key]) => key);

  checks.checks.envVariables.status = missingEnvVars.length === 0 ? 'passed' : 'failed';
  checks.checks.envVariables.missingVariables = missingEnvVars;

  // 2. MongoDB Connection Check
  try {
    await dbConnect();
    checks.checks.mongodb = {
      status: 'passed',
      message: 'Connected successfully',
      dbName: process.env.MONGODB_DB_NAME
    };
  } catch (error: any) {
    checks.checks.mongodb = {
      status: 'failed',
      message: error.message,
      error: error.toString()
    };
  }

  // 3. Models Check
  checks.checks.models = {
    status: 'checking',
    models: {
      Order: Order ? '✓ Loaded' : '✗ Not loaded',
      Product: Product ? '✓ Loaded' : '✗ Not loaded',
      User: User ? '✓ Loaded' : '✗ Not loaded',
    },
    methods: {
      'Product.findById': typeof Product?.findById === 'function' ? '✓ Available' : '✗ Not available',
      'Order.create': typeof Order?.create === 'function' ? '✓ Available' : '✗ Not available',
      'User.findById': typeof User?.findById === 'function' ? '✓ Available' : '✗ Not available',
    }
  };

  const modelsLoaded = Object.values(checks.checks.models.models).every(v => v === '✓ Loaded');
  const methodsAvailable = Object.values(checks.checks.models.methods).every(v => v === '✓ Available');
  checks.checks.models.status = modelsLoaded && methodsAvailable ? 'passed' : 'failed';

  // 4. SePay Configuration Check
  checks.checks.sepay = {
    status: 'checking',
    config: {
      merchantId: SEPAY_CONFIG.merchantId ? `${SEPAY_CONFIG.merchantId.substring(0, 10)}...` : '✗ Missing',
      secretKey: SEPAY_CONFIG.secretKey ? '✓ Set (hidden)' : '✗ Missing',
      env: SEPAY_CONFIG.env,
      apiEndpoint: SEPAY_CONFIG.apiEndpoint,
      checkoutEndpoint: SEPAY_CONFIG.checkoutEndpoint
    }
  };

  checks.checks.sepay.status = SEPAY_CONFIG.merchantId && SEPAY_CONFIG.secretKey ? 'passed' : 'failed';

  // 5. Database Query Test
  if (checks.checks.mongodb.status === 'passed') {
    try {
      // Test query: Count products
      const productCount = await Product.countDocuments();
      const orderCount = await Order.countDocuments();
      const userCount = await User.countDocuments();

      checks.checks.databaseQuery = {
        status: 'passed',
        message: 'Database queries working',
        counts: {
          products: productCount,
          orders: orderCount,
          users: userCount
        }
      };
    } catch (error: any) {
      checks.checks.databaseQuery = {
        status: 'failed',
        message: 'Database query failed',
        error: error.message
      };
    }
  } else {
    checks.checks.databaseQuery = {
      status: 'skipped',
      message: 'Skipped due to MongoDB connection failure'
    };
  }

  // Overall Status
  const allPassed = Object.values(checks.checks).every((check: any) =>
    check.status === 'passed' || check.status === 'skipped'
  );

  checks.overallStatus = allPassed ? 'healthy' : 'unhealthy';

  // Return with appropriate status code
  const statusCode = allPassed ? 200 : 500;

  return NextResponse.json(checks, {
    status: statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    }
  });
}
