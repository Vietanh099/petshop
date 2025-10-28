/**
 * Database Seeding Script
 *
 * Run with: npx tsx scripts/seedDatabase.ts
 *
 * This script populates the MongoDB database with:
 * - Demo admin and customer accounts
 * - Product categories
 * - Sample products
 */

import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

import mongoose from 'mongoose';
import User from '../lib/models/User';
import Category from '../lib/models/Category';
import Product from '../lib/models/Product';
import dbConnect from '../lib/db/mongodb';

// Demo Users
const demoUsers = [
  {
    email: 'admin@suameviet.com',
    password: 'admin123', // Will be hashed by the model
    fullName: 'Quản Trị Viên',
    phone: '0901234567',
    role: 'admin',
    isVerified: true,
    isActive: true,
  },
  {
    email: 'user@suameviet.com',
    password: 'user123', // Will be hashed by the model
    fullName: 'Nguyễn Thị Lan',
    phone: '0912345678',
    role: 'customer',
    isVerified: true,
    isActive: true,
  },
  {
    email: 'nhanvien@suameviet.com',
    password: 'nhanvien123',
    fullName: 'Nhân Viên',
    phone: '0923456789',
    role: 'staff',
    isVerified: true,
    isActive: true,
  },
];

// Product Categories
const categories = [
  {
    name: 'Sữa bột',
    slug: 'sua-bot',
    description: 'Sữa công thức dành cho trẻ em các độ tuổi',
    icon: '🍼',
    isActive: true,
  },
  {
    name: 'Dinh dưỡng',
    slug: 'dinh-duong',
    description: 'Thực phẩm dinh dưỡng bổ sung cho bé',
    icon: '🥗',
    isActive: true,
  },
  {
    name: 'Đồ dùng',
    slug: 'do-dung',
    description: 'Đồ dùng chăm sóc bé',
    icon: '🍶',
    isActive: true,
  },
];

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...\n');

    // Connect to database
    await dbConnect();
    console.log('✅ Connected to MongoDB\n');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    console.log('✅ Existing data cleared\n');

    // Seed Users
    console.log('👥 Creating demo users...');
    const createdUsers = await User.create(demoUsers);
    console.log(`✅ Created ${createdUsers.length} users:`);
    createdUsers.forEach(user => {
      console.log(`   - ${user.fullName} (${user.email}) - Role: ${user.role}`);
    });
    console.log('');

    // Seed Categories
    console.log('📁 Creating categories...');
    const createdCategories = await Category.create(categories);
    console.log(`✅ Created ${createdCategories.length} categories:`);
    createdCategories.forEach(cat => {
      console.log(`   - ${cat.name} (${cat.slug})`);
    });
    console.log('');

    // Get category IDs for products
    const suaBotCategory = createdCategories.find(c => c.slug === 'sua-bot')?._id;
    const dinhDuongCategory = createdCategories.find(c => c.slug === 'dinh-duong')?._id;
    const doDungCategory = createdCategories.find(c => c.slug === 'do-dung')?._id;

    // Seed Products
    console.log('📦 Creating sample products...');
    const products = [
      {
        name: 'Sữa Enfamil A+ 1 - 900g',
        description: 'Sữa công thức Enfamil A+ 1 dành cho trẻ từ 0-6 tháng tuổi, bổ sung DHA và ARA giúp phát triển não bộ và thị giác.',
        price: 485000,
        originalPrice: 520000,
        category: suaBotCategory,
        ageGroup: '0-6',
        brand: 'Enfamil',
        origin: 'Mỹ',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Enfamil A+ 1', isPrimary: true }
        ],
        stock: 50,
        sku: 'ENF-A1-900',
        featured: true,
        isActive: true,
        rating: 4.8,
        reviewCount: 125,
      },
      {
        name: 'Sữa Similac Gain Plus 900g',
        description: 'Sữa Similac Gain Plus với hệ dưỡng chất IQ Plus giúp bé phát triển trí não và tăng cân khỏe mạnh.',
        price: 425000,
        originalPrice: 450000,
        category: suaBotCategory,
        ageGroup: '6-12',
        brand: 'Similac',
        origin: 'Mỹ',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Similac Gain Plus', isPrimary: true }
        ],
        stock: 45,
        sku: 'SIM-GP-900',
        featured: true,
        isActive: true,
        rating: 4.7,
        reviewCount: 98,
      },
      {
        name: 'Sữa Aptamil Essensis 800g',
        description: 'Sữa Aptamil Essensis với công thức HMO giúp tăng cường hệ miễn dịch tự nhiên cho bé.',
        price: 565000,
        originalPrice: 565000,
        category: suaBotCategory,
        ageGroup: '0-6',
        brand: 'Aptamil',
        origin: 'Đức',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Aptamil Essensis', isPrimary: true }
        ],
        stock: 30,
        sku: 'APT-ESS-800',
        featured: true,
        isActive: true,
        rating: 4.9,
        reviewCount: 156,
      },
      {
        name: 'Sữa Nan Optipro 3 - 900g',
        description: 'Sữa Nan Optipro 3 với công nghệ Optipro giúp tối ưu hóa sự phát triển của bé từ 1-3 tuổi.',
        price: 395000,
        originalPrice: 420000,
        category: suaBotCategory,
        ageGroup: '1-3',
        brand: 'Nan',
        origin: 'Thụy Sĩ',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Nan Optipro 3', isPrimary: true }
        ],
        stock: 60,
        sku: 'NAN-OP3-900',
        featured: false,
        isActive: true,
        rating: 4.6,
        reviewCount: 87,
      },
      {
        name: 'Sữa Vinamilk Dielac Alpha Gold 4 - 900g',
        description: 'Sữa Dielac Alpha Gold 4 với hệ dưỡng chất Alpha Lipid giúp bé phát triển toàn diện.',
        price: 285000,
        originalPrice: 310000,
        category: suaBotCategory,
        ageGroup: '1-3',
        brand: 'Vinamilk',
        origin: 'Việt Nam',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Dielac Alpha Gold 4', isPrimary: true }
        ],
        stock: 80,
        sku: 'VNM-DAG4-900',
        featured: true,
        isActive: true,
        rating: 4.5,
        reviewCount: 234,
      },
      {
        name: 'Bột ăn dặm Heinz 200g - Vị gà rau củ',
        description: 'Bột ăn dặm Heinz với thành phần tự nhiên, không chất bảo quản, phù hợp cho bé từ 6 tháng.',
        price: 85000,
        originalPrice: 85000,
        category: dinhDuongCategory,
        ageGroup: '6-12',
        brand: 'Heinz',
        origin: 'Úc',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Heinz Baby Food', isPrimary: true }
        ],
        stock: 100,
        sku: 'HNZ-BF-200',
        featured: false,
        isActive: true,
        rating: 4.6,
        reviewCount: 67,
      },
      {
        name: 'Váng sữa Nutricare 100g',
        description: 'Váng sữa Nutricare giàu canxi và vitamin D giúp bé phát triển xương chắc khỏe.',
        price: 125000,
        originalPrice: 140000,
        category: dinhDuongCategory,
        ageGroup: '6-12',
        brand: 'Nutricare',
        origin: 'Việt Nam',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Nutricare Cheese', isPrimary: true }
        ],
        stock: 70,
        sku: 'NTC-CH-100',
        featured: true,
        isActive: true,
        rating: 4.7,
        reviewCount: 89,
      },
      {
        name: 'Vitamin D3 Ostelin Kids 90 viên',
        description: 'Vitamin D3 Ostelin Kids giúp tăng cường hấp thu canxi, phát triển xương và răng cho bé.',
        price: 385000,
        originalPrice: 385000,
        category: dinhDuongCategory,
        ageGroup: '1-3',
        brand: 'Ostelin',
        origin: 'Úc',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Ostelin Vitamin D3', isPrimary: true }
        ],
        stock: 45,
        sku: 'OST-VD3-90',
        featured: true,
        isActive: true,
        rating: 4.9,
        reviewCount: 145,
      },
      {
        name: 'Bình sữa Comotomo 250ml',
        description: 'Bình sữa Comotomo thiết kế mềm mại như vú mẹ, chống đầy hơi hiệu quả.',
        price: 385000,
        originalPrice: 420000,
        category: doDungCategory,
        ageGroup: '0-6',
        brand: 'Comotomo',
        origin: 'Hàn Quốc',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Comotomo Bottle', isPrimary: true }
        ],
        stock: 35,
        sku: 'CMT-BT-250',
        featured: false,
        isActive: true,
        rating: 4.8,
        reviewCount: 112,
      },
      {
        name: 'Máy hâm sữa Fatzbaby 2 bình',
        description: 'Máy hâm sữa Fatzbaby với công nghệ hâm nóng đều, bảo vệ dưỡng chất trong sữa.',
        price: 485000,
        originalPrice: 550000,
        category: doDungCategory,
        ageGroup: '0-6',
        brand: 'Fatzbaby',
        origin: 'Hàn Quốc',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Fatzbaby Warmer', isPrimary: true }
        ],
        stock: 25,
        sku: 'FTZ-WM-2B',
        featured: true,
        isActive: true,
        rating: 4.6,
        reviewCount: 78,
      },
    ];

    const createdProducts = await Product.create(products);
    console.log(`✅ Created ${createdProducts.length} products`);
    console.log('');

    // Summary
    console.log('📊 Seeding Summary:');
    console.log(`   ✅ Users: ${createdUsers.length}`);
    console.log(`   ✅ Categories: ${createdCategories.length}`);
    console.log(`   ✅ Products: ${createdProducts.length}`);
    console.log('');
    console.log('🎉 Database seeding completed successfully!\n');

    // Disconnect
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run seeding
seedDatabase();
