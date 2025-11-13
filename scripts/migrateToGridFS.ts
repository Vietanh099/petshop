/**
 * Migration Script: Filesystem to GridFS
 *
 * Purpose: Migrate existing images from /public/uploads to MongoDB GridFS
 * Run: tsx scripts/migrateToGridFS.ts
 */

import fs from 'fs';
import path from 'path';
import dbConnect from '@/lib/db/mongodb';
import { uploadToGridFS, generateGridFSUrl } from '@/lib/utils/gridfs';
import Product from '@/lib/models/Product';
import Settings from '@/lib/models/Settings';

// Counter for statistics
let stats = {
  productImages: 0,
  logoImages: 0,
  errors: 0,
  skipped: 0,
};

/**
 * Migrate product images
 */
async function migrateProductImages() {
  console.log('\n🔄 Starting product images migration...');

  try {
    const products = await Product.find({});
    console.log(`Found ${products.length} products to process`);

    for (const product of products) {
      const newImages = [];
      let hasChanges = false;

      for (const image of product.images) {
        // Check if URL is old format (/uploads/...)
        if (image.url.startsWith('/uploads/')) {
          const filePath = path.join(process.cwd(), 'public', image.url);

          if (fs.existsSync(filePath)) {
            try {
              // Read file
              const buffer = fs.readFileSync(filePath);

              // Detect MIME type
              const extension = path.extname(image.url).toLowerCase();
              const mimeType = extension === '.png' ? 'image/png' :
                              extension === '.webp' ? 'image/webp' :
                              extension === '.jpg' || extension === '.jpeg' ? 'image/jpeg' :
                              'image/jpeg';

              // Upload to GridFS
              const fileId = await uploadToGridFS(buffer, path.basename(image.url), {
                mimeType,
                category: 'product',
                originalUrl: image.url,
              });

              // Generate new URL
              const newUrl = generateGridFSUrl(fileId);

              newImages.push({
                url: newUrl,
                alt: image.alt || '',
                isPrimary: image.isPrimary,
              });

              console.log(`  ✅ Migrated: ${image.url} -> ${newUrl}`);
              stats.productImages++;
              hasChanges = true;

            } catch (error: any) {
              console.error(`  ❌ Error migrating ${image.url}:`, error.message);
              stats.errors++;
              // Keep old URL if migration fails
              newImages.push(image);
            }
          } else {
            console.warn(`  ⚠️  File not found: ${filePath}`);
            stats.skipped++;
            // Keep old URL
            newImages.push(image);
          }
        } else if (image.url.startsWith('/api/images/')) {
          // Already migrated
          console.log(`  ⏭️  Already migrated: ${image.url}`);
          newImages.push(image);
        } else {
          // External URL or other format
          console.log(`  ⏭️  Keeping URL as-is: ${image.url}`);
          newImages.push(image);
        }
      }

      // Update product if there were changes
      if (hasChanges) {
        product.images = newImages;
        await product.save();
        console.log(`  💾 Updated product: ${product.name} (ID: ${product._id})`);
      }
    }

    console.log('\n✅ Product images migration completed!');

  } catch (error: any) {
    console.error('\n❌ Product images migration failed:', error);
    throw error;
  }
}

/**
 * Migrate settings images (logo, favicon, logoDark)
 */
async function migrateSettingsImages() {
  console.log('\n🔄 Starting settings images migration...');

  try {
    const settings = await Settings.getSettings();
    let hasChanges = false;

    // Migrate logo
    if (settings.logo?.url?.startsWith('/uploads/')) {
      const filePath = path.join(process.cwd(), 'public', settings.logo.url);

      if (fs.existsSync(filePath)) {
        try {
          const buffer = fs.readFileSync(filePath);
          const fileId = await uploadToGridFS(buffer, path.basename(settings.logo.url), {
            mimeType: settings.logo.mimeType || 'image/png',
            category: 'logo',
            width: settings.logo.width,
            height: settings.logo.height,
            originalUrl: settings.logo.url,
          });

          const newUrl = generateGridFSUrl(fileId);
          settings.logo.url = newUrl;

          console.log(`  ✅ Migrated logo: ${newUrl}`);
          stats.logoImages++;
          hasChanges = true;

        } catch (error: any) {
          console.error(`  ❌ Error migrating logo:`, error.message);
          stats.errors++;
        }
      } else {
        console.warn(`  ⚠️  Logo file not found: ${filePath}`);
        stats.skipped++;
      }
    }

    // Migrate favicon
    if (settings.favicon?.url?.startsWith('/uploads/')) {
      const filePath = path.join(process.cwd(), 'public', settings.favicon.url);

      if (fs.existsSync(filePath)) {
        try {
          const buffer = fs.readFileSync(filePath);
          const fileId = await uploadToGridFS(buffer, path.basename(settings.favicon.url), {
            mimeType: settings.favicon.mimeType || 'image/png',
            category: 'favicon',
            width: settings.favicon.width,
            height: settings.favicon.height,
            originalUrl: settings.favicon.url,
          });

          const newUrl = generateGridFSUrl(fileId);
          settings.favicon.url = newUrl;

          console.log(`  ✅ Migrated favicon: ${newUrl}`);
          stats.logoImages++;
          hasChanges = true;

        } catch (error: any) {
          console.error(`  ❌ Error migrating favicon:`, error.message);
          stats.errors++;
        }
      } else {
        console.warn(`  ⚠️  Favicon file not found: ${filePath}`);
        stats.skipped++;
      }
    }

    // Migrate logoDark
    if (settings.logoDark?.url?.startsWith('/uploads/')) {
      const filePath = path.join(process.cwd(), 'public', settings.logoDark.url);

      if (fs.existsSync(filePath)) {
        try {
          const buffer = fs.readFileSync(filePath);
          const fileId = await uploadToGridFS(buffer, path.basename(settings.logoDark.url), {
            mimeType: settings.logoDark.mimeType || 'image/png',
            category: 'logo',
            width: settings.logoDark.width,
            height: settings.logoDark.height,
            originalUrl: settings.logoDark.url,
          });

          const newUrl = generateGridFSUrl(fileId);
          settings.logoDark.url = newUrl;

          console.log(`  ✅ Migrated logoDark: ${newUrl}`);
          stats.logoImages++;
          hasChanges = true;

        } catch (error: any) {
          console.error(`  ❌ Error migrating logoDark:`, error.message);
          stats.errors++;
        }
      } else {
        console.warn(`  ⚠️  LogoDark file not found: ${filePath}`);
        stats.skipped++;
      }
    }

    // Save settings if there were changes
    if (hasChanges) {
      await settings.save();
      console.log('  💾 Settings updated');
    }

    console.log('\n✅ Settings images migration completed!');

  } catch (error: any) {
    console.error('\n❌ Settings images migration failed:', error);
    throw error;
  }
}

/**
 * Main migration function
 */
async function runMigration() {
  console.log('╔═══════════════════════════════════════════════════════╗');
  console.log('║   GridFS Migration Script                            ║');
  console.log('║   Migrate images from filesystem to MongoDB          ║');
  console.log('╚═══════════════════════════════════════════════════════╝');

  try {
    // Connect to MongoDB
    console.log('\n🔌 Connecting to MongoDB...');
    await dbConnect();
    console.log('✅ Connected to MongoDB');

    // Run migrations
    await migrateProductImages();
    await migrateSettingsImages();

    // Print statistics
    console.log('\n╔═══════════════════════════════════════════════════════╗');
    console.log('║   Migration Statistics                                ║');
    console.log('╠═══════════════════════════════════════════════════════╣');
    console.log(`║   Product Images Migrated: ${stats.productImages.toString().padStart(23)} ║`);
    console.log(`║   Logo Images Migrated:    ${stats.logoImages.toString().padStart(23)} ║`);
    console.log(`║   Errors:                  ${stats.errors.toString().padStart(23)} ║`);
    console.log(`║   Skipped:                 ${stats.skipped.toString().padStart(23)} ║`);
    console.log('╚═══════════════════════════════════════════════════════╝');

    console.log('\n✅ Migration completed successfully!');
    console.log('\n📋 Next steps:');
    console.log('   1. Verify images display correctly on website');
    console.log('   2. Check MongoDB collections: images.files, images.chunks');
    console.log('   3. Backup old /public/uploads directory');
    console.log('   4. Deploy to production');

    process.exit(0);

  } catch (error: any) {
    console.error('\n❌ Migration failed:', error);
    console.error('\nStack trace:', error.stack);
    process.exit(1);
  }
}

// Run migration if executed directly
if (require.main === module) {
  runMigration();
}

export { runMigration, migrateProductImages, migrateSettingsImages };
