import { create } from 'zustand';
import { CartItem, Product, CustomOrderItem, Order, User } from '@/types';
import { generateId } from '@/lib/format';

// Cart Store
interface CartStore {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  total: () => number;
  itemCount: () => number;
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  addItem: (product) => {
    const items = get().items;
    const existing = items.find(i => i.product.id === product.id);
    if (existing) {
      set({ items: items.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i) });
    } else {
      set({ items: [...items, { product, quantity: 1 }] });
    }
  },
  removeItem: (productId) => set({ items: get().items.filter(i => i.product.id !== productId) }),
  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) { get().removeItem(productId); return; }
    set({ items: get().items.map(i => i.product.id === productId ? { ...i, quantity } : i) });
  },
  clearCart: () => set({ items: [] }),
  total: () => get().items.reduce((sum, i) => {
    const { product, quantity } = i;
    // Apply Buy X Get Y Free discount
    if (product.buyXGetY) {
      const { buy, getFree } = product.buyXGetY;
      const groupSize = buy + getFree;
      const fullGroups = Math.floor(quantity / groupSize);
      const remainder = quantity % groupSize;
      const paidItems = fullGroups * buy + Math.min(remainder, buy);
      return sum + product.price * paidItems;
    }
    return sum + product.price * quantity;
  }, 0),
  itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
}));

// Custom Order Store
interface CustomOrderStore {
  items: CustomOrderItem[];
  addItem: (item: Omit<CustomOrderItem, 'id'>) => void;
  removeItem: (id: string) => void;
  clearItems: () => void;
}

export const useCustomOrderStore = create<CustomOrderStore>((set, get) => ({
  items: [],
  addItem: (item) => set({ items: [...get().items, { ...item, id: generateId() }] }),
  removeItem: (id) => set({ items: get().items.filter(i => i.id !== id) }),
  clearItems: () => set({ items: [] }),
}));

// Auth Store
interface AuthStore {
  user: User | null;
  isAdmin: boolean;
  login: (user: User) => void;
  logout: () => void;
  setAdmin: (isAdmin: boolean) => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: { id: '1', name: 'Demo User', email: 'demo@techstore.com', role: 'customer' },
  isAdmin: false,
  login: (user) => set({ user, isAdmin: user.role === 'admin' }),
  logout: () => set({ user: null, isAdmin: false }),
  setAdmin: (isAdmin) => set({ isAdmin }),
}));

// UI Store
interface UIStore {
  searchQuery: string;
  selectedCategory: string | null;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string | null) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  searchQuery: '',
  selectedCategory: null,
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
}));
