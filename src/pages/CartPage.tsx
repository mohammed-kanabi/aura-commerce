import { motion } from 'framer-motion';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/store';
import { useCurrencyStore, formatPrice } from '@/store/currency';
import { Link } from 'react-router-dom';

export default function CartPage() {
  const { items, updateQuantity, removeItem, total } = useCartStore();
  const currency = useCurrencyStore(s => s.currency);

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="w-20 h-20 rounded-3xl bg-secondary flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-10 h-10 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Your cart is empty</h1>
          <p className="text-muted-foreground mb-8">Discover amazing products in our store.</p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity"
          >
            Browse Products <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-foreground mb-8">Shopping Cart</h1>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item, i) => (
            <motion.div
              key={item.product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex gap-4 p-4 bg-card rounded-2xl border border-border"
            >
              <img src={item.product.image} alt={item.product.name} className="w-24 h-24 rounded-xl object-cover" />
              <div className="flex-1 min-w-0">
                <Link to={`/products/${item.product.id}`} className="font-semibold text-card-foreground hover:text-primary transition-colors line-clamp-1">
                  {item.product.name}
                </Link>
                <p className="text-sm text-muted-foreground mb-3">{item.product.category}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 p-1 rounded-xl bg-secondary">
                    <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="p-1.5 rounded-lg hover:bg-background transition-colors">
                      <Minus className="w-3 h-3 text-foreground" />
                    </button>
                    <span className="w-6 text-center text-sm font-medium text-foreground">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="p-1.5 rounded-lg hover:bg-background transition-colors">
                      <Plus className="w-3 h-3 text-foreground" />
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-foreground">{formatPrice(item.product.price * item.quantity, currency)}</span>
                    <button onClick={() => removeItem(item.product.id)} className="p-2 rounded-xl hover:bg-destructive/10 text-destructive transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-card rounded-3xl border border-border p-6 h-fit sticky top-24">
          <h2 className="text-lg font-semibold text-card-foreground mb-4">Order Summary</h2>
          <div className="space-y-3 mb-6">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="text-foreground font-medium">{formatPrice(total(), currency)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Shipping</span>
              <span className="text-success font-medium">Free</span>
            </div>
            <div className="border-t border-border pt-3 flex justify-between">
              <span className="font-semibold text-foreground">Total</span>
              <span className="text-xl font-bold text-foreground">{formatPrice(total(), currency)}</span>
            </div>
          </div>
          <Link
            to="/checkout"
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity"
          >
            Checkout <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
