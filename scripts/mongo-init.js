// ============================================
// MongoDB Initialization Script
// Tạo database và user cho Sữa Mẹ Việt
// ============================================

// Switch to suameviet database
db = db.getSiblingDB('suameviet');

// Create application user with read/write permissions
db.createUser({
  user: 'suameviet_app_user',
  pwd: 'suameviet_app_password_2025',
  roles: [
    {
      role: 'readWrite',
      db: 'suameviet'
    }
  ]
});

print('MongoDB initialization completed for Sữa Mẹ Việt database');
print('Database: suameviet');
print('User: suameviet_app_user created successfully');

// Create initial collections with validation (optional)
db.createCollection('users');
db.createCollection('products');
db.createCollection('categories');
db.createCollection('orders');
db.createCollection('carts');
db.createCollection('reviews');
db.createCollection('posts');
db.createCollection('settings');

print('Collections created successfully');
