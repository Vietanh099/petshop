/**
 * User Model - Mongoose Schema
 *
 * Handles user authentication, profile, and permissions
 * Features:
 * - Password hashing with bcrypt (pre-save hook)
 * - Email uniqueness and validation
 * - Role-based access control (customer, admin, staff)
 * - Address management
 * - Wishlist integration
 */

import mongoose, { Schema, Document, Model } from 'mongoose';
import { hashPassword } from '../utils/password';

// TypeScript Interface
export interface IAddress {
  type: 'shipping' | 'billing';
  fullName: string;
  phone: string;
  address: string;
  ward: string;
  district: string;
  city: string;
  isDefault: boolean;
}

export interface IUser extends Document {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  role: 'customer' | 'admin' | 'staff';
  avatar?: string;
  isVerified: boolean;
  isActive: boolean;
  addresses: IAddress[];
  wishlist: mongoose.Types.ObjectId[];
  loyaltyPoints: number;
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;

  // Virtual properties
  defaultShippingAddress?: IAddress;
  defaultBillingAddress?: IAddress;
  wishlistCount?: number;

  // Instance methods
  comparePassword(candidatePassword: string): Promise<boolean>;
}

// Address Sub-Schema
const AddressSchema = new Schema<IAddress>({
  type: {
    type: String,
    enum: ['shipping', 'billing'],
    required: true,
  },
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true,
  },
  ward: {
    type: String,
    required: [true, 'Ward is required'],
    trim: true,
  },
  district: {
    type: String,
    required: [true, 'District is required'],
    trim: true,
  },
  city: {
    type: String,
    required: [true, 'City is required'],
    trim: true,
  },
  isDefault: {
    type: Boolean,
    default: false,
  },
}, { _id: true });

// User Schema
const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please enter a valid email address',
      ],
      index: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Don't return password by default
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [100, 'Full name must not exceed 100 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [
        /^[0-9]{10,11}$/,
        'Please enter a valid phone number (10-11 digits)',
      ],
    },
    role: {
      type: String,
      enum: {
        values: ['customer', 'admin', 'staff'],
        message: '{VALUE} is not a valid role',
      },
      default: 'customer',
      // Index created by compound index below: { role: 1, isActive: 1 }
    },
    avatar: {
      type: String,
      default: null,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    addresses: {
      type: [AddressSchema],
      default: [],
    },
    wishlist: [{
      type: Schema.Types.ObjectId,
      ref: 'Product',
    }],
    loyaltyPoints: {
      type: Number,
      default: 0,
      min: [0, 'Loyalty points cannot be negative'],
    },
    lastLogin: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // Automatically add createdAt and updatedAt
    toJSON: {
      virtuals: true,
      transform: function(doc, ret) {
        delete ret.password; // Never send password in JSON
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

// ==================== INDEXES ====================

// Email index (unique) - automatically created by unique: true
// Role index for filtering
UserSchema.index({ role: 1 });
// CreatedAt index for sorting (descending for recent users first)
UserSchema.index({ createdAt: -1 });
// Compound index for active customers
UserSchema.index({ role: 1, isActive: 1 });

// ==================== PRE-SAVE MIDDLEWARE ====================

/**
 * Hash password before saving if it's modified
 */
UserSchema.pre('save', async function(next) {
  // Only hash password if it's new or modified
  if (!this.isModified('password')) {
    return next();
  }

  try {
    // Hash password using our utility function
    this.password = await hashPassword(this.password);
    next();
  } catch (error) {
    next(error as Error);
  }
});

/**
 * Ensure only one default address per type
 */
UserSchema.pre('save', function(next) {
  if (this.isModified('addresses')) {
    // For each address type, ensure only one is default
    const addressTypes = ['shipping', 'billing'] as const;

    addressTypes.forEach(type => {
      const addressesOfType = this.addresses.filter(addr => addr.type === type);
      const defaultCount = addressesOfType.filter(addr => addr.isDefault).length;

      // If multiple defaults, keep only the first one
      if (defaultCount > 1) {
        let foundFirst = false;
        this.addresses.forEach(addr => {
          if (addr.type === type && addr.isDefault) {
            if (foundFirst) {
              addr.isDefault = false;
            }
            foundFirst = true;
          }
        });
      }
    });
  }
  next();
});

// ==================== INSTANCE METHODS ====================

/**
 * Compare password for login
 * @param candidatePassword - Plain text password to compare
 * @returns Promise<boolean> - true if password matches
 */
UserSchema.methods.comparePassword = async function(
  candidatePassword: string
): Promise<boolean> {
  try {
    const { comparePassword } = await import('../utils/password');
    return await comparePassword(candidatePassword, this.password);
  } catch (error) {
    return false;
  }
};

// ==================== STATIC METHODS ====================

/**
 * Find user by email (including password for authentication)
 */
UserSchema.statics.findByEmail = function(email: string) {
  return this.findOne({ email: email.toLowerCase() }).select('+password');
};

/**
 * Find active users
 */
UserSchema.statics.findActive = function() {
  return this.find({ isActive: true });
};

/**
 * Find users by role
 */
UserSchema.statics.findByRole = function(role: 'customer' | 'admin' | 'staff') {
  return this.find({ role });
};

// ==================== VIRTUAL PROPERTIES ====================

/**
 * Get default shipping address
 */
UserSchema.virtual('defaultShippingAddress').get(function() {
  // Check if addresses exists and is an array
  if (!this.addresses || !Array.isArray(this.addresses)) {
    return null;
  }
  return this.addresses.find(addr => addr.type === 'shipping' && addr.isDefault) || null;
});

/**
 * Get default billing address
 */
UserSchema.virtual('defaultBillingAddress').get(function() {
  // Check if addresses exists and is an array
  if (!this.addresses || !Array.isArray(this.addresses)) {
    return null;
  }
  return this.addresses.find(addr => addr.type === 'billing' && addr.isDefault) || null;
});

/**
 * Get wishlist count
 */
UserSchema.virtual('wishlistCount').get(function() {
  return this.wishlist?.length || 0;
});

// ==================== MODEL CREATION ====================

/**
 * Prevent model recompilation in Next.js hot reload
 */
const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
