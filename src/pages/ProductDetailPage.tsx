import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Star, ShoppingCart, Shield, Truck, Minus, Plus } from 'lucide-react';
import { useProducts } from '@/hooks/useProducts';
import { useCartStore } from '@/store';
import { getDiscountPercentage } from '@/lib/format';
import { useCurrencyStore, formatPrice } from '@/store/currency';
import { ProductCard } from '@/components/ProductCard';
import { useState } from 'react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';

export default function ProductDetailPage() {
  const { t } = useTranslation();
  const { data: products = [] } = useProducts();
  const { id } = useParams();
  const product = products.find(p => p.id === id);
  const addItem = useCartStore(s => s.addItem);
  const currency = useCurrencyStore(s => s.currency);
  const [qty, setQty] = useState(1);

  if (!product) {
    return (
      <div className="px-5 py-16 text-center">
        <p className="text-lg font-semibold text-foreground">{t('products.noProducts')}</p>
        <Link to="/products" className="text-primary text-sm mt-3 inline-block">← {t('products.backToProducts')}</Link>
      </div>
    );
  }

  const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);

  const handleAdd = () => {
    for (let i = 0; i < qty; i++) addItem(product);
    toast.success(`${qty}x ${product.name} added to cart`);
  };

  return (
    <div className="pb-6">
      {/* Back button */}
      <div className="px-5 py-3">
        <Link to="/products" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> {t('products.back')}
        </Link>
      </div>

      {/* Product Image */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-5 mb-5">
        <div className="aspect-square rounded-3xl overflow-hidden bg-secondary/50">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        </div>
      </motion.div>

      {/* Details */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="px-5">
        <span className="text-xs text-primary font-bold uppercase tracking-wider">{product.category}</span>
        <h1 className="text-2xl font-bold text-foreground mt-1 mb-2">{product.name}</h1>

        <div className="flex items-center gap-2 mb-4">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-warning text-warning" />
            <span className="text-sm font-semibold text-foreground">{product.rating}</span>
          </div>
          <span className="text-xs text-muted-foreground">({product.reviewCount} reviews)</span>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2.5 mb-5">
          <span className="text-2xl font-bold text-foreground">{formatPrice(product.price, currency)}</span>
          {product.originalPrice && (
            <>
              <span className="text-sm text-muted-foreground line-through">{formatPrice(product.originalPrice, currency)}</span>
              <span className="px-2 py-0.5 rounded-lg bg-destructive/10 text-destructive text-xs font-bold">
                -{getDiscountPercentage(product.price, product.originalPrice)}%
              </span>
            </>
          )}
        </div>

        <p className="text-sm text-muted-foreground mb-5 leading-relaxed">{product.description}</p>

        {/* Specs */}
        {product.specs && (
          <div className="grid grid-cols-2 gap-2.5 mb-6">
            {Object.entries(product.specs).map(([k, v]) => (
              <div key={k} className="p-3 rounded-2xl bg-secondary/50 border border-border/40">
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">{k}</p>
                <p className="text-sm font-semibold text-foreground mt-0.5">{v}</p>
              </div>
            ))}
          </div>
        )}

        {/* Qty + Add to Cart */}
        <div className="flex items-center gap-3 mb-5">
          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-secondary/60 border border-border/40">
            <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9 rounded-xl hover:bg-background flex items-center justify-center transition-colors active:scale-90">
              <Minus className="w-4 h-4 text-foreground" />
            </button>
            <span className="w-8 text-center font-bold text-foreground">{qty}</span>
            <button onClick={() => setQty(qty + 1)} className="w-9 h-9 rounded-xl hover:bg-background flex items-center justify-center transition-colors active:scale-90">
              <Plus className="w-4 h-4 text-foreground" />
            </button>
          </div>
          <button
            onClick={handleAdd}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl gradient-primary text-primary-foreground font-semibold active:scale-[0.97] transition-all shadow-md shadow-primary/20"
          >
            <ShoppingCart className="w-5 h-5" /> {t('products.addToCart')}
          </button>
        </div>

        {/* Trust badges */}
        <div className="flex gap-4 py-4 border-t border-border/40">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Truck className="w-4 h-4" /> {t('products.freeDelivery')}
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Shield className="w-4 h-4" /> {t('products.qualityGuaranteed')}
          </div>
        </div>
      </motion.div>

      {/* Related */}
      {related.length > 0 && (
        <section className="px-5 pt-8">
          <h2 className="text-lg font-bold text-foreground mb-4">{t('products.relatedProducts')}</h2>
          <div className="grid grid-cols-2 gap-3">
            {related.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
