import { Product, Category, Order } from '@/types';

export const categories: Category[] = [
  { id: '1', name: 'Fresh Fruits', icon: '🍎', count: 28 },
  { id: '2', name: 'Vegetables', icon: '🥬', count: 34 },
  { id: '3', name: 'Dairy & Eggs', icon: '🧀', count: 16 },
  { id: '4', name: 'Meat & Poultry', icon: '🍗', count: 20 },
  { id: '5', name: 'Bakery', icon: '🥖', count: 14 },
  { id: '6', name: 'Pantry Staples', icon: '🫙', count: 38 },
  { id: '7', name: 'Beverages', icon: '🥤', count: 22 },
  { id: '8', name: 'Frozen Foods', icon: '🧊', count: 18 },
];

export const products: Product[] = [
  {
    id: '1', name: 'Organic Avocados (4 pack)', description: 'Perfectly ripe Hass avocados, certified organic. Great for guacamole, toast, or salads.',
    price: 5.99, originalPrice: 7.49, category: 'Fresh Fruits', image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=600&h=400&fit=crop',
    rating: 4.8, reviewCount: 324, stock: 120, status: 'active', featured: true, createdAt: '2024-01-15',
    specs: { 'Origin': 'Mexico', 'Type': 'Hass', 'Weight': '~800g', 'Organic': 'Yes' },
  },
  {
    id: '2', name: 'Fresh Strawberries (1 lb)', description: 'Sweet, juicy strawberries picked at peak ripeness. Perfect for snacking or desserts.',
    price: 4.49, originalPrice: 5.99, category: 'Fresh Fruits', image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=600&h=400&fit=crop',
    rating: 4.9, reviewCount: 567, stock: 85, status: 'active', featured: true, createdAt: '2024-02-01',
    specs: { 'Origin': 'California', 'Weight': '1 lb', 'Season': 'Spring', 'Organic': 'No' },
  },
  {
    id: '3', name: 'Baby Spinach (5 oz)', description: 'Tender baby spinach leaves, triple-washed and ready to eat. Rich in iron and vitamins.',
    price: 3.49, category: 'Vegetables', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600&h=400&fit=crop',
    rating: 4.7, reviewCount: 231, stock: 150, status: 'active', featured: true, createdAt: '2024-01-20',
    specs: { 'Weight': '5 oz', 'Type': 'Baby Spinach', 'Washed': 'Yes', 'Organic': 'Yes' },
  },
  {
    id: '4', name: 'Free-Range Eggs (dozen)', description: 'Farm-fresh eggs from free-range hens. Rich golden yolks with superior taste.',
    price: 6.99, category: 'Dairy & Eggs', image: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=600&h=400&fit=crop',
    rating: 4.8, reviewCount: 445, stock: 200, status: 'active', featured: true, createdAt: '2024-02-10',
    specs: { 'Count': '12', 'Type': 'Free-Range', 'Grade': 'AA', 'Size': 'Large' },
  },
  {
    id: '5', name: 'Atlantic Salmon Fillet', description: 'Fresh Atlantic salmon, sustainably sourced. Rich in omega-3 fatty acids.',
    price: 12.99, originalPrice: 15.99, category: 'Meat & Poultry', image: 'https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?w=600&h=400&fit=crop',
    rating: 4.6, reviewCount: 189, stock: 45, status: 'active', createdAt: '2024-02-15',
    specs: { 'Weight': '~1 lb', 'Type': 'Atlantic', 'Wild/Farmed': 'Farmed', 'Sustainable': 'Yes' },
  },
  {
    id: '6', name: 'Artisan Sourdough Loaf', description: 'Artisan sourdough bread with a crispy crust and tangy flavor. Baked fresh daily.',
    price: 5.49, category: 'Bakery', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&h=400&fit=crop',
    rating: 4.9, reviewCount: 678, stock: 60, status: 'active', createdAt: '2024-01-05',
    specs: { 'Weight': '1.5 lb', 'Type': 'Sourdough', 'Sliced': 'No', 'Fresh': 'Daily' },
  },
  {
    id: '7', name: 'Organic Whole Milk (1 gal)', description: 'Creamy organic whole milk from pasture-raised cows. No hormones or antibiotics.',
    price: 7.49, originalPrice: 8.99, category: 'Dairy & Eggs', image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600&h=400&fit=crop',
    rating: 4.7, reviewCount: 312, stock: 95, status: 'active', createdAt: '2024-03-01',
    specs: { 'Volume': '1 Gallon', 'Type': 'Whole Milk', 'Organic': 'Yes', 'Pasteurized': 'Yes' },
  },
  {
    id: '8', name: 'Extra Virgin Olive Oil', description: 'Cold-pressed Italian olive oil. Perfect for cooking, dressings, and dipping.',
    price: 11.99, category: 'Pantry Staples', image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&h=400&fit=crop',
    rating: 4.8, reviewCount: 456, stock: 110, status: 'active', featured: true, createdAt: '2024-01-12',
    specs: { 'Volume': '500ml', 'Origin': 'Italy', 'Type': 'Extra Virgin', 'Cold-Pressed': 'Yes' },
  },
  {
    id: '9', name: 'Broccoli Crown', description: 'Fresh broccoli crowns, bright green and firm. Excellent source of vitamins C and K.',
    price: 2.49, category: 'Vegetables', image: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=600&h=400&fit=crop',
    rating: 4.5, reviewCount: 178, stock: 130, status: 'active', createdAt: '2024-02-20',
    specs: { 'Weight': '~1 lb', 'Type': 'Crown', 'Organic': 'No', 'Origin': 'Local' },
  },
  {
    id: '10', name: 'Grass-Fed Ground Beef (1 lb)', description: '100% grass-fed ground beef. Lean, flavorful, and humanely raised.',
    price: 9.99, originalPrice: 11.99, category: 'Meat & Poultry', image: 'https://images.unsplash.com/photo-1588168333986-5078d3ae3976?w=600&h=400&fit=crop',
    rating: 4.7, reviewCount: 298, stock: 70, status: 'active', createdAt: '2024-01-25',
    specs: { 'Weight': '1 lb', 'Type': 'Ground', 'Feed': 'Grass-Fed', 'Lean': '85/15' },
  },
  {
    id: '11', name: 'Fresh Orange Juice (64 oz)', description: 'Freshly squeezed premium orange juice. No added sugar, no preservatives.',
    price: 6.49, category: 'Beverages', image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=600&h=400&fit=crop',
    rating: 4.6, reviewCount: 210, stock: 80, status: 'active', createdAt: '2024-02-05',
    specs: { 'Volume': '64 oz', 'Type': 'Fresh Squeezed', 'Added Sugar': 'No', 'Pasteurized': 'Yes' },
  },
  {
    id: '12', name: 'Mixed Frozen Berries (2 lb)', description: 'Premium blend of blueberries, raspberries, and blackberries. Perfect for smoothies.',
    price: 8.99, originalPrice: 10.99, category: 'Frozen Foods', image: 'https://images.unsplash.com/photo-1563746098251-d35aef196e83?w=600&h=400&fit=crop',
    rating: 4.7, reviewCount: 340, stock: 65, status: 'active', createdAt: '2024-01-18',
    specs: { 'Weight': '2 lb', 'Type': 'Mixed Berries', 'Organic': 'Yes', 'No Added Sugar': 'Yes' },
  },
];

export const sampleOrders: Order[] = [
  {
    id: 'ORD-001', items: [{ product: products[0], quantity: 2 }, { product: products[3], quantity: 1 }], total: 18.97,
    status: 'shipped', trackingNumber: 'TRK-9876543210',
    address: { fullName: 'Sarah Johnson', street: '123 Oak Avenue', city: 'Portland', state: 'OR', zipCode: '97201', country: 'US', phone: '+1 555-0123' },
    createdAt: '2024-03-01T10:00:00Z', updatedAt: '2024-03-03T14:30:00Z',
  },
  {
    id: 'ORD-002', items: [{ product: products[5], quantity: 2 }, { product: products[7], quantity: 1 }], total: 22.97,
    status: 'processing',
    address: { fullName: 'Mike Chen', street: '456 Maple Street', city: 'Austin', state: 'TX', zipCode: '73301', country: 'US', phone: '+1 555-0456' },
    createdAt: '2024-03-05T09:15:00Z', updatedAt: '2024-03-05T09:15:00Z',
  },
  {
    id: 'ORD-003', items: [{ product: products[4], quantity: 1 }, { product: products[2], quantity: 3 }], total: 23.46,
    status: 'delivered',
    address: { fullName: 'Emily Davis', street: '789 Pine Road', city: 'Seattle', state: 'WA', zipCode: '98101', country: 'US', phone: '+1 555-0789' },
    createdAt: '2024-02-20T16:00:00Z', updatedAt: '2024-02-25T11:00:00Z',
  },
];
