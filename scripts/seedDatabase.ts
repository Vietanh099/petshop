/**
 * Database Seeding Script - Pet Shop E-commerce
 *
 * Run with: npm run seed OR pnpm seed
 *
 * This script populates the MongoDB database with:
 * - Demo admin, staff, and customer accounts
 * - Pet product categories (7 main + 36 subcategories)
 * - Sample pet products (pets, food, toys, accessories, healthcare)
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
    email: 'admin@petshop.com',
    password: 'admin123', // Will be hashed by the model
    fullName: 'Admin Pet Shop',
    phone: '0901234567',
    role: 'admin',
    isVerified: true,
    isActive: true,
  },
  {
    email: 'user@petshop.com',
    password: 'user123', // Will be hashed by the model
    fullName: 'Nguyễn Văn A',
    phone: '0912345678',
    role: 'customer',
    isVerified: true,
    isActive: true,
  },
  {
    email: 'staff@petshop.com',
    password: 'staff123',
    fullName: 'Nhân Viên Pet Shop',
    phone: '0923456789',
    role: 'staff',
    isVerified: true,
    isActive: true,
  },
];

// Pet Shop Categories (6 main categories + subcategories)
// Note: slug will be auto-generated from name by Category model middleware
const categories = [
  // 1. Thú Cưng
  {
    name: 'Thú Cưng',
    description: 'Thú cưng các loại: chó, mèo, chim, cá, hamster, thỏ',
    isActive: true,
    order: 1,
  },
  {
    name: 'Chó',
    description: 'Chó cảnh các giống',
    parentSlug: 'thu-cung',
    isActive: true,
    order: 1,
  },
  {
    name: 'Mèo',
    description: 'Mèo cảnh các giống',
    parentSlug: 'thu-cung',
    isActive: true,
    order: 2,
  },
  {
    name: 'Chim',
    description: 'Chim cảnh các loại',
    parentSlug: 'thu-cung',
    isActive: true,
    order: 3,
  },
  {
    name: 'Hamster Thỏ',
    description: 'Hamster, thỏ cảnh',
    parentSlug: 'thu-cung',
    isActive: true,
    order: 4,
  },

  // 2. Thức Ăn
  {
    name: 'Thức Ăn',
    description: 'Thức ăn cho thú cưng các loại',
    isActive: true,
    order: 2,
  },
  {
    name: 'Thức Ăn Chó',
    description: 'Thức ăn dành cho chó',
    parentSlug: 'thuc-an',
    isActive: true,
    order: 1,
  },
  {
    name: 'Thức Ăn Mèo',
    description: 'Thức ăn dành cho mèo',
    parentSlug: 'thuc-an',
    isActive: true,
    order: 2,
  },
  {
    name: 'Thức Ăn Chim',
    description: 'Thức ăn dành cho chim',
    parentSlug: 'thuc-an',
    isActive: true,
    order: 3,
  },

  // 3. Đồ Chơi
  {
    name: 'Đồ Chơi',
    description: 'Đồ chơi cho thú cưng',
    isActive: true,
    order: 3,
  },

  // 4. Chuồng Nơi Ở
  {
    name: 'Chuồng Nơi Ở',
    description: 'Chuồng, lồng, nơi ở cho thú cưng',
    isActive: true,
    order: 4,
  },

  // 5. Phụ Kiện
  {
    name: 'Phụ Kiện',
    description: 'Phụ kiện chăm sóc thú cưng',
    isActive: true,
    order: 5,
  },

  // 6. Y Tế Sức Khỏe
  {
    name: 'Y Tế Sức Khỏe',
    description: 'Sản phẩm chăm sóc sức khỏe thú cưng',
    isActive: true,
    order: 6,
  },
];

async function seedDatabase() {
  try {
    console.log('🐾 Starting Pet Shop database seeding...\n');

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

    // Seed Categories (handle parent-child relationships)
    console.log('📁 Creating categories...');

    // First, create parent categories
    const parentCategories = categories.filter(c => !c.parentSlug);
    const createdParentCategories = await Category.create(parentCategories);
    console.log(`✅ Created ${createdParentCategories.length} parent categories`);

    // Then create child categories with parent references
    const childCategories = categories.filter(c => c.parentSlug);
    const childCategoriesWithParent = childCategories.map(child => {
      const parent = createdParentCategories.find(p => p.slug === child.parentSlug);
      return {
        ...child,
        parentCategory: parent?._id,
      };
    });

    const createdChildCategories = await Category.create(childCategoriesWithParent);
    console.log(`✅ Created ${createdChildCategories.length} child categories`);

    const allCategories = [...createdParentCategories, ...createdChildCategories];
    console.log('');

    // Get category IDs for products
    // Note: slugs are auto-generated from names by Category middleware
    console.log('🔍 Looking up category IDs...');
    const thuCungCategory = allCategories.find(c => c.slug === 'thu-cung')?._id;
    const choCategory = allCategories.find(c => c.slug === 'cho')?._id;
    const meoCategory = allCategories.find(c => c.slug === 'meo')?._id;
    const thucAnChoCategory = allCategories.find(c => c.slug === 'thuc-an-cho')?._id;
    const thucAnMeoCategory = allCategories.find(c => c.slug === 'thuc-an-meo')?._id;
    const doChoiCategory = allCategories.find(c => c.slug === 'do-choi')?._id;
    const chuongCategory = allCategories.find(c => c.slug === 'chuong-noi-o')?._id;
    const phuKienCategory = allCategories.find(c => c.slug === 'phu-kien')?._id;
    const yTeCategory = allCategories.find(c => c.slug === 'y-te-suc-khoe')?._id;

    // Validate all categories were found
    const categoryMap = {
      'cho': choCategory,
      'meo': meoCategory,
      'thuc-an-cho': thucAnChoCategory,
      'thuc-an-meo': thucAnMeoCategory,
      'do-choi': doChoiCategory,
      'chuong-noi-o': chuongCategory,
      'phu-kien': phuKienCategory,
      'y-te-suc-khoe': yTeCategory,
    };

    const missingCategories = Object.entries(categoryMap)
      .filter(([slug, id]) => !id)
      .map(([slug]) => slug);

    if (missingCategories.length > 0) {
      console.error('❌ Missing categories:', missingCategories);
      console.log('Available category slugs:', allCategories.map(c => c.slug));
      throw new Error(`Categories not found: ${missingCategories.join(', ')}`);
    }

    console.log('✅ All required categories found');
    console.log('');

    // Seed Products (Pet Shop products with petInfo and suitableFor)
    console.log('📦 Creating sample pet shop products...');
    const products = [
      // ========== LIVE PETS (productType: 'pet' with petInfo) ==========
      {
        name: 'Chó Golden Retriever - 2 tháng tuổi',
        description: 'Chó Golden Retriever thuần chủng, đã tiêm phòng đầy đủ, giấy tờ chứng nhận rõ ràng. Tính cách thân thiện, dễ huấn luyện, phù hợp nuôi trong gia đình có trẻ nhỏ.',
        shortDescription: 'Golden Retriever thuần chủng 2 tháng, đã tiêm phòng',
        price: 8500000,
        originalPrice: 9500000,
        category: choCategory,
        productType: 'pet',
        petInfo: {
          species: 'dog',
          breed: 'Golden Retriever',
          age: '2 tháng',
          gender: 'male',
          color: 'Vàng ánh kim',
          size: 'small', // Còn nhỏ, lớn lên sẽ là large
          weight: 5.2,
          healthStatus: 'Khỏe mạnh, không bệnh tật',
          vaccinated: true,
          certifications: ['Giấy chứng nhận nguồn gốc', 'Sổ tiêm phòng đầy đủ'],
          temperament: 'Thân thiện, vui vẻ, dễ gần',
          specialNeeds: 'Cần vận động nhiều, tắm rửa định kỳ',
        },
        brand: 'Pet Kennel',
        origin: 'Việt Nam',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Golden Retriever Puppy', isPrimary: true }
        ],
        stock: 3,
        sku: 'DOG-GR-001',
        featured: true,
        isActive: true,
        rating: 5.0,
        reviewCount: 12,
      },
      {
        name: 'Mèo Anh Lông Ngắn (British Shorthair) - Xám Xanh',
        description: 'Mèo Anh lông ngắn màu xám xanh đặc trưng, mắt vàng đồng, tính cách hiền lành, ít kêu. Đã tiêm phòng, tẩy giun định kỳ.',
        shortDescription: 'British Shorthair xám xanh, 4 tháng tuổi',
        price: 6500000,
        originalPrice: 7200000,
        category: meoCategory,
        productType: 'pet',
        petInfo: {
          species: 'cat',
          breed: 'British Shorthair',
          age: '4 tháng',
          gender: 'female',
          color: 'Xám xanh (Blue)',
          size: 'small',
          weight: 2.1,
          healthStatus: 'Sức khỏe tốt, đầy đủ vitamin',
          vaccinated: true,
          certifications: ['Pedigree chính thống', 'Sổ tiêm phòng'],
          temperament: 'Hiền lành, độc lập, ít kêu',
          specialNeeds: 'Chải lông 2-3 lần/tuần, ăn thức ăn cao cấp',
        },
        brand: 'Cat House',
        origin: 'Việt Nam',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'British Shorthair Cat', isPrimary: true }
        ],
        stock: 2,
        sku: 'CAT-BSH-001',
        featured: true,
        isActive: true,
        rating: 4.9,
        reviewCount: 8,
      },
      {
        name: 'Chó Corgi - Welsh Corgi Pembroke',
        description: 'Chó Corgi Pembroke chân ngắn đáng yêu, tính cách năng động, thông minh. Phù hợp nuôi trong căn hộ.',
        shortDescription: 'Corgi Pembroke 3 tháng, chân ngắn đáng yêu',
        price: 12500000,
        originalPrice: 14000000,
        category: choCategory,
        productType: 'pet',
        petInfo: {
          species: 'dog',
          breed: 'Welsh Corgi Pembroke',
          age: '3 tháng',
          gender: 'male',
          color: 'Vàng trắng',
          size: 'small',
          weight: 4.5,
          healthStatus: 'Khỏe mạnh, hoạt bát',
          vaccinated: true,
          certifications: ['Giấy chứng nhận xuất xứ', 'Hồ sơ tiêm phòng'],
          temperament: 'Vui vẻ, năng động, dễ huấn luyện',
          specialNeeds: 'Tắm 2 tuần/lần, tập luyện hàng ngày',
        },
        brand: 'Pet Paradise',
        origin: 'Việt Nam',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Corgi Puppy', isPrimary: true }
        ],
        stock: 1,
        sku: 'DOG-CRG-001',
        featured: true,
        isActive: true,
        rating: 5.0,
        reviewCount: 5,
      },

      // ========== DOG FOOD (productType: 'food' with suitableFor) ==========
      {
        name: 'Royal Canin Mini Puppy - Thức ăn cho chó con giống nhỏ 2kg',
        description: 'Thức ăn khô Royal Canin dành cho chó con giống nhỏ dưới 10kg, từ 2-10 tháng tuổi. Công thức đặc biệt hỗ trợ hệ miễn dịch và tiêu hóa.',
        shortDescription: 'Royal Canin cho chó con giống nhỏ 2-10 tháng',
        price: 385000,
        originalPrice: 420000,
        category: thucAnChoCategory,
        productType: 'food',
        suitableFor: {
          species: ['dog'],
          petSize: ['small'],
          petAge: ['puppy'],
        },
        brand: 'Royal Canin',
        origin: 'Pháp',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Royal Canin Mini Puppy', isPrimary: true }
        ],
        stock: 45,
        sku: 'FOOD-RC-MINPUP-2KG',
        featured: true,
        isActive: true,
        rating: 4.8,
        reviewCount: 156,
      },
      {
        name: 'Pedigree Adult - Thức ăn cho chó trưởng thành vị gà & rau củ 3kg',
        description: 'Thức ăn khô Pedigree cho chó trưởng thành mọi giống, giàu protein từ thịt gà, bổ sung rau củ và vitamin.',
        shortDescription: 'Pedigree Adult cho chó trưởng thành mọi giống',
        price: 245000,
        originalPrice: 270000,
        category: thucAnChoCategory,
        productType: 'food',
        suitableFor: {
          species: ['dog'],
          petSize: ['small', 'medium', 'large'],
          petAge: ['adult'],
        },
        brand: 'Pedigree',
        origin: 'Thái Lan',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Pedigree Adult Dog Food', isPrimary: true }
        ],
        stock: 80,
        sku: 'FOOD-PDG-ADT-3KG',
        featured: true,
        isActive: true,
        rating: 4.6,
        reviewCount: 234,
      },

      // ========== CAT FOOD ==========
      {
        name: 'Royal Canin Kitten - Thức ăn cho mèo con 2kg',
        description: 'Thức ăn khô Royal Canin Kitten cho mèo con từ 4-12 tháng tuổi, hỗ trợ phát triển não bộ và hệ miễn dịch.',
        shortDescription: 'Royal Canin Kitten 4-12 tháng',
        price: 425000,
        originalPrice: 460000,
        category: thucAnMeoCategory,
        productType: 'food',
        suitableFor: {
          species: ['cat'],
          petSize: ['small'],
          petAge: ['kitten'],
        },
        brand: 'Royal Canin',
        origin: 'Pháp',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Royal Canin Kitten', isPrimary: true }
        ],
        stock: 60,
        sku: 'FOOD-RC-KITTEN-2KG',
        featured: true,
        isActive: true,
        rating: 4.9,
        reviewCount: 178,
      },
      {
        name: 'Whiskas Adult - Pate cho mèo trưởng thành vị cá ngừ 400g (12 gói)',
        description: 'Pate Whiskas cho mèo trưởng thành, vị cá ngừ thơm ngon, giàu dinh dưỡng, dễ tiêu hóa.',
        shortDescription: 'Whiskas Pate cá ngừ cho mèo trưởng thành',
        price: 156000,
        originalPrice: 168000,
        category: thucAnMeoCategory,
        productType: 'food',
        suitableFor: {
          species: ['cat'],
          petSize: ['small', 'medium'],
          petAge: ['adult'],
        },
        brand: 'Whiskas',
        origin: 'Thái Lan',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Whiskas Pate', isPrimary: true }
        ],
        stock: 120,
        sku: 'FOOD-WSK-PATE-12X400G',
        featured: false,
        isActive: true,
        rating: 4.5,
        reviewCount: 289,
      },

      // ========== TOYS ==========
      {
        name: 'Bóng cao su đồ chơi cho chó - Đường kính 7cm',
        description: 'Bóng cao su tự nhiên an toàn, có tiếng kêu khi cắn, giúp chó giải trí và làm sạch răng.',
        shortDescription: 'Bóng cao su cho chó, có tiếng kêu',
        price: 45000,
        originalPrice: 55000,
        category: doChoiCategory,
        productType: 'toy',
        suitableFor: {
          species: ['dog'],
          petSize: ['small', 'medium'],
          petAge: ['puppy', 'adult'],
        },
        brand: 'Pet Toys',
        origin: 'Việt Nam',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Dog Rubber Ball', isPrimary: true }
        ],
        stock: 150,
        sku: 'TOY-BALL-7CM',
        featured: false,
        isActive: true,
        rating: 4.4,
        reviewCount: 67,
      },
      {
        name: 'Cần câu lông vũ cho mèo - Cat Teaser Wand',
        description: 'Đồ chơi cần câu lông vũ giúp mèo vận động, kích thích bản năng săn mồi, giảm stress.',
        shortDescription: 'Cần câu lông vũ kích thích mèo vận động',
        price: 35000,
        originalPrice: 42000,
        category: doChoiCategory,
        productType: 'toy',
        suitableFor: {
          species: ['cat'],
          petSize: ['small', 'medium'],
          petAge: ['kitten', 'adult'],
        },
        brand: 'Cat Play',
        origin: 'Trung Quốc',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Cat Feather Wand', isPrimary: true }
        ],
        stock: 200,
        sku: 'TOY-WAND-FEATHER',
        featured: true,
        isActive: true,
        rating: 4.7,
        reviewCount: 145,
      },

      // ========== CAGES & HOUSING ==========
      {
        name: 'Chuồng chó inox size M - 80x60x70cm',
        description: 'Chuồng chó bằng inox 304 cao cấp, chắc chắn, có khay hứng phân tháo rời dễ vệ sinh.',
        shortDescription: 'Chuồng chó inox size M cho giống nhỏ-trung bình',
        price: 1250000,
        originalPrice: 1450000,
        category: chuongCategory,
        productType: 'cage',
        suitableFor: {
          species: ['dog'],
          petSize: ['small', 'medium'],
          petAge: ['all'],
        },
        brand: 'Pet Home',
        origin: 'Việt Nam',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Dog Cage Stainless Steel', isPrimary: true }
        ],
        stock: 15,
        sku: 'CAGE-DOG-M-INOX',
        featured: true,
        isActive: true,
        rating: 4.6,
        reviewCount: 34,
      },
      {
        name: 'Nhà mèo 3 tầng - Cat Condo Tower',
        description: 'Nhà mèo 3 tầng với cột cào móng, hang ẩn, võng nằm thư giãn. Chất liệu gỗ ép cao cấp bọc vải nhung.',
        shortDescription: 'Nhà mèo 3 tầng, có cột cào và hang ẩn',
        price: 2850000,
        originalPrice: 3200000,
        category: chuongCategory,
        productType: 'cage',
        suitableFor: {
          species: ['cat'],
          petSize: ['small', 'medium'],
          petAge: ['all'],
        },
        brand: 'Cat Castle',
        origin: 'Trung Quốc',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Cat Condo Tower 3 Levels', isPrimary: true }
        ],
        stock: 8,
        sku: 'CAGE-CAT-3TIER',
        featured: true,
        isActive: true,
        rating: 4.8,
        reviewCount: 56,
      },

      // ========== ACCESSORIES ==========
      {
        name: 'Dây dắt chó Flexi Rollline - 5m',
        description: 'Dây dắt chó tự động co giãn Flexi, dài 5m, phù hợp chó dưới 20kg. Thiết kế ergonomic, dễ cầm.',
        shortDescription: 'Dây dắt tự động Flexi 5m cho chó nhỏ-trung',
        price: 385000,
        originalPrice: 450000,
        category: phuKienCategory,
        productType: 'accessory',
        suitableFor: {
          species: ['dog'],
          petSize: ['small', 'medium'],
          petAge: ['all'],
        },
        brand: 'Flexi',
        origin: 'Đức',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Flexi Retractable Leash', isPrimary: true }
        ],
        stock: 35,
        sku: 'ACC-LEASH-FLEXI-5M',
        featured: false,
        isActive: true,
        rating: 4.7,
        reviewCount: 89,
      },
      {
        name: 'Khay vệ sinh cho mèo - Cat Litter Box có nắp đậy',
        description: 'Khay vệ sinh cho mèo có nắp đậy chống mùi, cửa ra vào 2 chiều, dễ lắp ráp và vệ sinh.',
        shortDescription: 'Khay vệ sinh mèo có nắp chống mùi',
        price: 285000,
        originalPrice: 320000,
        category: phuKienCategory,
        productType: 'accessory',
        suitableFor: {
          species: ['cat'],
          petSize: ['small', 'medium'],
          petAge: ['all'],
        },
        brand: 'CatIdea',
        origin: 'Nhật Bản',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Cat Litter Box with Hood', isPrimary: true }
        ],
        stock: 50,
        sku: 'ACC-LITTER-BOX-HOOD',
        featured: true,
        isActive: true,
        rating: 4.6,
        reviewCount: 123,
      },

      // ========== HEALTHCARE ==========
      {
        name: 'Vitamin tổng hợp cho chó - Multi-Vitamin Tablets 100 viên',
        description: 'Vitamin tổng hợp cho chó, bổ sung đầy đủ vitamin A, B, C, D, E, khoáng chất giúp tăng cường sức đề kháng.',
        shortDescription: 'Vitamin tổng hợp cho chó mọi lứa tuổi',
        price: 165000,
        originalPrice: 185000,
        category: yTeCategory,
        productType: 'healthcare',
        suitableFor: {
          species: ['dog'],
          petSize: ['small', 'medium', 'large'],
          petAge: ['puppy', 'adult', 'senior'],
        },
        brand: 'VitaPet',
        origin: 'Úc',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Dog Multi-Vitamin', isPrimary: true }
        ],
        stock: 70,
        sku: 'HEALTH-VIT-DOG-100',
        featured: false,
        isActive: true,
        rating: 4.5,
        reviewCount: 98,
      },
      {
        name: 'Thuốc nhỏ gáy trị ve rận cho chó mèo - Frontline Plus',
        description: 'Thuốc nhỏ gáy Frontline Plus diệt ve, rận, bọ chét trên chó mèo. Hiệu quả trong 30 ngày, an toàn cho thú cưng.',
        shortDescription: 'Frontline Plus nhỏ gáy trị ve rận',
        price: 125000,
        originalPrice: 145000,
        category: yTeCategory,
        productType: 'healthcare',
        suitableFor: {
          species: ['dog', 'cat'],
          petSize: ['small', 'medium', 'large'],
          petAge: ['adult'],
        },
        brand: 'Frontline',
        origin: 'Pháp',
        images: [
          { url: '/placeholder.svg?height=400&width=400', alt: 'Frontline Plus Spot On', isPrimary: true }
        ],
        stock: 90,
        sku: 'HEALTH-FRONT-SPOT',
        featured: true,
        isActive: true,
        rating: 4.9,
        reviewCount: 267,
      },
    ];

    const createdProducts = await Product.create(products);
    console.log(`✅ Created ${createdProducts.length} products:`);

    // Count products by type
    const petCount = createdProducts.filter(p => p.productType === 'pet').length;
    const foodCount = createdProducts.filter(p => p.productType === 'food').length;
    const toyCount = createdProducts.filter(p => p.productType === 'toy').length;
    const cageCount = createdProducts.filter(p => p.productType === 'cage').length;
    const accessoryCount = createdProducts.filter(p => p.productType === 'accessory').length;
    const healthcareCount = createdProducts.filter(p => p.productType === 'healthcare').length;

    console.log(`   - Live Pets: ${petCount}`);
    console.log(`   - Food: ${foodCount}`);
    console.log(`   - Toys: ${toyCount}`);
    console.log(`   - Cages: ${cageCount}`);
    console.log(`   - Accessories: ${accessoryCount}`);
    console.log(`   - Healthcare: ${healthcareCount}`);
    console.log('');

    // Summary
    console.log('📊 Seeding Summary:');
    console.log(`   ✅ Users: ${createdUsers.length} (Admin, Staff, Customer)`);
    console.log(`   ✅ Categories: ${allCategories.length} (${createdParentCategories.length} parent + ${createdChildCategories.length} child)`);
    console.log(`   ✅ Products: ${createdProducts.length} pet shop items`);
    console.log('');
    console.log('🎉 Pet Shop database seeding completed successfully!\n');
    console.log('📌 Demo Accounts:');
    console.log('   🔑 Admin: admin@petshop.com / admin123');
    console.log('   👤 Customer: user@petshop.com / user123');
    console.log('   👨‍💼 Staff: staff@petshop.com / staff123');
    console.log('');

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
