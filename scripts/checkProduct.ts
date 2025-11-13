import mongoose from 'mongoose';

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || '';

async function checkProduct() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Get Product model
    const productSchema = new mongoose.Schema({}, { strict: false });
    const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

    const productId = '691603395df2398936656404';

    console.log(`\n🔍 Checking product ID: ${productId}`);
    console.log('Is valid ObjectId?', mongoose.Types.ObjectId.isValid(productId));

    // Try to find the product
    const product = await Product.findById(productId);

    if (product) {
      console.log('\n✅ Product found:');
      console.log(JSON.stringify(product, null, 2));
    } else {
      console.log('\n❌ Product NOT found in database');

      // Get total products count
      const totalProducts = await Product.countDocuments();
      console.log(`\n📊 Total products in database: ${totalProducts}`);

      // Get a sample of recent products
      console.log('\n📋 Recent products (last 5):');
      const recentProducts = await Product.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('_id name isActive createdAt');

      recentProducts.forEach((p: any) => {
        console.log(`  - ${p._id} | ${p.name} | Active: ${p.isActive} | Created: ${p.createdAt}`);
      });
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

checkProduct();
