import { Link } from 'react-router-dom';
import { useProducts } from '@/hooks/useProducts';
import { formatPrice } from '@/store/currency';
import { CountdownTimer } from '@/components/CountdownTimer';
import { ShoppingCart, Zap } from 'lucide-react';
import { useCartStore } from '@/store';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';

export function FlashDeal() {
  const { t } = useTranslation();
  const { data: products = [] } = useProducts();
  const flashProduct = products.find(p => p.isFlashDeal && p.discountEndsAt);
  const addItem = useCartStore(s => s.addItem);

  if (!flashProduct) return null;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(flashProduct);
    toast.success(`${flashProduct.name} added to cart`);
  };

  const discount = flashProduct.originalPrice
    ? Math.round(((flashProduct.originalPrice - flashProduct.price) / flashProduct.originalPrice) * 100)
    : 0;

  return (
    <section className="px-5 py-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-7 h-7 rounded-lg bg-destructive/10 flex items-center justify-center">
          <Zap className="w-4 h-4 text-destructive fill-destructive" />
        </div>
        <h2 className="text-lg font-bold text-foreground">{t('home.flashDeal')}</h2>
      </div>

      <Link to={`/products/${flashProduct.id}`} className="block">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-destructive/5 to-accent/5 border border-destructive/10">
          {/* Image */}
          <div className="relative h-44 overflow-hidden">
            <img
              src={flashProduct.image}
              alt={flashProduct.name}
              className="w-full h-full object-cover"
            />
            {/* Dark overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 to-transparent" />

            {/* Discount badge */}
            <span className="absolute top-3 start-3 px-3 py-1.5 rounded-xl bg-destructive text-destructive-foreground text-sm font-bold shadow-lg">
              -{discount}%
            </span>

            {/* Timer */}
            {flashProduct.discountEndsAt && (
              <div className="absolute top-3 end-3 px-3 py-1.5 rounded-xl bg-foreground/80 backdrop-blur-sm">
                <CountdownTimer endsAt={flashProduct.discountEndsAt} className="text-background text-xs" />
              </div>
            )}

            {/* Bottom info on image */}
            <div className="absolute bottom-3 inset-x-3">
              <h3 className="text-white font-bold text-base mb-1">{flashProduct.name}</h3>
              <p className="text-white/70 text-xs line-clamp-1">{flashProduct.description}</p>
            </div>
          </div>

          {/* Price + CTA */}
          <div className="flex items-center justify-between p-4">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-foreground">{formatPrice(flashProduct.price)}</span>
              {flashProduct.originalPrice && (
                <span className="text-sm text-muted-foreground line-through">{formatPrice(flashProduct.originalPrice)}</span>
              )}
            </div>
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl gradient-primary text-primary-foreground text-sm font-bold active:scale-95 transition-all shadow-md shadow-primary/20"
            >
              <ShoppingCart className="w-4 h-4" /> {t('products.addToCart')}
            </button>
          </div>
        </div>
      </Link>
    </section>
  );
}
