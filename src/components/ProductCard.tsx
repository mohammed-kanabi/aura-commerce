import { Product } from '@/types';
import { getDiscountPercentage } from '@/lib/format';
import { useCartStore } from '@/store';
import { useCurrencyStore, formatPrice } from '@/store/currency';
import { ShoppingCart, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { CountdownTimer } from '@/components/CountdownTimer';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const addItem = useCartStore(s => s.addItem);
  const currency = useCurrencyStore(s => s.currency);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product);
    toast.success(`${product.name} added to cart`);
  };

  const hasTimedDiscount = product.discountEndsAt && product.originalPrice;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.35 }}
    >
      <Link to={`/products/${product.id}`} className="group block">
        <div className="bg-card rounded-2xl border border-border/60 overflow-hidden hover:shadow-lg hover:shadow-black/5 hover:-translate-y-0.5 transition-all duration-300">
          {/* Image */}
          <div className="relative aspect-square overflow-hidden bg-secondary/50">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {product.originalPrice && (
              <span className="absolute top-2.5 start-2.5 px-2.5 py-1 rounded-xl bg-destructive text-destructive-foreground text-[11px] font-bold shadow-sm">
                {getDiscountPercentage(product.price, product.originalPrice)}%-
              </span>
            )}
            {/* Buy X Get Y badge */}
            {product.buyXGetY && (
              <span className="absolute top-2.5 end-2.5 px-2 py-1 rounded-xl bg-primary text-primary-foreground text-[10px] font-bold shadow-sm">
                {product.buyXGetY.buy}+{product.buyXGetY.getFree} 🎁
              </span>
            )}
            {/* Countdown timer badge */}
            {hasTimedDiscount && (
              <div className="absolute bottom-2 start-2 end-2 flex justify-center">
                <div className="px-2.5 py-1 rounded-xl bg-foreground/80 backdrop-blur-sm text-background">
                  <CountdownTimer endsAt={product.discountEndsAt!} className="text-background" />
                </div>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="p-3.5">
            <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">{product.category}</p>
            <h3 className="font-semibold text-card-foreground text-[13px] line-clamp-1 mb-1.5">{product.name}</h3>
            <div className="flex items-center gap-1 mb-3">
              <Star className="w-3.5 h-3.5 fill-warning text-warning" />
              <span className="text-[11px] font-semibold text-foreground">{product.rating}</span>
              <span className="text-[11px] text-muted-foreground">({product.reviewCount})</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-0.5">
                {product.originalPrice && (
                  <span className="text-[10px] text-muted-foreground line-through">{formatPrice(product.originalPrice, currency)}</span>
                )}
                <span className="text-sm font-bold text-foreground">{formatPrice(product.price, currency)}</span>
              </div>
              <button
                onClick={handleAddToCart}
                className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-primary-foreground active:scale-90 transition-all"
              >
                <ShoppingCart className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
