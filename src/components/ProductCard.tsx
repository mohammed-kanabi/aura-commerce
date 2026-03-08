import { Product } from '@/types';
import { getDiscountPercentage } from '@/lib/format';
import { useCartStore } from '@/store';
import { useCurrencyStore, formatPrice } from '@/store/currency';
import { ShoppingCart, Star, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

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

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
    >
      <Link to={`/products/${product.id}`} className="group block">
        <div className="bg-card rounded-xl border border-border overflow-hidden hover-lift">
          {/* Image */}
          <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {product.originalPrice && (
              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold">
                -{getDiscountPercentage(product.price, product.originalPrice)}%
              </span>
            )}
            <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/10 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
              <button className="p-2 rounded-full bg-card/90 backdrop-blur-sm hover:bg-primary hover:text-primary-foreground transition-colors">
                <Eye className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleAddToCart}
                className="p-2 rounded-full bg-card/90 backdrop-blur-sm hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Info */}
          <div className="p-3">
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mb-0.5">{product.category}</p>
            <h3 className="font-semibold text-card-foreground text-sm line-clamp-1 mb-0.5">{product.name}</h3>
            <div className="flex items-center gap-1 mb-2">
              <Star className="w-3 h-3 fill-warning text-warning" />
              <span className="text-[11px] font-medium text-foreground">{product.rating}</span>
              <span className="text-[11px] text-muted-foreground">({product.reviewCount})</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-1.5">
                <span className="text-sm font-bold text-foreground">{formatPrice(product.price, currency)}</span>
                {product.originalPrice && (
                  <span className="text-xs text-muted-foreground line-through">{formatPrice(product.originalPrice, currency)}</span>
                )}
              </div>
              <button
                onClick={handleAddToCart}
                className="p-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
