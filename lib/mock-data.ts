// Mock data for demo accounts and testing

export interface User {
  id: string
  email: string
  password: string
  fullName: string
  phone: string
  role: "customer" | "admin"
  avatar?: string
  createdAt: string
}

export const DEMO_ACCOUNTS: User[] = [
  {
    id: "1",
    email: "admin@suameviet.com",
    password: "admin123",
    fullName: "Quản Trị Viên",
    phone: "0901234567",
    role: "admin",
    createdAt: "2024-01-01",
  },
  {
    id: "2",
    email: "customer@example.com",
    password: "customer123",
    fullName: "Nguyễn Thị Lan",
    phone: "0912345678",
    role: "customer",
    createdAt: "2024-01-15",
  },
]

// Helper function to authenticate user
export function authenticateUser(email: string, password: string): User | null {
  const user = DEMO_ACCOUNTS.find((account) => account.email === email && account.password === password)
  return user || null
}

// Helper function to get user by email
export function getUserByEmail(email: string): User | null {
  return DEMO_ACCOUNTS.find((account) => account.email === email) || null
}

// Category type to match API response
export interface Category {
  _id?: string
  id?: string
  name: string
  slug: string
}

export interface ProductImage {
  url: string
  alt?: string
  isPrimary: boolean
}

export interface Product {
  id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  discount?: number
  category: string | Category  // Can be string (slug) or populated Category object
  ageGroup: string
  brand: string
  origin: string
  rating: number
  image?: string  // Legacy field for backward compatibility
  images?: ProductImage[]  // New field matching database schema
  stock: number
  featured?: boolean
}

export const mockProducts: Product[] = [
  {
    id: "1",
    name: "Sữa Enfamil A+ 1 - 900g",
    description:
      "Sữa công thức Enfamil A+ 1 dành cho trẻ từ 0-6 tháng tuổi, bổ sung DHA và ARA giúp phát triển não bộ và thị giác.",
    price: 485000,
    originalPrice: 520000,
    discount: 7,
    category: "sua-bot",
    ageGroup: "0-6 tháng",
    brand: "Enfamil",
    origin: "Mỹ",
    rating: 4.8,
    image: "/placeholder.svg?height=400&width=400",
    stock: 50,
    featured: true,
  },
  {
    id: "2",
    name: "Sữa Similac Gain Plus 900g",
    description: "Sữa Similac Gain Plus với hệ dưỡng chất IQ Plus giúp bé phát triển trí não và tăng cân khỏe mạnh.",
    price: 425000,
    originalPrice: 450000,
    discount: 6,
    category: "sua-bot",
    ageGroup: "6-12 tháng",
    brand: "Similac",
    origin: "Singapore",
    rating: 4.7,
    image: "/placeholder.svg?height=400&width=400",
    stock: 45,
    featured: true,
  },
  {
    id: "3",
    name: "Sữa Aptamil Essensis 800g",
    description: "Sữa Aptamil Essensis với công thức HMO giúp tăng cường hệ miễn dịch tự nhiên cho bé.",
    price: 565000,
    category: "sua-bot",
    ageGroup: "0-6 tháng",
    brand: "Aptamil",
    origin: "Đức",
    rating: 4.9,
    image: "/placeholder.svg?height=400&width=400",
    stock: 30,
    featured: true,
  },
  {
    id: "4",
    name: "Sữa Nan Optipro 3 - 900g",
    description: "Sữa Nan Optipro 3 với công nghệ Optipro giúp tối ưu hóa sự phát triển của bé từ 1-3 tuổi.",
    price: 395000,
    originalPrice: 420000,
    discount: 6,
    category: "sua-bot",
    ageGroup: "1-3 tuổi",
    brand: "Nan",
    origin: "Thụy Sĩ",
    rating: 4.6,
    image: "/placeholder.svg?height=400&width=400",
    stock: 60,
    featured: false,
  },
  {
    id: "5",
    name: "Sữa Frisolac Gold 4 - 1500g",
    description: "Sữa Frisolac Gold 4 dành cho trẻ trên 3 tuổi với công thức Dual Prebiotics hỗ trợ tiêu hóa.",
    price: 685000,
    category: "sua-bot",
    ageGroup: "3+ tuổi",
    brand: "Friso",
    origin: "Hà Lan",
    rating: 4.7,
    image: "/placeholder.svg?height=400&width=400",
    stock: 40,
    featured: false,
  },
  {
    id: "6",
    name: "Sữa Vinamilk Dielac Alpha Gold 4 - 900g",
    description: "Sữa Dielac Alpha Gold 4 với hệ dưỡng chất Alpha Lipid giúp bé phát triển toàn diện.",
    price: 285000,
    originalPrice: 310000,
    discount: 8,
    category: "sua-bot",
    ageGroup: "1-3 tuổi",
    brand: "Vinamilk",
    origin: "Việt Nam",
    rating: 4.5,
    image: "/placeholder.svg?height=400&width=400",
    stock: 80,
    featured: true,
  },
  {
    id: "7",
    name: "Bột ăn dặm Heinz 200g - Vị gà rau củ",
    description: "Bột ăn dặm Heinz với thành phần tự nhiên, không chất bảo quản, phù hợp cho bé từ 6 tháng.",
    price: 85000,
    category: "dinh-duong",
    ageGroup: "6-12 tháng",
    brand: "Heinz",
    origin: "Úc",
    rating: 4.6,
    image: "/placeholder.svg?height=400&width=400",
    stock: 100,
    featured: false,
  },
  {
    id: "8",
    name: "Váng sữa Nutricare 100g",
    description: "Váng sữa Nutricare giàu canxi và vitamin D giúp bé phát triển xương chắc khỏe.",
    price: 125000,
    originalPrice: 140000,
    discount: 11,
    category: "dinh-duong",
    ageGroup: "6-12 tháng",
    brand: "Nutricare",
    origin: "Việt Nam",
    rating: 4.7,
    image: "/placeholder.svg?height=400&width=400",
    stock: 70,
    featured: true,
  },
  {
    id: "9",
    name: "Cháo dinh dưỡng Wakodo 200g",
    description: "Cháo dinh dưỡng Wakodo từ Nhật Bản với công thức cân đối, dễ tiêu hóa cho bé.",
    price: 95000,
    category: "dinh-duong",
    ageGroup: "6-12 tháng",
    brand: "Wakodo",
    origin: "Nhật Bản",
    rating: 4.8,
    image: "/placeholder.svg?height=400&width=400",
    stock: 55,
    featured: false,
  },
  {
    id: "10",
    name: "Vitamin D3 Ostelin Kids 90 viên",
    description: "Vitamin D3 Ostelin Kids giúp tăng cường hấp thu canxi, phát triển xương và răng cho bé.",
    price: 385000,
    category: "dinh-duong",
    ageGroup: "1-3 tuổi",
    brand: "Ostelin",
    origin: "Úc",
    rating: 4.9,
    image: "/placeholder.svg?height=400&width=400",
    stock: 45,
    featured: true,
  },
  {
    id: "11",
    name: "Bình sữa Comotomo 250ml",
    description: "Bình sữa Comotomo thiết kế mềm mại như vú mẹ, chống đầy hơi hiệu quả.",
    price: 385000,
    originalPrice: 420000,
    discount: 8,
    category: "do-dung",
    ageGroup: "0-6 tháng",
    brand: "Comotomo",
    origin: "Hàn Quốc",
    rating: 4.8,
    image: "/placeholder.svg?height=400&width=400",
    stock: 35,
    featured: false,
  },
  {
    id: "12",
    name: "Núm ti Pigeon Size M",
    description: "Núm ti Pigeon silicon mềm mại, an toàn, phù hợp cho bé từ 3 tháng tuổi.",
    price: 65000,
    category: "do-dung",
    ageGroup: "0-6 tháng",
    brand: "Pigeon",
    origin: "Nhật Bản",
    rating: 4.7,
    image: "/placeholder.svg?height=400&width=400",
    stock: 120,
    featured: false,
  },
  {
    id: "13",
    name: "Máy hâm sữa Fatzbaby 2 bình",
    description: "Máy hâm sữa Fatzbaby với công nghệ hâm nóng đều, bảo vệ dưỡng chất trong sữa.",
    price: 485000,
    originalPrice: 550000,
    discount: 12,
    category: "do-dung",
    ageGroup: "0-6 tháng",
    brand: "Fatzbaby",
    origin: "Việt Nam",
    rating: 4.6,
    image: "/placeholder.svg?height=400&width=400",
    stock: 25,
    featured: true,
  },
  {
    id: "14",
    name: "Bộ thìa nĩa tập ăn Richell",
    description: "Bộ thìa nĩa Richell an toàn, thiết kế ergonomic giúp bé tập ăn dễ dàng.",
    price: 125000,
    category: "do-dung",
    ageGroup: "6-12 tháng",
    brand: "Richell",
    origin: "Nhật Bản",
    rating: 4.7,
    image: "/placeholder.svg?height=400&width=400",
    stock: 65,
    featured: false,
  },
  {
    id: "15",
    name: "Sữa Meiji Thanh 0-1 - 800g",
    description: "Sữa Meiji Thanh với công thức Nhật Bản giúp bé phát triển khỏe mạnh và thông minh.",
    price: 445000,
    category: "sua-bot",
    ageGroup: "0-6 tháng",
    brand: "Meiji",
    origin: "Nhật Bản",
    rating: 4.8,
    image: "/placeholder.svg?height=400&width=400",
    stock: 40,
    featured: true,
  },
  {
    id: "16",
    name: "Sữa Glico Icreo 800g",
    description: "Sữa Glico Icreo số 1 Nhật Bản với thành phần gần giống sữa mẹ nhất.",
    price: 625000,
    originalPrice: 680000,
    discount: 8,
    category: "sua-bot",
    ageGroup: "0-6 tháng",
    brand: "Glico",
    origin: "Nhật Bản",
    rating: 4.9,
    image: "/placeholder.svg?height=400&width=400",
    stock: 20,
    featured: true,
  },
]

export const mockUsers = DEMO_ACCOUNTS.map((account) => ({
  id: account.id,
  email: account.email,
  password: account.password,
  name: account.fullName,
  role: account.role,
  phone: account.phone,
  address: undefined,
}))
