// Types for the e-commerce app

export interface Product {
  id: string;
  name: string;
  description: string;
  /** Price in Iraqi Dinar (IQD) */
  price: number;
  /** Original price in IQD before discount */
  originalPrice?: number;
  /** ISO date string — when the discount expires. If set, a countdown timer shows on the product. */
  discountEndsAt?: string;
  /** Buy X Get Y Free — e.g. { buy: 2, getFree: 1 } means buy 2 get 1 free */
  buyXGetY?: { buy: number; getFree: number };
  category: string;
  image: string;
  images?: string[];
  rating: number;
  reviewCount: number;
  stock: number;
  status: 'active' | 'draft' | 'out_of_stock';
  specs?: Record<string, string>;
  featured?: boolean;
  /** Mark as daily flash deal */
  isFlashDeal?: boolean;
  createdAt: string;
}

export interface Bundle {
  id: string;
  name: string;
  description: string;
  /** Product IDs included in this bundle */
  productIds: string[];
  /** Bundle price in IQD (should be less than sum of individual prices) */
  bundlePrice: number;
  image: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CustomOrderItem {
  id: string;
  name: string;
  quantity: number;
  description: string;
  photo?: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  customItems?: CustomOrderItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  address: Address;
  createdAt: string;
  updatedAt: string;
  trackingNumber?: string;
}

export interface Address {
  fullName: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  avatar?: string;
}

export type Category = {
  id: string;
  name: string;
  icon: string;
  count: number;
};
