/**
 * Models Index - Central Export
 *
 * Exports all Mongoose models for easy importing
 *
 * Usage:
 * import { User, Product, Order } from '@/lib/models';
 */

export { default as User } from './User';
export { default as Category } from './Category';
export { default as Product } from './Product';
export { default as Order } from './Order';
export { default as Review } from './Review';
export { default as Post } from './Post';
export { default as Cart } from './Cart';

// Export types
export type { IUser, IAddress } from './User';
export type { ICategory } from './Category';
export type { IProduct, IProductImage, IProductDimensions, IProductSEO } from './Product';
export type { IOrder, IOrderItem, IShippingAddress, IPricing, IPayment, ITracking, IStatusHistory } from './Order';
export type { IReview, IAdminResponse } from './Review';
export type { IPost, IPostSEO } from './Post';
export type { ICart, ICartItem } from './Cart';
