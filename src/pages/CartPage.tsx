import { motion } from 'framer-motion';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/store';
import { useCurrencyStore, formatPrice } from '@/store/currency';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function CartPage() {
  const { t } = useTranslation();
  const { items, updateQuantity, removeItem, total } = useCartStore();
  const currency = useCurrencyStore(s => s.currency);

  if (items.length === 0) {
    return (
      <div className="px-5 py-20 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="w-20 h-20 rounded-3xl bg-secondary/60 flex items-center justify-center mx-auto mb-5">
            <ShoppingBag className="w-9 h-9 text-muted-foreground" />
          </div>
          <h1 className="text-xl font-bold text-foreground mb-1.5">{t('cart.empty')}</h1>
          <p className="text-sm text-muted-foreground mb-6">{t('cart.emptyDesc')}</p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl gradient-primary text-primary-foreground font-semibold active:scale-[0.97] transition-all"
          >
            {t('cart.browseProducts')} <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="px-5 py-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-foreground mb-5">{t('cart.title')}</h1>
      </motion.div>

      {/* Cart items */}
      <div className="space-y-3 mb-6">
        {items.map((item, i) => (
          <motion.div
            key={item.product.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="flex gap-3 p-3 bg-card rounded-2xl border border-border/50"
          >
            <img src={item.product.image} alt={item.product.name} className="w-20 h-20 rounded-xl object-cover flex-shrink-0" />
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div>
                <Link to={`/products/${item.product.id}`} className="font-semibold text-foreground text-sm line-clamp-1 hover:text-primary transition-colors">
                  {item.product.name}
                </Link>
                <p className="text-[11px] text-muted-foreground mt-0.5">{item.product.category}</p>
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-1.5 p-1 rounded-xl bg-secondary/60">
                  <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="w-7 h-7 rounded-lg hover:bg-background flex items-center justify-center transition-colors active:scale-90">
                    <Minus className="w-3 h-3 text-foreground" />
                  </button>
                  <span className="w-5 text-center text-xs font-bold text-foreground">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="w-7 h-7 rounded-lg hover:bg-background flex items-center justify-center transition-colors active:scale-90">
                    <Plus className="w-3 h-3 text-foreground" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-foreground">{formatPrice(item.product.price * item.quantity, currency)}</span>
                  <button onClick={() => removeItem(item.product.id)} className="w-8 h-8 rounded-xl hover:bg-destructive/10 text-destructive flex items-center justify-center transition-colors active:scale-90">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Summary */}
      <div className="bg-card rounded-3xl border border-border/50 p-5">
        <h2 className="text-base font-bold text-foreground mb-4">{t('cart.orderSummary')}</h2>
        <div className="space-y-2.5 mb-5">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{t('cart.subtotal')}</span>
            <span className="text-foreground font-medium">{formatPrice(total(), currency)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{t('cart.delivery')}</span>
            <span className="text-primary font-medium">{t('cart.free')}</span>
          </div>
          <div className="border-t border-border/50 pt-2.5 flex justify-between">
            <span className="font-bold text-foreground">{t('cart.total')}</span>
            <span className="text-lg font-bold text-foreground">{formatPrice(total(), currency)}</span>
          </div>
        </div>
        <Link
          to="/checkout"
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl gradient-primary text-primary-foreground font-semibold active:scale-[0.97] transition-all shadow-md shadow-primary/20"
        >
          {t('cart.checkout')} <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
