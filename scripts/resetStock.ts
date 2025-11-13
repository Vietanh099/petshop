/**
 * Reset Stock Script
 * Cập nhật lại số lượng stock cho tất cả sản phẩm
 */

import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

import mongoose from 'mongoose';
import Product from '../lib/models/Product';
import dbConnect from '../lib/db/mongodb';

async function resetStock() {
  try {
    console.log('🔄 Starting stock reset...\n');

    // Connect to database
    await dbConnect();
    console.log('✅ Connected to MongoDB\n');

    // Update all products with 0 stock to default values
    console.log('📦 Resetting stock for products...');

    // Get all products
    const products = await Product.find({});

    let updatedCount = 0;
    for (const product of products) {
      if (product.stock === 0) {
        // Set default stock based on product type
        let newStock = 50; // Default for most products

        if (product.productType === 'pet') {
          newStock = 3; // Live pets - limited stock
        } else if (product.productType === 'food') {
          newStock = 80; // Food - high stock
        } else if (product.productType === 'toy') {
          newStock = 150; // Toys - high stock
        } else if (product.productType === 'cage') {
          newStock = 15; // Cages - medium stock
        } else if (product.productType === 'accessory') {
          newStock = 50; // Accessories - medium stock
        } else if (product.productType === 'healthcare') {
          newStock = 70; // Healthcare - medium-high stock
        }

        product.stock = newStock;
        await product.save();
        updatedCount++;
        console.log(`   ✓ Updated "${product.name}" - Stock: ${newStock}`);
      }
    }

    if (updatedCount === 0) {
      console.log('   ℹ️  All products have stock > 0. No updates needed.');
    } else {
      console.log(`\n✅ Reset stock for ${updatedCount} products`);
    }

    console.log('\n📊 Current Stock Summary:');
    const stockSummary = await Product.aggregate([
      {
        $group: {
          _id: '$productType',
          totalProducts: { $sum: 1 },
          totalStock: { $sum: '$stock' },
          avgStock: { $avg: '$stock' }
        }
      }
    ]);

    stockSummary.forEach(item => {
      console.log(`   - ${item._id || 'unknown'}: ${item.totalProducts} products, ${item.totalStock} total stock, ${Math.round(item.avgStock)} avg`);
    });

    console.log('\n🎉 Stock reset completed successfully!\n');

    // Disconnect
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');

  } catch (error) {
    console.error('❌ Error resetting stock:', error);
    process.exit(1);
  }
}

// Run reset
resetStock();
