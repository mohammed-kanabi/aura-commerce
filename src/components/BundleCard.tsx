import { Bundle } from '@/types';
import { useProducts } from '@/hooks/useProducts';
import { formatPrice } from '@/store/currency';
import { useCartStore } from '@/store';
import { ShoppingCart, Package } from 'lucide-react';
import { toast } from 'sonner';

interface BundleCardProps {
  bundle: Bundle;
}

export function BundleCard({ bundle }: BundleCardProps) {
  const addItem = useCartStore(s => s.addItem);
  const { data: products = [] } = useProducts();
  const bundleProducts = bundle.productIds
    .map(id => products.find(p => p.id === id))
    .filter(Boolean) as typeof products;

  const individualTotal = bundleProducts.reduce((sum, p) => sum + p.price, 0);
  const savings = individualTotal - bundle.bundlePrice;

  const handleAddBundle = () => {
    bundleProducts.forEach(p => addItem(p));
    toast.success(`${bundle.name} added to cart!`);
  };

  return (
    <div className="min-w-[280px] bg-card rounded-2xl border border-border/50 overflow-hidden flex-shrink-0">
      {/* Header image */}
      <div className="relative h-32 overflow-hidden">
        <img src={bundle.image} alt={bundle.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent" />
        <div className="absolute bottom-2.5 start-3 end-3">
          <div className="flex items-center gap-1.5 mb-0.5">
            <Package className="w-3.5 h-3.5 text-white" />
            <span className="text-[10px] font-bold text-white/80 uppercase tracking-wider">Bundle</span>
          </div>
          <h3 className="text-white font-bold text-sm">{bundle.name}</h3>
        </div>
        {/* Savings badge */}
        <span className="absolute top-2.5 end-2.5 px-2 py-1 rounded-lg bg-primary text-primary-foreground text-[10px] font-bold shadow-sm">
          Save {formatPrice(savings)}
        </span>
      </div>

      {/* Product thumbnails */}
      <div className="p-3">
        <div className="flex items-center gap-1.5 mb-3">
          {bundleProducts.map(p => (
            <img key={p.id} src={p.image} alt={p.name} className="w-9 h-9 rounded-lg object-cover ring-1 ring-border/30" />
          ))}
          <span className="text-[10px] text-muted-foreground font-medium ms-1">{bundleProducts.length} items</span>
        </div>

        <p className="text-[11px] text-muted-foreground line-clamp-1 mb-3">{bundle.description}</p>

        {/* Pricing */}
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-bold text-foreground">{formatPrice(bundle.bundlePrice)}</span>
            <span className="text-[11px] text-muted-foreground line-through">{formatPrice(individualTotal)}</span>
          </div>
          <button
            onClick={handleAddBundle}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary/10 text-primary text-xs font-bold hover:bg-primary hover:text-primary-foreground active:scale-90 transition-all"
          >
            <ShoppingCart className="w-3.5 h-3.5" /> Add All
          </button>
        </div>
      </div>
    </div>
  );
}
