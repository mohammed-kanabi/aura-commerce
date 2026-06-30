import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useProducts } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { ProductCard } from '@/components/ProductCard';
import { useTranslation } from 'react-i18next';

export default function ProductsPage() {
  const { t } = useTranslation();
  const { data: products = [] } = useProducts();
  const { data: categories = [] } = useCategories();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(true);
  const selectedCategory = searchParams.get('category');

  const filtered = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = !selectedCategory || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [search, selectedCategory]);

  return (
    <div className="px-5 py-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-foreground mb-1">{t('products.title')}</h1>
        <p className="text-sm text-muted-foreground mb-5">{filtered.length} {t('products.available')}</p>
      </motion.div>

      {/* Search + Filter */}
      <div className="flex gap-2.5 mb-5">
        <div className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('products.searchPlaceholder')}
            className="w-full pl-10 pr-4 py-3 rounded-2xl bg-card border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`w-12 h-12 rounded-2xl border flex items-center justify-center transition-all active:scale-90 ${
            showFilters ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-card border-border/60 text-foreground'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Category chips */}
      {showFilters && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="mb-5 overflow-hidden">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSearchParams({})}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all active:scale-95 ${
                !selectedCategory ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-card border border-border/60 text-foreground'
              }`}
            >{t('common.all')}</button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSearchParams({ category: cat.name })}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all active:scale-95 flex items-center gap-1 ${
                  selectedCategory === cat.name ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-card border border-border/60 text-foreground'
                }`}
              >
                <span>{cat.icon}</span> {cat.name}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Active filter indicator */}
      {selectedCategory && (
        <div className="mb-4 flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{t('common.filters')}</span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-primary/10 text-primary text-xs font-semibold">
            {selectedCategory}
            <button onClick={() => setSearchParams({})} className="hover:bg-primary/20 rounded-full p-0.5 transition-colors">
              <X className="w-3 h-3" />
            </button>
          </span>
        </div>
      )}

      {/* Product grid */}
      <div className="grid grid-cols-2 gap-3">
        {filtered.map((p, i) => (
          <ProductCard key={p.id} product={p} index={i} />
        ))}
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="text-center py-16">
          <p className="text-lg font-semibold text-foreground mb-1.5">{t('products.noProducts')}</p>
          <p className="text-sm text-muted-foreground">{t('products.adjustFilters')}</p>
        </div>
      )}
    </div>
  );
}
