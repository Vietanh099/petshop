/**
 * Script to fix missing images in order items
 *
 * This script will:
 * 1. Find all orders with items missing images
 * 2. Look up the product and add the image URL
 * 3. Update the order in the database
 */

import mongoose from 'mongoose';
import dbConnect from '@/lib/db/mongodb';
import Order from '@/lib/models/Order';
import Product from '@/lib/models/Product';

async function fixOrderImages() {
  try {
    console.log('Connecting to database...');
    await dbConnect();

    console.log('Finding orders with missing images...');

    // Find all orders
    const orders = await Order.find({});

    console.log(`Found ${orders.length} orders to check`);

    let fixedCount = 0;
    let errorCount = 0;

    for (const order of orders) {
      let needsUpdate = false;

      for (const item of order.items) {
        // Check if image is missing or is placeholder
        if (!item.image || item.image === '/placeholder.svg' || item.image === '') {
          console.log(`Order ${order.orderNumber} - Item ${item.name} missing image`);

          try {
            // Try to find the product
            const product = await Product.findById(item.product);

            if (product && product.images && product.images.length > 0) {
              // Find primary image or use first image
              const primaryImage = product.images.find((img: any) => img.isPrimary);
              const imageUrl = primaryImage ? primaryImage.url : product.images[0].url;

              console.log(`  Found product image: ${imageUrl}`);
              item.image = imageUrl;
              needsUpdate = true;
            } else {
              console.log(`  Product not found or has no images, using placeholder`);
              item.image = '/placeholder.svg';
              needsUpdate = true;
            }
          } catch (err) {
            console.error(`  Error finding product:`, err);
            errorCount++;
            // Set to placeholder if we can't find the product
            item.image = '/placeholder.svg';
            needsUpdate = true;
          }
        }
      }

      if (needsUpdate) {
        try {
          await order.save();
          fixedCount++;
          console.log(`  ✓ Updated order ${order.orderNumber}`);
        } catch (err) {
          console.error(`  ✗ Error updating order ${order.orderNumber}:`, err);
          errorCount++;
        }
      }
    }

    console.log('\n=== Summary ===');
    console.log(`Total orders checked: ${orders.length}`);
    console.log(`Orders fixed: ${fixedCount}`);
    console.log(`Errors: ${errorCount}`);
    console.log('Done!');

  } catch (error) {
    console.error('Script error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

// Run the script
fixOrderImages();
