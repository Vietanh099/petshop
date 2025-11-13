/**
 * Settings Model - Mongoose Schema
 *
 * Handles website configuration settings
 * Features:
 * - Single document pattern (only one settings document)
 * - Hotline and contact information
 * - Footer content and social media links
 * - Homepage banners and featured content
 * - Email and notification settings
 */

import mongoose, { Schema, Document, Model } from 'mongoose';

// TypeScript Interfaces
export interface ILogo {
  url: string;
  alt?: string;
  width?: number;
  height?: number;
  mimeType?: string;
  uploadedAt?: Date;
}

export interface ISocialMedia {
  platform: string;
  url: string;
  icon?: string;
}

export interface IFooterColumn {
  title: string;
  links: {
    text: string;
    url: string;
  }[];
}

export interface IBanner {
  title: string;
  subtitle?: string;
  image: string;
  link?: string;
  buttonText?: string;
  isActive: boolean;
  order: number;
}

export interface ISettings extends Document {
  // Branding
  logo?: ILogo;
  favicon?: ILogo;
  logoDark?: ILogo;
  companyName: string;

  // Contact Information
  hotline: string;
  email: string;
  address: string;
  workingHours: string;

  // Social Media
  socialMedia: ISocialMedia[];

  // Footer
  footerColumns: IFooterColumn[];
  footerCopyright: string;
  footerDescription: string;

  // Homepage Banners
  banners: IBanner[];

  // SEO
  siteTitle: string;
  siteDescription: string;
  siteKeywords: string[];

  // Features
  freeShippingThreshold: number; // Free shipping for orders above this amount
  lowStockThreshold: number; // Threshold for low stock alerts
  enableReviews: boolean;
  enableWishlist: boolean;
  enableLoyaltyProgram: boolean;

  // Notification Settings
  notificationEmail: string;
  emailNotificationsEnabled: boolean;

  // Maintenance
  maintenanceMode: boolean;
  maintenanceMessage: string;

  updatedAt: Date;
  createdAt: Date;
}

// Sub-Schemas
const LogoSchema = new Schema<ILogo>({
  url: {
    type: String,
    required: [true, 'Logo URL is required'],
    trim: true,
    validate: {
      validator: function(v: string) {
        // Validate URL format (relative or absolute)
        return /^(\/|https?:\/\/)/.test(v);
      },
      message: 'Invalid logo URL format',
    },
  },
  alt: {
    type: String,
    trim: true,
    default: 'Company Logo',
  },
  width: {
    type: Number,
    min: [0, 'Width must be positive'],
    max: [5000, 'Width too large'],
  },
  height: {
    type: Number,
    min: [0, 'Height must be positive'],
    max: [5000, 'Height too large'],
  },
  mimeType: {
    type: String,
    trim: true,
    enum: {
      values: ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', ''],
      message: 'Invalid image type. Allowed: JPEG, PNG, WebP, SVG',
    },
  },
  uploadedAt: {
    type: Date,
    default: Date.now,
  },
}, { _id: false });

const SocialMediaSchema = new Schema<ISocialMedia>({
  platform: {
    type: String,
    required: [true, 'Platform name is required'],
    trim: true,
  },
  url: {
    type: String,
    required: [true, 'URL is required'],
    trim: true,
  },
  icon: {
    type: String,
    trim: true,
  },
}, { _id: false });

const FooterLinkSchema = new Schema({
  text: {
    type: String,
    required: true,
    trim: true,
  },
  url: {
    type: String,
    required: true,
    trim: true,
  },
}, { _id: false });

const FooterColumnSchema = new Schema<IFooterColumn>({
  title: {
    type: String,
    required: [true, 'Column title is required'],
    trim: true,
  },
  links: {
    type: [FooterLinkSchema],
    default: [],
  },
}, { _id: false });

const BannerSchema = new Schema<IBanner>({
  title: {
    type: String,
    required: [true, 'Banner title is required'],
    trim: true,
  },
  subtitle: {
    type: String,
    trim: true,
  },
  image: {
    type: String,
    required: [true, 'Banner image is required'],
  },
  link: {
    type: String,
    trim: true,
  },
  buttonText: {
    type: String,
    trim: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  order: {
    type: Number,
    default: 0,
  },
}, { _id: true });

// Settings Schema
const SettingsSchema = new Schema<ISettings>(
  {
    // Branding
    logo: {
      type: LogoSchema,
      required: false,
      default: undefined,
    },
    favicon: {
      type: LogoSchema,
      required: false,
      default: undefined,
    },
    logoDark: {
      type: LogoSchema,
      required: false,
      default: undefined,
    },
    companyName: {
      type: String,
      trim: true,
      default: 'Pet Shop',
      maxlength: [100, 'Company name too long'],
    },

    // Contact Information
    hotline: {
      type: String,
      required: [true, 'Hotline is required'],
      trim: true,
      default: '1900 xxxx',
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please enter a valid email address',
      ],
      default: 'contact@petshop.com',
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
      default: 'Hà Nội, Việt Nam',
    },
    workingHours: {
      type: String,
      trim: true,
      default: 'Thứ 2 - Chủ Nhật: 8:00 - 22:00',
    },

    // Social Media
    socialMedia: {
      type: [SocialMediaSchema],
      default: [],
    },

    // Footer
    footerColumns: {
      type: [FooterColumnSchema],
      default: [],
    },
    footerCopyright: {
      type: String,
      trim: true,
      default: '© 2024 Pet Shop. All rights reserved.',
    },
    footerDescription: {
      type: String,
      trim: true,
      default: 'Chuyên cung cấp thú cưng, thức ăn và phụ kiện chất lượng cao, với cam kết về nguồn gốc rõ ràng và an toàn cho thú cưng.',
    },

    // Homepage Banners
    banners: {
      type: [BannerSchema],
      default: [],
    },

    // SEO
    siteTitle: {
      type: String,
      trim: true,
      default: 'Pet Shop - Cửa hàng thú cưng và phụ kiện',
    },
    siteDescription: {
      type: String,
      trim: true,
      default: 'Chuyên cung cấp thú cưng, thức ăn và phụ kiện chất lượng cao cho chó, mèo và các loại thú cưng khác',
    },
    siteKeywords: {
      type: [String],
      default: ['pet shop', 'thú cưng', 'thức ăn cho chó', 'thức ăn cho mèo', 'phụ kiện thú cưng'],
    },

    // Features
    freeShippingThreshold: {
      type: Number,
      default: 500000, // 500k VND
      min: [0, 'Free shipping threshold must be positive'],
    },
    lowStockThreshold: {
      type: Number,
      default: 10,
      min: [0, 'Low stock threshold must be positive'],
      max: [1000, 'Low stock threshold too large'],
    },
    enableReviews: {
      type: Boolean,
      default: true,
    },
    enableWishlist: {
      type: Boolean,
      default: true,
    },
    enableLoyaltyProgram: {
      type: Boolean,
      default: true,
    },

    // Notification Settings
    notificationEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: 'admin@petshop.com',
    },
    emailNotificationsEnabled: {
      type: Boolean,
      default: true,
    },

    // Maintenance
    maintenanceMode: {
      type: Boolean,
      default: false,
    },
    maintenanceMessage: {
      type: String,
      trim: true,
      default: 'Hệ thống đang được bảo trì. Vui lòng quay lại sau.',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ==================== STATIC METHODS ====================

/**
 * Get or create settings (singleton pattern)
 */
SettingsSchema.statics.getSettings = async function() {
  let settings = await this.findOne();

  if (!settings) {
    settings = await this.create({});
  }

  return settings;
};

/**
 * Update settings
 */
SettingsSchema.statics.updateSettings = async function(updates: Partial<ISettings>) {
  let settings = await this.findOne();

  if (!settings) {
    settings = await this.create(updates);
  } else {
    Object.assign(settings, updates);
    await settings.save();
  }

  return settings;
};

// ==================== MODEL CREATION ====================

/**
 * Prevent model recompilation in Next.js hot reload
 */
const Settings: Model<ISettings> =
  mongoose.models.Settings || mongoose.model<ISettings>('Settings', SettingsSchema);

export default Settings;
