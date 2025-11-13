/**
 * Settings Utility Functions
 *
 * Helper functions for retrieving and managing application settings
 */

import Settings from '@/lib/models/Settings';
import dbConnect from '@/lib/db/mongodb';

/**
 * Get low stock threshold from settings
 * @returns {Promise<number>} The low stock threshold value (default: 10)
 */
export async function getLowStockThreshold(): Promise<number> {
  try {
    await dbConnect();
    const settings = await Settings.getSettings();
    return settings?.lowStockThreshold ?? 10;
  } catch (error) {
    console.error('Error getting low stock threshold:', error);
    return 10; // Fallback to default
  }
}

/**
 * Get all settings
 * @returns {Promise<any>} The settings object
 */
export async function getSettings() {
  try {
    await dbConnect();
    return await Settings.getSettings();
  } catch (error) {
    console.error('Error getting settings:', error);
    return null;
  }
}
