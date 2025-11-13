/**
 * Settings API Routes
 *
 * Endpoints:
 * - GET /api/settings - Get website settings (Public)
 * - PUT /api/settings - Update settings (Admin only)
 */

import { NextRequest } from 'next/server';
import { z } from 'zod';
import dbConnect from '@/lib/db/mongodb';
import Settings from '@/lib/models/Settings';
import { authenticate } from '@/lib/middleware/auth';
import { requireAdmin } from '@/lib/middleware/roleGuard';
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  HttpStatus
} from '@/lib/utils/apiResponse';

/**
 * GET /api/settings - Get website settings
 *
 * Authentication: Not required (public endpoint)
 *
 * Returns current website settings for public use
 */
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const settings = await Settings.getSettings();

    const settingsObj = settings.toObject();

    return successResponse({
      settings: {
        logo: settingsObj.logo,
        favicon: settingsObj.favicon,
        logoDark: settingsObj.logoDark,
        companyName: settingsObj.companyName,
        hotline: settingsObj.hotline,
        email: settingsObj.email,
        address: settingsObj.address,
        workingHours: settingsObj.workingHours,
        socialMedia: settingsObj.socialMedia,
        footerColumns: settingsObj.footerColumns,
        footerCopyright: settingsObj.footerCopyright,
        footerDescription: settingsObj.footerDescription,
        banners: settingsObj.banners?.filter((b: any) => b.isActive),
        siteTitle: settingsObj.siteTitle,
        siteDescription: settingsObj.siteDescription,
        freeShippingThreshold: settingsObj.freeShippingThreshold,
        lowStockThreshold: settingsObj.lowStockThreshold,
        enableReviews: settingsObj.enableReviews,
        enableWishlist: settingsObj.enableWishlist,
        enableLoyaltyProgram: settingsObj.enableLoyaltyProgram,
        maintenanceMode: settingsObj.maintenanceMode,
        maintenanceMessage: settingsObj.maintenanceMessage,
      }
    }, 'Settings retrieved successfully');

  } catch (error: any) {
    console.error('[GET /api/settings] Error:', error);

    return errorResponse(
      'Failed to retrieve settings',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'SETTINGS_RETRIEVAL_ERROR'
    );
  }
}

/**
 * PUT /api/settings - Update settings
 *
 * Authentication: Required
 * Authorization: Admin only
 *
 * Request Body: Partial<ISettings>
 */
export async function PUT(request: NextRequest) {
  try {
    await dbConnect();

    const user = await authenticate(request);
    requireAdmin(user);

    // Logo validation schema with strict safety checks
    const logoSchema = z.object({
      url: z.string()
        .trim()
        .min(1, 'Logo URL is required')
        .regex(/^(\/|https?:\/\/)/, 'Invalid URL format')
        .max(500, 'URL too long'),
      alt: z.string().trim().max(200, 'Alt text too long').optional(),
      width: z.number().int().min(0).max(5000, 'Width too large').optional(),
      height: z.number().int().min(0).max(5000, 'Height too large').optional(),
      mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', '']).optional(),
      uploadedAt: z.union([z.string(), z.date()]).optional(),
    }).passthrough(); // Use passthrough instead of strict to allow extra fields

    // Validation schema (all fields optional)
    const updateSettingsSchema = z.object({
      logo: logoSchema.optional(),
      favicon: logoSchema.optional(),
      logoDark: logoSchema.optional(),
      companyName: z.string().trim().min(1).max(100, 'Company name too long').optional(),
      hotline: z.string().trim().optional(),
      email: z.string().email().toLowerCase().optional(),
      address: z.string().trim().optional(),
      workingHours: z.string().trim().optional(),
      socialMedia: z.array(z.object({
        platform: z.string(),
        url: z.string(),
        icon: z.string().optional(),
      })).optional(),
      footerColumns: z.array(z.object({
        title: z.string(),
        links: z.array(z.object({
          text: z.string(),
          url: z.string(),
        })),
      })).optional(),
      footerCopyright: z.string().trim().optional(),
      footerDescription: z.string().trim().optional(),
      banners: z.array(z.object({
        _id: z.any().optional(), // Allow _id from existing banners
        title: z.string(),
        subtitle: z.string().optional(),
        image: z.string(),
        link: z.string().optional(),
        buttonText: z.string().optional(),
        isActive: z.boolean().optional(),
        order: z.number().optional(),
      }).passthrough()).optional(),
      siteTitle: z.string().trim().optional(),
      siteDescription: z.string().trim().optional(),
      siteKeywords: z.array(z.string()).optional(),
      freeShippingThreshold: z.number().min(0).optional(),
      lowStockThreshold: z.number().min(0).max(1000).optional(),
      enableReviews: z.boolean().optional(),
      enableWishlist: z.boolean().optional(),
      enableLoyaltyProgram: z.boolean().optional(),
      notificationEmail: z.string().email().optional(),
      emailNotificationsEnabled: z.boolean().optional(),
      maintenanceMode: z.boolean().optional(),
      maintenanceMessage: z.string().trim().optional(),
    });

    const body = await request.json();
    const validation = updateSettingsSchema.safeParse(body);

    if (!validation.success) {
      console.error('[PUT /api/settings] Validation failed:', validation.error.format());
      return validationErrorResponse(validation.error);
    }

    const updates = validation.data;

    const settings = await Settings.updateSettings(updates);

    const settingsObj = settings.toObject();

    return successResponse({
      settings: {
        id: settingsObj._id,
        logo: settingsObj.logo,
        favicon: settingsObj.favicon,
        logoDark: settingsObj.logoDark,
        companyName: settingsObj.companyName,
        hotline: settingsObj.hotline,
        email: settingsObj.email,
        address: settingsObj.address,
        workingHours: settingsObj.workingHours,
        socialMedia: settingsObj.socialMedia,
        footerColumns: settingsObj.footerColumns,
        footerCopyright: settingsObj.footerCopyright,
        footerDescription: settingsObj.footerDescription,
        banners: settingsObj.banners,
        siteTitle: settingsObj.siteTitle,
        siteDescription: settingsObj.siteDescription,
        siteKeywords: settingsObj.siteKeywords,
        freeShippingThreshold: settingsObj.freeShippingThreshold,
        lowStockThreshold: settingsObj.lowStockThreshold,
        enableReviews: settingsObj.enableReviews,
        enableWishlist: settingsObj.enableWishlist,
        enableLoyaltyProgram: settingsObj.enableLoyaltyProgram,
        notificationEmail: settingsObj.notificationEmail,
        emailNotificationsEnabled: settingsObj.emailNotificationsEnabled,
        maintenanceMode: settingsObj.maintenanceMode,
        maintenanceMessage: settingsObj.maintenanceMessage,
        updatedAt: settingsObj.updatedAt,
      }
    }, 'Settings updated successfully');

  } catch (error: any) {
    console.error('[PUT /api/settings] Error:', error);

    if (error.name === 'AuthenticationError') {
      return unauthorizedResponse();
    }

    if (error.name === 'AuthorizationError') {
      return forbiddenResponse();
    }

    if (error.name === 'ValidationError') {
      return errorResponse(
        'Validation failed',
        HttpStatus.BAD_REQUEST,
        'VALIDATION_ERROR',
        { details: error.message }
      );
    }

    return errorResponse(
      'Failed to update settings',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'SETTINGS_UPDATE_ERROR'
    );
  }
}
