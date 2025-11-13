/**
 * Seed Pet Categories Script
 *
 * This script populates the database with pet-related categories
 * Run: npm run seed:pet-categories
 */

import mongoose from 'mongoose';
import Category from '../lib/models/Category';

// Category structure for pet e-commerce
const petCategories = [
  {
    name: 'Thú Cưng',
    slug: 'thu-cung',
    description: 'Chó, mèo, chim và các loại thú cưng khác',
    order: 1,
    isActive: true,
    subcategories: [
      {
        name: 'Chó',
        slug: 'cho',
        description: 'Các giống chó đa dạng',
        order: 1,
        isActive: true,
      },
      {
        name: 'Mèo',
        slug: 'meo',
        description: 'Các giống mèo đa dạng',
        order: 2,
        isActive: true,
      },
      {
        name: 'Chim Cảnh',
        slug: 'chim-canh',
        description: 'Chim cảnh và chim kiểng',
        order: 3,
        isActive: true,
      },
      {
        name: 'Hamster',
        slug: 'hamster',
        description: 'Hamster và chuột cảnh',
        order: 4,
        isActive: true,
      },
      {
        name: 'Thỏ',
        slug: 'tho',
        description: 'Thỏ cảnh các loại',
        order: 5,
        isActive: true,
      },
      {
        name: 'Cá Cảnh',
        slug: 'ca-canh',
        description: 'Cá cảnh nước ngọt và nước mặn',
        order: 6,
        isActive: true,
      },
      {
        name: 'Bò Sát',
        slug: 'bo-sat',
        description: 'Rắn, thằn lằn, rùa',
        order: 7,
        isActive: true,
      },
    ],
  },
  {
    name: 'Thức Ăn Thú Cưng',
    slug: 'thuc-an-thu-cung',
    description: 'Thức ăn và dinh dưỡng cho thú cưng',
    order: 2,
    isActive: true,
    subcategories: [
      {
        name: 'Thức Ăn Cho Chó',
        slug: 'thuc-an-cho-cho',
        description: 'Thức ăn khô, ướt, snacks cho chó',
        order: 1,
        isActive: true,
      },
      {
        name: 'Thức Ăn Cho Mèo',
        slug: 'thuc-an-cho-meo',
        description: 'Thức ăn khô, ướt, snacks cho mèo',
        order: 2,
        isActive: true,
      },
      {
        name: 'Thức Ăn Cho Chim',
        slug: 'thuc-an-cho-chim',
        description: 'Hạt và thức ăn cho chim',
        order: 3,
        isActive: true,
      },
      {
        name: 'Thức Ăn Cho Hamster',
        slug: 'thuc-an-cho-hamster',
        description: 'Hạt và thức ăn cho hamster',
        order: 4,
        isActive: true,
      },
      {
        name: 'Thức Ăn Cho Thỏ',
        slug: 'thuc-an-cho-tho',
        description: 'Cỏ khô và thức ăn cho thỏ',
        order: 5,
        isActive: true,
      },
      {
        name: 'Thức Ăn Cho Cá',
        slug: 'thuc-an-cho-ca',
        description: 'Thức ăn viên, bột cho cá',
        order: 6,
        isActive: true,
      },
    ],
  },
  {
    name: 'Đồ Chơi',
    slug: 'do-choi',
    description: 'Đồ chơi và đồ giải trí cho thú cưng',
    order: 3,
    isActive: true,
    subcategories: [
      {
        name: 'Đồ Chơi Cho Chó',
        slug: 'do-choi-cho-cho',
        description: 'Đồ chơi nhai, ném, kéo co',
        order: 1,
        isActive: true,
      },
      {
        name: 'Đồ Chơi Cho Mèo',
        slug: 'do-choi-cho-meo',
        description: 'Cần câu, bóng, chuột giả',
        order: 2,
        isActive: true,
      },
      {
        name: 'Đồ Chơi Tương Tác',
        slug: 'do-choi-tuong-tac',
        description: 'Đồ chơi thông minh, giải đố',
        order: 3,
        isActive: true,
      },
      {
        name: 'Đồ Chơi Nhai',
        slug: 'do-choi-nhai',
        description: 'Xương giả, gặm sạch răng',
        order: 4,
        isActive: true,
      },
    ],
  },
  {
    name: 'Chuồng & Nơi Ở',
    slug: 'chuong-noi-o',
    description: 'Chuồng, nhà ngủ, đệm cho thú cưng',
    order: 4,
    isActive: true,
    subcategories: [
      {
        name: 'Chuồng Chó',
        slug: 'chuong-cho',
        description: 'Chuồng trong nhà, ngoài trời',
        order: 1,
        isActive: true,
      },
      {
        name: 'Chuồng Mèo',
        slug: 'chuong-meo',
        description: 'Chuồng, nhà cho mèo',
        order: 2,
        isActive: true,
      },
      {
        name: 'Lồng Chim',
        slug: 'long-chim',
        description: 'Lồng chim các kích cỡ',
        order: 3,
        isActive: true,
      },
      {
        name: 'Chuồng Hamster & Thỏ',
        slug: 'chuong-hamster-tho',
        description: 'Chuồng cho hamster, thỏ',
        order: 4,
        isActive: true,
      },
      {
        name: 'Bể Cá',
        slug: 'be-ca',
        description: 'Bể cá và phụ kiện',
        order: 5,
        isActive: true,
      },
      {
        name: 'Nhà Ngủ & Đệm',
        slug: 'nha-ngu-dem',
        description: 'Đệm, nệm, nhà ngủ êm ái',
        order: 6,
        isActive: true,
      },
    ],
  },
  {
    name: 'Quần Áo & Phụ Kiện',
    slug: 'quan-ao-phu-kien',
    description: 'Quần áo và phụ kiện thời trang cho thú cưng',
    order: 5,
    isActive: true,
    subcategories: [
      {
        name: 'Quần Áo Cho Chó',
        slug: 'quan-ao-cho-cho',
        description: 'Áo, váy, áo mưa cho chó',
        order: 1,
        isActive: true,
      },
      {
        name: 'Quần Áo Cho Mèo',
        slug: 'quan-ao-cho-meo',
        description: 'Áo, trang phục cho mèo',
        order: 2,
        isActive: true,
      },
      {
        name: 'Vòng Cổ & Dây Dắt',
        slug: 'vong-co-day-dat',
        description: 'Vòng cổ, dây dắt, dây xích',
        order: 3,
        isActive: true,
      },
      {
        name: 'Phụ Kiện Thời Trang',
        slug: 'phu-kien-thoi-trang',
        description: 'Nơ, băng đô, giày dép',
        order: 4,
        isActive: true,
      },
    ],
  },
  {
    name: 'Dụng Cụ & Chăm Sóc',
    slug: 'dung-cu-cham-soc',
    description: 'Dụng cụ chăm sóc và vệ sinh',
    order: 6,
    isActive: true,
    subcategories: [
      {
        name: 'Bát Ăn & Uống',
        slug: 'bat-an-uong',
        description: 'Bát, bình nước cho thú cưng',
        order: 1,
        isActive: true,
      },
      {
        name: 'Dụng Cụ Vệ Sinh',
        slug: 'dung-cu-ve-sinh',
        description: 'Khay vệ sinh, túi phân, tấm lót',
        order: 2,
        isActive: true,
      },
      {
        name: 'Dụng Cụ Chải Lông',
        slug: 'dung-cu-chai-long',
        description: 'Lược, bàn chải, kéo tỉa lông',
        order: 3,
        isActive: true,
      },
      {
        name: 'Sản Phẩm Tắm Rửa',
        slug: 'san-pham-tam-rua',
        description: 'Sữa tắm, dầu gội cho thú cưng',
        order: 4,
        isActive: true,
      },
      {
        name: 'Dụng Cụ Cắt Móng',
        slug: 'dung-cu-cat-mong',
        description: 'Kìm cắt móng, dũa móng',
        order: 5,
        isActive: true,
      },
    ],
  },
  {
    name: 'Y Tế & Sức Khỏe',
    slug: 'y-te-suc-khoe',
    description: 'Sản phẩm chăm sóc sức khỏe thú cưng',
    order: 7,
    isActive: true,
    subcategories: [
      {
        name: 'Vitamin & Dinh Dưỡng',
        slug: 'vitamin-dinh-duong',
        description: 'Vitamin, khoáng chất bổ sung',
        order: 1,
        isActive: true,
      },
      {
        name: 'Thuốc Trị Ký Sinh Trùng',
        slug: 'thuoc-tri-ky-sinh-trung',
        description: 'Tẩy giun, diệt ve rận',
        order: 2,
        isActive: true,
      },
      {
        name: 'Chăm Sóc Răng Miệng',
        slug: 'cham-soc-rang-mieng',
        description: 'Bàn chải, kem đánh răng',
        order: 3,
        isActive: true,
      },
      {
        name: 'Chăm Sóc Tai & Mắt',
        slug: 'cham-soc-tai-mat',
        description: 'Dung dịch vệ sinh tai, mắt',
        order: 4,
        isActive: true,
      },
      {
        name: 'Băng & Dụng Cụ Y Tế',
        slug: 'bang-dung-cu-y-te',
        description: 'Băng, gạc, dụng cụ sơ cứu',
        order: 5,
        isActive: true,
      },
    ],
  },
];

async function seedPetCategories() {
  try {
    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/pet-ecommerce';

    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing categories
    console.log('🗑️  Clearing existing categories...');
    await Category.deleteMany({});
    console.log('✅ Cleared existing categories');

    // Seed parent categories and their subcategories
    console.log('🌱 Seeding pet categories...');

    for (const parentData of petCategories) {
      const { subcategories, ...parentFields } = parentData;

      // Create parent category
      const parent = await Category.create(parentFields);
      console.log(`✅ Created parent category: ${parent.name}`);

      // Create subcategories
      if (subcategories && subcategories.length > 0) {
        for (const subData of subcategories) {
          const subcategory = await Category.create({
            ...subData,
            parentCategory: parent._id,
          });
          console.log(`  ↳ Created subcategory: ${subcategory.name}`);
        }
      }
    }

    console.log('\n✅ Pet categories seeded successfully!');
    console.log(`📊 Total parent categories: ${petCategories.length}`);

    const totalSubcategories = petCategories.reduce(
      (sum, cat) => sum + (cat.subcategories?.length || 0),
      0
    );
    console.log(`📊 Total subcategories: ${totalSubcategories}`);

    // Display category tree
    console.log('\n📂 Category Tree:');
    const allCategories = await Category.find({}).sort({ order: 1 });
    const topLevel = allCategories.filter(cat => !cat.parentCategory);

    for (const parent of topLevel) {
      console.log(`\n${parent.name} (${parent.slug})`);
      const children = allCategories.filter(
        cat => cat.parentCategory?.toString() === parent._id.toString()
      );
      for (const child of children) {
        console.log(`  ├─ ${child.name} (${child.slug})`);
      }
    }

  } catch (error) {
    console.error('❌ Error seeding categories:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
}

// Run the seed function
seedPetCategories();
