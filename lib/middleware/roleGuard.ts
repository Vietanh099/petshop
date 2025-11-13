/**
 * Role Guard Middleware
 *
 * Enforces role-based access control (RBAC)
 * Use after authentication to check user permissions
 *
 * Usage:
 * const user = await authenticate(request);
 * requireRole(user, 'admin'); // Throws if not admin
 * requireRole(user, ['admin', 'staff']); // Throws if not admin or staff
 */

import { AuthenticatedUser, hasRole } from './auth';

export class AuthorizationError extends Error {
  constructor(message: string, public statusCode: number = 403) {
    super(message);
    this.name = 'AuthorizationError';
  }
}

/**
 * Require specific role(s)
 * @throws AuthorizationError if user doesn't have required role
 */
export function requireRole(
  user: AuthenticatedUser,
  roles: string | string[]
): void {
  const allowedRoles = Array.isArray(roles) ? roles : [roles];

  if (!hasRole(user, allowedRoles)) {
    throw new AuthorizationError(
      `Access denied. Required role(s): ${allowedRoles.join(', ')}`,
      403
    );
  }
}

/**
 * Require admin role
 * @throws AuthorizationError if user is not admin
 */
export function requireAdmin(user: AuthenticatedUser): void {
  if (user.role !== 'admin') {
    throw new AuthorizationError(
      'Access denied. Admin privileges required.',
      403
    );
  }
}

/**
 * Require staff or admin role
 * @throws AuthorizationError if user is not staff or admin
 */
export function requireStaff(user: AuthenticatedUser): void {
  if (user.role !== 'staff' && user.role !== 'admin') {
    throw new AuthorizationError(
      'Access denied. Staff privileges required.',
      403
    );
  }
}

/**
 * Require customer role (regular user)
 * @throws AuthorizationError if user is not customer
 */
export function requireCustomer(user: AuthenticatedUser): void {
  if (user.role !== 'customer') {
    throw new AuthorizationError(
      'Access denied. Customer account required.',
      403
    );
  }
}

/**
 * Check if user can access resource
 * Allows admin, staff, or resource owner
 */
export function canAccessResource(
  user: AuthenticatedUser,
  resourceOwnerId: string
): boolean {
  // Admin and staff can access any resource
  if (user.role === 'admin' || user.role === 'staff') {
    return true;
  }

  // Users can access their own resources
  return user.id === resourceOwnerId;
}

/**
 * Require resource access (owner, staff, or admin)
 * @throws AuthorizationError if user cannot access resource
 */
export function requireResourceAccess(
  user: AuthenticatedUser,
  resourceOwnerId: string,
  resourceName: string = 'resource'
): void {
  if (!canAccessResource(user, resourceOwnerId)) {
    throw new AuthorizationError(
      `Access denied. You don't have permission to access this ${resourceName}.`,
      403
    );
  }
}

/**
 * Check if user can modify resource
 * Only admin or resource owner can modify
 */
export function canModifyResource(
  user: AuthenticatedUser,
  resourceOwnerId: string
): boolean {
  // Admin can modify anything
  if (user.role === 'admin') {
    return true;
  }

  // Users can only modify their own resources
  return user.id === resourceOwnerId;
}

/**
 * Require resource modification permission
 * @throws AuthorizationError if user cannot modify resource
 */
export function requireResourceModification(
  user: AuthenticatedUser,
  resourceOwnerId: string,
  resourceName: string = 'resource'
): void {
  if (!canModifyResource(user, resourceOwnerId)) {
    throw new AuthorizationError(
      `Access denied. You don't have permission to modify this ${resourceName}.`,
      403
    );
  }
}

/**
 * Check if user can delete resource
 * Only admin can delete
 */
export function canDeleteResource(user: AuthenticatedUser): boolean {
  return user.role === 'admin';
}

/**
 * Require resource deletion permission
 * @throws AuthorizationError if user cannot delete resource
 */
export function requireResourceDeletion(
  user: AuthenticatedUser,
  resourceName: string = 'resource'
): void {
  if (!canDeleteResource(user)) {
    throw new AuthorizationError(
      `Access denied. Admin privileges required to delete ${resourceName}.`,
      403
    );
  }
}

// Re-export hasRole from auth for convenience
export { hasRole } from './auth';

/**
 * Role hierarchy levels for comparison
 */
export const ROLE_LEVELS = {
  customer: 1,
  staff: 2,
  admin: 3,
} as const;

/**
 * Check if user has higher or equal role level
 */
export function hasRoleLevel(
  user: AuthenticatedUser,
  minimumRole: 'customer' | 'admin' | 'staff'
): boolean {
  const userLevel = ROLE_LEVELS[user.role];
  const requiredLevel = ROLE_LEVELS[minimumRole];

  return userLevel >= requiredLevel;
}

/**
 * Require minimum role level
 * @throws AuthorizationError if user doesn't meet minimum role level
 */
export function requireRoleLevel(
  user: AuthenticatedUser,
  minimumRole: 'customer' | 'admin' | 'staff'
): void {
  if (!hasRoleLevel(user, minimumRole)) {
    throw new AuthorizationError(
      `Access denied. Minimum role required: ${minimumRole}`,
      403
    );
  }
}
