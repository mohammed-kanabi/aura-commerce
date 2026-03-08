import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Star, ShoppingCart, Shield, Truck, Minus, Plus } from 'lucide-react';
import { products } from '@/data/mock';
import { useCartStore } from '@/store';
import { getDiscountPercentage } from '@/lib/format';
import { useCurrencyStore, formatPrice } from '@/store/currency';
import { ProductCard } from '@/components/ProductCard';
import { useState } from 'react';
import { toast } from 'sonner';

export default function ProductDetailPage() {
  const { id } = useParams();
  const product = products.find(p => p.id === id);
  const addItem = useCartStore(s => s.addItem);
  const currency = useCurrencyStore(s => s.currency);
  const [qty, setQty] = useState(1);

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-xl font-semibold text-foreground">Product not found</p>
        <Link to="/products" className="text-primary mt-4 inline-block">← Back to Products</Link>
      </div>
    );
  }

  const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);

  const handleAdd = () => {
    for (let i = 0; i < qty; i++) addItem(product);
    toast.success(`${qty}x ${product.name} added to cart`);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Link to="/products" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Products
      </Link>

      <div className="grid md:grid-cols-2 gap-8 md:gap-12">
        {/* Image */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="aspect-square rounded-3xl overflow-hidden bg-secondary">
            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          </div>
        </motion.div>

        {/* Details */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col">
          <span className="text-sm text-primary font-semibold uppercase tracking-wider mb-2">{product.category}</span>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">{product.name}</h1>

          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center gap-1">
              <Star className="w-5 h-5 fill-warning text-warning" />
              <span className="font-semibold text-foreground">{product.rating}</span>
            </div>
            <span className="text-muted-foreground">({product.reviewCount} reviews)</span>
          </div>

          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-3xl font-bold text-foreground">{formatPrice(product.price, currency)}</span>
            {product.originalPrice && (
              <>
                <span className="text-lg text-muted-foreground line-through">{formatPrice(product.originalPrice, currency)}</span>
                <span className="px-2 py-0.5 rounded-full bg-destructive/10 text-destructive text-sm font-semibold">
                  -{getDiscountPercentage(product.price, product.originalPrice)}%
                </span>
              </>
            )}
          </div>

          <p className="text-muted-foreground mb-6 leading-relaxed">{product.description}</p>

          {/* Specs */}
          {product.specs && (
            <div className="grid grid-cols-2 gap-3 mb-6">
              {Object.entries(product.specs).map(([k, v]) => (
                <div key={k} className="p-3 rounded-xl bg-secondary">
                  <p className="text-xs text-muted-foreground mb-0.5">{k}</p>
                  <p className="text-sm font-semibold text-foreground">{v}</p>
                </div>
              ))}
            </div>
          )}

          {/* Qty + Add to Cart */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-3 p-1 rounded-2xl bg-secondary">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-2 rounded-xl hover:bg-background transition-colors">
                <Minus className="w-4 h-4 text-foreground" />
              </button>
              <span className="w-8 text-center font-semibold text-foreground">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="p-2 rounded-xl hover:bg-background transition-colors">
                <Plus className="w-4 h-4 text-foreground" />
              </button>
            </div>
            <button
              onClick={handleAdd}
              className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl gradient-primary text-primary-foreground font-semibold text-lg hover:opacity-90 transition-opacity"
            >
              <ShoppingCart className="w-5 h-5" /> Add to Cart
            </button>
          </div>

          {/* Trust badges */}
          <div className="flex gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Truck className="w-4 h-4" /> Free Shipping
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="w-4 h-4" /> 2-Year Warranty
            </div>
          </div>
        </motion.div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="text-2xl font-bold text-foreground mb-8">Related Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {related.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
