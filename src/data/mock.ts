import { Product, Category, Order } from '@/types';

export const categories: Category[] = [
  { id: '1', name: 'Laptops', icon: 'Laptop', count: 24 },
  { id: '2', name: 'Smartphones', icon: 'Smartphone', count: 36 },
  { id: '3', name: 'Audio', icon: 'Headphones', count: 18 },
  { id: '4', name: 'Wearables', icon: 'Watch', count: 12 },
  { id: '5', name: 'Accessories', icon: 'Cable', count: 42 },
  { id: '6', name: 'Gaming', icon: 'Gamepad2', count: 15 },
];

export const products: Product[] = [
  {
    id: '1', name: 'MacBook Pro 16"', description: 'Apple M3 Max chip with 14‑core CPU, 30‑core GPU, 36GB unified memory, 1TB SSD storage.',
    price: 2499, originalPrice: 2799, category: 'Laptops', image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&h=400&fit=crop',
    rating: 4.9, reviewCount: 234, stock: 15, status: 'active', featured: true, createdAt: '2024-01-15',
    specs: { 'Processor': 'M3 Max', 'RAM': '36GB', 'Storage': '1TB SSD', 'Display': '16.2" Liquid Retina XDR' },
  },
  {
    id: '2', name: 'iPhone 15 Pro Max', description: 'A17 Pro chip. Titanium design. Action button. 48MP camera system.',
    price: 1199, originalPrice: 1299, category: 'Smartphones', image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&h=400&fit=crop',
    rating: 4.8, reviewCount: 567, stock: 42, status: 'active', featured: true, createdAt: '2024-02-01',
    specs: { 'Processor': 'A17 Pro', 'Storage': '256GB', 'Display': '6.7" Super Retina XDR', 'Camera': '48MP' },
  },
  {
    id: '3', name: 'Sony WH-1000XM5', description: 'Industry-leading noise cancellation. Crystal clear hands-free calling. 30hr battery.',
    price: 349, originalPrice: 399, category: 'Audio', image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600&h=400&fit=crop',
    rating: 4.7, reviewCount: 891, stock: 67, status: 'active', featured: true, createdAt: '2024-01-20',
    specs: { 'Driver': '30mm', 'Battery': '30 hours', 'Weight': '250g', 'ANC': 'Yes' },
  },
  {
    id: '4', name: 'Apple Watch Ultra 2', description: 'The most rugged and capable Apple Watch. 49mm titanium case.',
    price: 799, category: 'Wearables', image: 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=600&h=400&fit=crop',
    rating: 4.6, reviewCount: 345, stock: 23, status: 'active', createdAt: '2024-02-10',
    specs: { 'Case': '49mm Titanium', 'Battery': '36 hours', 'Display': 'Always-On Retina', 'Water': '100m' },
  },
  {
    id: '5', name: 'Samsung Galaxy S24 Ultra', description: 'Galaxy AI is here. Titanium frame. 200MP camera. S Pen built in.',
    price: 1299, originalPrice: 1419, category: 'Smartphones', image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600&h=400&fit=crop',
    rating: 4.7, reviewCount: 432, stock: 31, status: 'active', createdAt: '2024-02-15',
    specs: { 'Processor': 'Snapdragon 8 Gen 3', 'RAM': '12GB', 'Display': '6.8" QHD+', 'Camera': '200MP' },
  },
  {
    id: '6', name: 'PS5 DualSense Controller', description: 'Haptic feedback and adaptive triggers for an immersive gaming experience.',
    price: 69, category: 'Gaming', image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=600&h=400&fit=crop',
    rating: 4.5, reviewCount: 1230, stock: 150, status: 'active', createdAt: '2024-01-05',
    specs: { 'Connectivity': 'Bluetooth 5.1', 'Battery': '12 hours', 'Weight': '280g', 'Haptics': 'Yes' },
  },
  {
    id: '7', name: 'Dell XPS 15', description: 'Intel Core i9, NVIDIA RTX 4070, 32GB DDR5, 15.6" OLED display.',
    price: 1899, originalPrice: 2199, category: 'Laptops', image: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&h=400&fit=crop',
    rating: 4.6, reviewCount: 189, stock: 8, status: 'active', createdAt: '2024-03-01',
    specs: { 'Processor': 'i9-13900H', 'RAM': '32GB DDR5', 'GPU': 'RTX 4070', 'Display': '15.6" OLED' },
  },
  {
    id: '8', name: 'AirPods Pro 2', description: 'Active Noise Cancellation. Adaptive Audio. Personalized Spatial Audio.',
    price: 249, category: 'Audio', image: 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=600&h=400&fit=crop',
    rating: 4.8, reviewCount: 2100, stock: 89, status: 'active', featured: true, createdAt: '2024-01-12',
    specs: { 'Chip': 'H2', 'ANC': 'Active', 'Battery': '6hr (30hr with case)', 'Water': 'IPX4' },
  },
];

export const sampleOrders: Order[] = [
  {
    id: 'ORD-001', items: [{ product: products[0], quantity: 1 }], total: 2499,
    status: 'shipped', trackingNumber: 'TRK-9876543210',
    address: { fullName: 'John Doe', street: '123 Tech Lane', city: 'San Francisco', state: 'CA', zipCode: '94102', country: 'US', phone: '+1 555-0123' },
    createdAt: '2024-03-01T10:00:00Z', updatedAt: '2024-03-03T14:30:00Z',
  },
  {
    id: 'ORD-002', items: [{ product: products[2], quantity: 1 }, { product: products[7], quantity: 2 }], total: 847,
    status: 'processing',
    address: { fullName: 'Jane Smith', street: '456 Innovation Blvd', city: 'Austin', state: 'TX', zipCode: '73301', country: 'US', phone: '+1 555-0456' },
    createdAt: '2024-03-05T09:15:00Z', updatedAt: '2024-03-05T09:15:00Z',
  },
  {
    id: 'ORD-003', items: [{ product: products[1], quantity: 1 }], total: 1199,
    status: 'delivered',
    address: { fullName: 'Bob Wilson', street: '789 Digital Dr', city: 'Seattle', state: 'WA', zipCode: '98101', country: 'US', phone: '+1 555-0789' },
    createdAt: '2024-02-20T16:00:00Z', updatedAt: '2024-02-25T11:00:00Z',
  },
];
