// Types for the e-commerce app

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  image: string;
  images?: string[];
  rating: number;
  reviewCount: number;
  stock: number;
  status: 'active' | 'draft' | 'out_of_stock';
  specs?: Record<string, string>;
  featured?: boolean;
  createdAt: string;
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
