/**
 * Cart validation utilities
 * Helps validate cart items against database and clean up invalid products
 */

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  category: string;
}

export interface ValidationResult {
  valid: Array<{
    id: string;
    name: string;
    price: number;
    isActive: boolean;
    stock: number;
  }>;
  invalid: string[];
  summary: {
    total: number;
    valid: number;
    invalid: number;
    inactive: number;
  };
}

export interface CleanupResult {
  cleanedItems: CartItem[];
  removedItems: CartItem[];
  issues: Array<{
    item: CartItem;
    reason: 'not_found' | 'inactive' | 'out_of_stock';
  }>;
}

/**
 * Validate cart items against database
 */
export async function validateCartItems(items: CartItem[]): Promise<ValidationResult> {
  if (items.length === 0) {
    return {
      valid: [],
      invalid: [],
      summary: { total: 0, valid: 0, invalid: 0, inactive: 0 }
    };
  }

  try {
    const productIds = items.map(item => item.id);

    const response = await fetch('/api/products/validate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ productIds }),
    });

    if (!response.ok) {
      throw new Error('Validation request failed');
    }

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error || 'Validation failed');
    }

    return result.data;
  } catch (error) {
    console.error('[validateCartItems] Error:', error);
    throw error;
  }
}

/**
 * Clean cart items by removing invalid products
 */
export async function cleanupCart(items: CartItem[]): Promise<CleanupResult> {
  const validation = await validateCartItems(items);

  const validIds = new Set(validation.valid.map(p => p.id));
  const inactiveIds = new Set(
    validation.valid.filter(p => !p.isActive).map(p => p.id)
  );
  const outOfStockIds = new Set(
    validation.valid.filter(p => p.stock === 0).map(p => p.id)
  );

  const cleanedItems: CartItem[] = [];
  const removedItems: CartItem[] = [];
  const issues: CleanupResult['issues'] = [];

  for (const item of items) {
    // Check if product exists
    if (!validIds.has(item.id)) {
      removedItems.push(item);
      issues.push({ item, reason: 'not_found' });
      continue;
    }

    // Check if product is active
    if (inactiveIds.has(item.id)) {
      removedItems.push(item);
      issues.push({ item, reason: 'inactive' });
      continue;
    }

    // Check stock (optional - you may want to allow checkout and handle at order time)
    if (outOfStockIds.has(item.id)) {
      removedItems.push(item);
      issues.push({ item, reason: 'out_of_stock' });
      continue;
    }

    // Item is valid
    cleanedItems.push(item);
  }

  return {
    cleanedItems,
    removedItems,
    issues,
  };
}

/**
 * Get human-readable reason for item removal
 */
export function getRemovalReason(reason: CleanupResult['issues'][0]['reason']): string {
  switch (reason) {
    case 'not_found':
      return 'Sản phẩm không còn tồn tại';
    case 'inactive':
      return 'Sản phẩm đã ngừng kinh doanh';
    case 'out_of_stock':
      return 'Sản phẩm đã hết hàng';
    default:
      return 'Sản phẩm không khả dụng';
  }
}
