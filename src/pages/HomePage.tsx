import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Truck, ShieldCheck, Clock, ChevronRight, Apple } from 'lucide-react';
import { products, categories } from '@/data/mock';
import { ProductCard } from '@/components/ProductCard';
import FloatingLines from '@/components/FloatingLines';
import logoImg from '@/assets/logo.png';

const features = [
  { icon: Apple, title: 'Farm Fresh', desc: 'Sourced from local farms' },
  { icon: Truck, title: 'Same-Day Delivery', desc: 'Order before 2pm' },
  { icon: ShieldCheck, title: 'Quality Guaranteed', desc: '100% satisfaction' },
  { icon: Clock, title: 'Open 7 Days', desc: 'Always available for you' },
];

// Map category icons to emojis with background colors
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

export default function HomePage() {
  const featured = products.filter(p => p.featured);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* FloatingLines background */}
        <div className="absolute inset-0 z-0" style={{ height: '100%' }}>
          <FloatingLines
            enabledWaves={["top", "middle", "bottom"]}
            lineCount={5}
            lineDistance={5}
            bendRadius={5}
            bendStrength={-0.5}
            interactive={true}
            parallax={true}
            linesGradient={["#2d8a4e", "#f5a623", "#1a6b35"]}
          />
        </div>
        <div className="container mx-auto px-4 py-16 md:py-28 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <motion.div 
                className="flex justify-center mb-8"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, type: 'spring' }}
              >
                <img src={logoImg} alt="Sami Market" className="w-32 h-32 md:w-40 md:h-40 object-contain drop-shadow-lg" />
              </motion.div>
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-primary-foreground leading-tight mb-6 drop-shadow-md">
                Your Local{' '}
                <span className="text-accent drop-shadow-sm">Fresh Market</span>
              </h1>
              <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 max-w-xl mx-auto drop-shadow-sm">
                Farm-fresh produce, quality meats, artisan bakery, and pantry essentials — all at Sami Market.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/products" className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-card text-foreground font-semibold text-lg hover:bg-card/90 transition-opacity shadow-lg">
                  Shop Now <ArrowRight className="w-5 h-5" />
                </Link>
                <Link to="/custom-order" className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl border-2 border-primary-foreground/30 text-primary-foreground font-semibold text-lg hover:bg-primary-foreground/10 transition-colors">
                  Special Order
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-y border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary/10"><f.icon className="w-5 h-5 text-primary" /></div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{f.title}</p>
                  <p className="text-xs text-muted-foreground">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories - Redesigned */}
      <section className="container mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">Shop by Category</h2>
            <p className="text-muted-foreground mt-1">Find exactly what you need</p>
          </div>
          <Link to="/products" className="text-primary text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
            >
              <Link
                to={`/products?category=${cat.name}`}
                className="group relative flex flex-col items-center gap-3 p-6 rounded-3xl bg-card border border-border overflow-hidden hover-lift"
              >
                {/* Gradient background */}
                <div className={`absolute inset-0 bg-gradient-to-br ${categoryColors[cat.name] || 'from-primary/10 to-primary/5'} opacity-60 group-hover:opacity-100 transition-opacity`} />
                
                <div className="relative z-10 w-16 h-16 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 flex items-center justify-center text-3xl shadow-sm group-hover:scale-110 transition-transform duration-300">
                  {cat.icon}
                </div>
                <div className="relative z-10 text-center">
                  <span className="text-sm font-bold text-foreground block">{cat.name}</span>
                  <span className="text-xs text-muted-foreground">{cat.count} items</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">Today's Fresh Picks</h2>
            <p className="text-muted-foreground mt-1">Handpicked for you</p>
          </div>
          <Link to="/products" className="text-primary text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {featured.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="container mx-auto px-4 py-16">
        <div className="relative overflow-hidden rounded-3xl gradient-primary p-8 md:p-16 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">Can't Find What You Need?</h2>
          <p className="text-primary-foreground/80 text-lg mb-8 max-w-xl mx-auto">
            Place a special order for bulk quantities, specialty items, or hard-to-find produce at Sami Market.
          </p>
          <Link to="/custom-order" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-card text-foreground font-semibold text-lg hover:bg-card/90 transition-colors">
            Place Special Order <ArrowRight className="w-5 h-5" />
          </Link>
          <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-primary-foreground/10 blur-2xl" />
          <div className="absolute -bottom-20 -left-20 w-60 h-60 rounded-full bg-primary-foreground/10 blur-2xl" />
        </div>
      </section>

      {/* Newsletter */}
      <section className="border-t border-border bg-card">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-xl mx-auto text-center">
            <h2 className="text-2xl font-bold text-foreground mb-2">Weekly Deals & Recipes</h2>
            <p className="text-muted-foreground mb-6">Get notified about fresh deals, seasonal produce, and recipe ideas from Sami Market.</p>
            <div className="flex gap-3">
              <input type="email" placeholder="Enter your email" className="flex-1 px-5 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              <button className="px-6 py-3 rounded-2xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">Subscribe</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
