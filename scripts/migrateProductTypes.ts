/**
 * Migration Script: Add productType to existing products
 *
 * Run with: tsx -r dotenv/config scripts/migrateProductTypes.ts dotenv_config_path=.env.local
 *
 * This script updates all products in the database that don't have a productType field
 * and sets it to 'accessory' as default.
 */

import mongoose from 'mongoose';
import Product from '../lib/models/Product';

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || '';
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || 'suameviet';

async function migrateProductTypes() {
  console.log('🚀 Starting Product Type Migration...\n');

  try {
    // Connect to MongoDB
    console.log('📡 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, {
      dbName: MONGODB_DB_NAME,
    });
    console.log('✅ Connected to MongoDB\n');

    // Find all products without productType
    console.log('🔍 Finding products without productType...');
    const productsWithoutType = await Product.find({
      $or: [
        { productType: { $exists: false } },
        { productType: null },
        { productType: '' }
      ]
    });

    console.log(`📦 Found ${productsWithoutType.length} products to migrate\n`);

    if (productsWithoutType.length === 0) {
      console.log('✨ All products already have productType. Migration not needed.');
      return;
    }

    // Update products
    let successCount = 0;
    let errorCount = 0;

    for (const product of productsWithoutType) {
      try {
        // Determine productType based on product name/category (smart detection)
        let suggestedType = 'accessory'; // default

        const nameLower = product.name.toLowerCase();
        const descLower = product.description?.toLowerCase() || '';

        // Smart detection based on product name/description
        if (nameLower.includes('dog') || nameLower.includes('cat') || nameLower.includes('pet') ||
            nameLower.includes('puppy') || nameLower.includes('kitten')) {
          if (nameLower.includes('food') || nameLower.includes('thức ăn')) {
            suggestedType = 'food';
          } else if (nameLower.includes('toy') || nameLower.includes('đồ chơi')) {
            suggestedType = 'toy';
          } else if (nameLower.includes('cage') || nameLower.includes('chuồng')) {
            suggestedType = 'cage';
          } else if (nameLower.includes('clothing') || nameLower.includes('quần áo')) {
            suggestedType = 'clothing';
          } else if (nameLower.includes('health') || nameLower.includes('vitamin') ||
                     nameLower.includes('medicine') || nameLower.includes('thuốc')) {
            suggestedType = 'healthcare';
          } else {
            suggestedType = 'accessory';
          }
        } else if (nameLower.includes('food') || nameLower.includes('thức ăn')) {
          suggestedType = 'food';
        } else if (nameLower.includes('toy') || nameLower.includes('đồ chơi')) {
          suggestedType = 'toy';
        } else if (nameLower.includes('cage') || nameLower.includes('chuồng')) {
          suggestedType = 'cage';
        } else if (nameLower.includes('clothing') || nameLower.includes('quần áo')) {
          suggestedType = 'clothing';
        } else if (nameLower.includes('health') || nameLower.includes('vitamin') ||
                   nameLower.includes('medicine') || nameLower.includes('thuốc')) {
          suggestedType = 'healthcare';
        }

        // Update product
        product.productType = suggestedType as any;
        await product.save();

        successCount++;
        console.log(`✅ Updated: ${product.name} → ${suggestedType}`);
      } catch (error: any) {
        errorCount++;
        console.error(`❌ Error updating ${product.name}:`, error.message);
      }
    }

    console.log('\n📊 Migration Summary:');
    console.log(`  ✅ Successfully migrated: ${successCount}`);
    console.log(`  ❌ Failed: ${errorCount}`);
    console.log(`  📦 Total processed: ${productsWithoutType.length}`);

  } catch (error: any) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('\n📡 Disconnected from MongoDB');
    console.log('✨ Migration completed!\n');
  }
}

// Run migration
migrateProductTypes()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
