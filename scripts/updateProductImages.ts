/**
 * Script to update product images from placeholder to real product images
 *
 * This script updates all products that have placeholder images
 * with real product images from unsplash or similar sources
 */

require('dotenv').config({ path: '.env.local' });
import mongoose from 'mongoose';
import Product from '../lib/models/Product';
import dbConnect from '../lib/db/mongodb';

// Product image URLs for different categories
const productImages: { [key: string]: string[] } = {
  // Sữa bột (Formula milk)
  'enfamil': [
    'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=800',
    'https://images.unsplash.com/photo-1563522805681-2fe05a6e81d3?w=800',
  ],
  'similac': [
    'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=800',
  ],
  'nan': [
    'https://images.unsplash.com/photo-1563522805681-2fe05a6e81d3?w=800',
  ],
  'vinamilk': [
    'https://images.unsplash.com/photo-1563522805681-2fe05a6e81d3?w=800',
  ],
  'abbott': [
    'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=800',
  ],

  // Dinh dưỡng (Nutrition)
  'nutricare': [
    'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=800',
  ],
  'pediasure': [
    'https://images.unsplash.com/photo-1563522805681-2fe05a6e81d3?w=800',
  ],
  'dielac': [
    'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=800',
  ],

  // Đồ dùng (Baby products)
  'fatzbaby': [
    'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=800',
  ],
  'philips': [
    'https://images.unsplash.com/photo-1551836022-4c4c79ecde51?w=800',
  ],
  'tommee': [
    'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=800',
  ],

  // Default baby product images
  'default': [
    'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=800',
    'https://images.unsplash.com/photo-1551836022-4c4c79ecde51?w=800',
    'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=800',
    'https://images.unsplash.com/photo-1563522805681-2fe05a6e81d3?w=800',
  ],
};

async function updateProductImages() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await dbConnect();
    console.log('✅ Connected to MongoDB\n');

    // Find all products with placeholder images
    const products = await Product.find({
      'images.url': { $regex: /placeholder\.svg/ }
    });

    console.log(`📦 Found ${products.length} products with placeholder images\n`);

    let updated = 0;

    for (const product of products) {
      // Get brand name in lowercase
      const brandKey = product.brand.toLowerCase().replace(/\s+/g, '');

      // Find matching image or use default
      let imageUrl = productImages[brandKey]?.[0] || productImages['default'][updated % productImages['default'].length];

      // Update product images
      product.images = [
        {
          url: imageUrl,
          alt: product.name,
          isPrimary: true,
        }
      ];

      await product.save();
      updated++;

      console.log(`✅ Updated: ${product.name}`);
      console.log(`   Brand: ${product.brand}`);
      console.log(`   New image: ${imageUrl}\n`);
    }

    console.log(`\n✨ Successfully updated ${updated} products!`);

    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');

  } catch (error) {
    console.error('❌ Error updating product images:', error);
    process.exit(1);
  }
}

// Run the update
updateProductImages();
