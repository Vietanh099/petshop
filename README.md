# Sữa Mẹ Việt Website

Website thương mại điện tử chuyên về sản phẩm dinh dưỡng và chăm sóc trẻ em, được xây dựng với Next.js 16, MongoDB, và Tailwind CSS.

## Tính năng chính

- **Giao diện người dùng:**
  - Trang chủ với sản phẩm nổi bật
  - Danh sách sản phẩm với lọc theo danh mục, độ tuổi, thương hiệu
  - Chi tiết sản phẩm với hình ảnh và mô tả đầy đủ
  - Giỏ hàng và thanh toán
  - Quản lý tài khoản cá nhân

- **Hệ thống quản trị:**
  - Dashboard với thống kê tổng quan
  - Quản lý sản phẩm (CRUD)
  - Quản lý danh mục sản phẩm
  - Quản lý đơn hàng
  - Quản lý khách hàng
  - Cài đặt hệ thống

- **Hệ thống nhân viên:**
  - Dashboard nhân viên
  - Xử lý đơn hàng
  - Hỗ trợ khách hàng

- **Bảo mật:**
  - Xác thực JWT
  - Phân quyền người dùng (Admin, Staff, Customer)
  - Middleware bảo vệ routes
  - Mã hóa mật khẩu với bcrypt

## Yêu cầu hệ thống

- Node.js 18+ hoặc 20+
- pnpm (Package Manager)
- MongoDB (local hoặc MongoDB Atlas)

## Cài đặt

### 1. Clone repository

```bash
git clone <repository-url>
cd sua-me-viet-website
```

### 2. Cài đặt dependencies

```bash
pnpm install
```

### 3. Cấu hình môi trường

Tạo file `.env.local` trong thư mục gốc với nội dung:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/suameviet
# Hoặc sử dụng MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/suameviet

# JWT Secret (tạo chuỗi ngẫu nhiên phức tạp)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Next.js
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### 4. Khởi tạo dữ liệu mẫu (BẮT BUỘC)

**Quan trọng:** Trước khi chạy ứng dụng, bạn cần chạy lệnh seed để tạo dữ liệu mẫu:

```bash
pnpm seed
```

Lệnh này sẽ tạo:
- Tài khoản demo
- Danh mục sản phẩm
- Sản phẩm mẫu

### 5. Chạy ứng dụng

#### Development mode:
```bash
pnpm dev
```

Ứng dụng sẽ chạy tại: http://localhost:3000

#### Production mode:
```bash
pnpm build
pnpm start
```

## Tài khoản demo

Sau khi chạy `pnpm seed`, bạn có thể đăng nhập với các tài khoản sau:

### Admin
- **Email:** admin@suameviet.com
- **Mật khẩu:** admin123
- **Quyền:** Quản trị toàn bộ hệ thống

### Nhân viên
- **Email:** nhanvien@suameviet.com
- **Mật khẩu:** nhanvien123
- **Quyền:** Xử lý đơn hàng và hỗ trợ khách hàng

### Khách hàng
- **Email:** user@suameviet.com
- **Mật khẩu:** user123
- **Quyền:** Mua sắm và quản lý tài khoản cá nhân

## Scripts có sẵn

```bash
# Development
pnpm dev          # Chạy ở chế độ development

# Production
pnpm build        # Build ứng dụng cho production
pnpm start        # Chạy ứng dụng production

# Database
pnpm seed         # Khởi tạo dữ liệu mẫu (BẮT BUỘC chạy trước khi sử dụng)

# Code Quality
pnpm lint         # Kiểm tra code với ESLint
```

## Cấu trúc thư mục

```
sua-me-viet-website/
├── app/                      # Next.js App Router
│   ├── admin/               # Trang quản trị
│   ├── staff/               # Trang nhân viên
│   ├── auth/                # Đăng nhập/Đăng ký
│   ├── products/            # Trang sản phẩm
│   ├── checkout/            # Thanh toán
│   ├── account/             # Tài khoản người dùng
│   └── api/                 # API Routes
├── components/              # React Components
│   ├── ui/                  # UI Components (shadcn/ui)
│   └── ...                  # Feature components
├── lib/                     # Utilities
│   ├── db/                  # Database connection
│   ├── models/              # Mongoose models
│   ├── hooks/               # Custom hooks
│   ├── middleware/          # Middleware functions
│   └── utils/               # Utility functions
├── public/                  # Static files
│   └── uploads/             # Uploaded images
├── scripts/                 # Scripts
│   └── seedDatabase.ts      # Database seeding script
└── middleware.ts            # Next.js middleware
```

## Công nghệ sử dụng

- **Framework:** Next.js 16 (App Router)
- **UI:** React 19, Tailwind CSS 4
- **Components:** Radix UI, shadcn/ui
- **Database:** MongoDB với Mongoose
- **Authentication:** JWT (jsonwebtoken), bcryptjs
- **Forms:** React Hook Form, Zod
- **Icons:** Lucide React
- **Deployment:** Vercel

## API Routes

### Authentication
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/register` - Đăng ký
- `POST /api/auth/logout` - Đăng xuất
- `GET /api/auth/me` - Lấy thông tin user hiện tại

### Products
- `GET /api/products` - Danh sách sản phẩm
- `GET /api/products/:id` - Chi tiết sản phẩm
- `POST /api/products` - Tạo sản phẩm (Admin)
- `PUT /api/products/:id` - Cập nhật sản phẩm (Admin)
- `DELETE /api/products/:id` - Xóa sản phẩm (Admin)

### Categories
- `GET /api/categories` - Danh sách danh mục
- `POST /api/categories` - Tạo danh mục (Admin)
- `PUT /api/categories/:id` - Cập nhật danh mục (Admin)

### Orders
- `GET /api/orders` - Danh sách đơn hàng
- `POST /api/orders` - Tạo đơn hàng
- `PUT /api/orders/:id` - Cập nhật đơn hàng (Admin/Staff)

## Lưu ý phát triển

1. **Mongoose Warnings:** Hiện tại có một số cảnh báo về duplicate schema index. Đây là vấn đề nhỏ không ảnh hưởng chức năng, sẽ được fix trong các phiên bản tiếp theo.

2. **Build Error:** Trang `/account` hiện có lỗi với `useSearchParams()` cần wrap trong Suspense boundary. Cần fix trước khi deploy production.

3. **Environment Variables:** Đảm bảo không commit file `.env.local` lên repository.

4. **Seeding:** Chạy `pnpm seed` sẽ xóa toàn bộ dữ liệu cũ và tạo dữ liệu mới.

## Deployment

### Vercel
Project đã được deploy tự động lên Vercel. Mọi thay đổi trên nhánh `main` sẽ tự động deploy.

**Live URL:** [https://vercel.com/manhquy/v0-sua-me-viet-website](https://vercel.com/manhquy/v0-sua-me-viet-website)

Khi deploy, cần cấu hình Environment Variables trên Vercel:
- `MONGODB_URI`
- `JWT_SECRET`
- `NEXT_PUBLIC_API_URL`

## Đóng góp

1. Fork repository
2. Tạo branch mới (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Tạo Pull Request

## License

Dự án này được phát triển cho mục đích thương mại.

## Liên hệ

Để biết thêm thông tin, vui lòng liên hệ qua repository.
