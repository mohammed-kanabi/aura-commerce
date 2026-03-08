import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Truck, ShieldCheck, Clock, ChevronRight, Apple, Plus, Heart, X } from 'lucide-react';
import { products, categories } from '@/data/mock';
import { ProductCard } from '@/components/ProductCard';
import { formatPrice } from '@/store/currency';
import { useCurrencyStore } from '@/store/currency';
import { useCartStore } from '@/store';
import { toast } from 'sonner';
import { useState } from 'react';
import logoImg from '@/assets/logo.png';

const features = [
  { icon: Apple, title: 'Farm Fresh', desc: 'Sourced from local farms', color: 'bg-primary/10 text-primary' },
  { icon: Truck, title: 'Same-Day Delivery', desc: 'Order before 2pm', color: 'bg-accent/10 text-accent' },
  { icon: ShieldCheck, title: 'Quality Guaranteed', desc: '100% satisfaction', color: 'bg-success/10 text-success' },
  { icon: Clock, title: 'Open 7 Days', desc: 'Always available', color: 'bg-warning/10 text-warning' },
];

const categoryColors: Record<string, string> = {
  'Fresh Fruits': 'from-red-400/20 to-orange-400/20',
  'Vegetables': 'from-green-400/20 to-emerald-400/20',
  'Dairy & Eggs': 'from-yellow-400/20 to-amber-400/20',
  'Meat & Poultry': 'from-rose-400/20 to-red-400/20',
  'Bakery': 'from-amber-400/20 to-yellow-400/20',
  'Pantry Staples': 'from-orange-400/20 to-amber-400/20',
  'Beverages': 'from-blue-400/20 to-cyan-400/20',
  'Frozen Foods': 'from-cyan-400/20 to-blue-400/20',
};

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function HomePage() {
  const featured = products.filter(p => p.featured);

  const [showFeatured, setShowFeatured] = useState(false);
  const currency = useCurrencyStore(s => s.currency);
  const addItem = useCartStore(s => s.addItem);

  return (
    <div className="space-y-0">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-primary/5 blur-[120px] -z-10" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-accent/5 blur-[100px] -z-10" />

        <div className="container mx-auto px-4 pt-20 pb-12 md:pt-32 md:pb-20">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, type: 'spring' }}
              className="flex justify-center mb-6"
            >
              <div className="relative">
                <img src={logoImg} alt="Sami Market" className="w-28 h-28 md:w-36 md:h-36 object-contain drop-shadow-xl" />
                <motion.button
                  onClick={() => setShowFeatured(!showFeatured)}
                  className="absolute -top-2 -right-2 w-8 h-8 rounded-full gradient-primary flex items-center justify-center shadow-lg cursor-pointer z-20"
                  animate={{ scale: showFeatured ? 1 : [1, 1.15, 1] }}
                  transition={{ repeat: showFeatured ? 0 : Infinity, duration: 2 }}
                  whileTap={{ scale: 0.9 }}
                >
                  {showFeatured ? <X className="w-4 h-4 text-primary-foreground" /> : <Plus className="w-4 h-4 text-primary-foreground" />}
                </motion.button>

                {/* Featured Products Popup */}
                <AnimatePresence>
                  {showFeatured && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: -10 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                      className="absolute top-full right-0 mt-3 w-72 md:w-80 bg-card border border-border rounded-2xl shadow-2xl z-30 overflow-hidden"
                    >
                      <div className="p-4 border-b border-border flex items-center justify-between">
                        <h3 className="font-bold text-foreground text-sm">🔥 Featured Products</h3>
                        <Link to="/products" className="text-primary text-xs font-medium hover:underline">View All</Link>
                      </div>
                      <div className="max-h-72 overflow-y-auto p-2 space-y-1">
                        {featured.slice(0, 5).map(p => (
                          <div key={p.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-secondary/60 transition-colors group">
                            <Link to={`/products/${p.id}`} className="shrink-0">
                              <img src={p.image} alt={p.name} className="w-12 h-12 rounded-xl object-cover" />
                            </Link>
                            <div className="flex-1 min-w-0">
                              <Link to={`/products/${p.id}`} className="text-sm font-semibold text-foreground line-clamp-1 hover:text-primary transition-colors">{p.name}</Link>
                              <p className="text-xs text-muted-foreground">{p.category}</p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-sm font-bold text-foreground">{formatPrice(p.price, currency)}</p>
                              <button
                                onClick={() => { addItem(p); toast.success(`${p.name} added`); }}
                                className="text-[10px] font-semibold text-primary hover:underline"
                              >
                                + Add
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }}>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <Heart className="w-3.5 h-3.5 fill-primary" />
                Trusted by 2,000+ families
              </div>
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-foreground leading-[1.1] mb-5">
                Your Local
                <br />
                <span className="text-gradient">Fresh Market</span>
              </h1>
              <p className="text-base md:text-lg text-muted-foreground mb-8 max-w-lg mx-auto leading-relaxed">
                Farm-fresh produce, quality meats, artisan bakery, and pantry essentials — delivered to your door.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  to="/products"
                  className="group inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl gradient-primary text-primary-foreground font-semibold text-lg shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-300"
                >
                  Shop Now
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/custom-order"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-card border-2 border-border text-foreground font-semibold text-lg hover:bg-secondary hover:-translate-y-0.5 transition-all duration-300"
                >
                  Special Order
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Features Strip ── */}
      <section className="border-y border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-5">
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6"
          >
            {features.map(f => (
              <motion.div key={f.title} variants={item} className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${f.color.split(' ')[0]}`}>
                  <f.icon className={`w-5 h-5 ${f.color.split(' ')[1]}`} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{f.title}</p>
                  <p className="text-xs text-muted-foreground">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="container mx-auto px-4 py-14 md:py-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-primary text-sm font-semibold uppercase tracking-wider mb-1">
              Browse
            </motion.p>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">Shop by Category</h2>
          </div>
          <Link to="/products" className="text-primary text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4"
        >
          {categories.map(cat => (
            <motion.div key={cat.id} variants={item}>
              <Link
                to={`/products?category=${cat.name}`}
                className="group relative flex flex-col items-center gap-3 p-5 md:p-6 rounded-2xl bg-card border border-border overflow-hidden hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${categoryColors[cat.name] || 'from-primary/10 to-primary/5'} opacity-50 group-hover:opacity-80 transition-opacity duration-300`} />
                <div className="relative z-10 w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 flex items-center justify-center text-2xl md:text-3xl group-hover:scale-110 transition-transform duration-300">
                  {cat.icon}
                </div>
                <div className="relative z-10 text-center">
                  <span className="text-sm font-bold text-foreground block">{cat.name}</span>
                  <span className="text-xs text-muted-foreground">{cat.count} items</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── Featured Products ── */}
      <section className="bg-secondary/30">
        <div className="container mx-auto px-4 py-14 md:py-20">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-primary text-sm font-semibold uppercase tracking-wider mb-1">Fresh Picks</p>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground">Today's Best</h2>
            </div>
            <Link to="/products" className="text-primary text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5">
            {featured.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="container mx-auto px-4 py-14 md:py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl gradient-primary p-8 md:p-16"
        >
          <div className="relative z-10 max-w-xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              Can't Find What You Need?
            </h2>
            <p className="text-primary-foreground/80 text-lg mb-8 leading-relaxed">
              Place a special order for bulk quantities, specialty items, or hard-to-find produce.
            </p>
            <Link
              to="/custom-order"
              className="group inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-card text-foreground font-semibold text-lg hover:bg-card/90 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
            >
              Place Special Order
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          {/* Decorative circles */}
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary-foreground/10 blur-2xl" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-primary-foreground/10 blur-2xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-primary-foreground/5 blur-3xl" />
        </motion.div>
      </section>

      {/* ── Newsletter ── */}
      <section className="border-t border-border bg-card">
        <div className="container mx-auto px-4 py-14 md:py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-lg mx-auto text-center"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-semibold mb-4">
              📬 Stay Updated
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Weekly Deals & Recipes</h2>
            <p className="text-muted-foreground mb-6 text-sm leading-relaxed">
              Fresh deals, seasonal produce tips, and recipe ideas from Sami Market.
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-5 py-3.5 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
              />
              <button className="px-6 py-3.5 rounded-2xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 hover:-translate-y-0.5 transition-all duration-300 shadow-sm hover:shadow-md">
                Subscribe
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
