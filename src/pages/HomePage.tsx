import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Truck, ShieldCheck, Clock, ChevronRight, Apple, Plus, Heart } from 'lucide-react';
import { products, categories } from '@/data/mock';
import { ProductCard } from '@/components/ProductCard';
import { useTranslation } from 'react-i18next';
import logoImg from '@/assets/logo.png';
import { useSiteSettings } from '@/store/siteSettings';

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
  const { settings: site } = useSiteSettings();
  const { t } = useTranslation();

  const features = [
    { icon: Apple, title: t('home.farmFresh'), desc: t('home.farmFreshDesc'), color: 'bg-primary/10 text-primary' },
    { icon: Truck, title: t('home.sameDayDelivery'), desc: t('home.sameDayDeliveryDesc'), color: 'bg-accent/10 text-accent' },
    { icon: ShieldCheck, title: t('home.qualityGuaranteed'), desc: t('home.qualityGuaranteedDesc'), color: 'bg-success/10 text-success' },
    { icon: Clock, title: t('home.open7Days'), desc: t('home.open7DaysDesc'), color: 'bg-warning/10 text-warning' },
  ];

  return (
    <div className="space-y-0">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-primary/5 blur-[120px] -z-10" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-accent/5 blur-[100px] -z-10" />

        <div className="container mx-auto px-4 pt-20 pb-12 md:pt-32 md:pb-20">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, type: 'spring' }}
              className="flex flex-col items-center mb-6"
            >
              <div className="relative mb-4">
                <img src={site.logoUrl || logoImg} alt={site.siteName} className="w-24 h-24 md:w-32 md:h-32 object-contain drop-shadow-xl" />
                <Link to="/products">
                  <motion.div
                    className="absolute -top-2 -right-2 w-8 h-8 rounded-full gradient-primary flex items-center justify-center shadow-lg cursor-pointer z-20"
                    animate={{ scale: [1, 1.15, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Plus className="w-4 h-4 text-primary-foreground" />
                  </motion.div>
                </Link>
              </div>
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold leading-none tracking-tight">
                <span className="text-gradient">{site.siteName.split(' ')[0]}</span>
                <span className="text-foreground"> {site.siteName.split(' ').slice(1).join(' ')}</span>
              </h1>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }}>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-5">
                <Heart className="w-3.5 h-3.5 fill-primary" />
                {t('home.trustedBy')}
              </div>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-lg mx-auto leading-relaxed">
                {t('home.tagline')}
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  to="/products"
                  className="group inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl gradient-primary text-primary-foreground font-semibold text-lg shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-300"
                >
                  {t('home.shopNow')}
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/custom-order"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-card border-2 border-border text-foreground font-semibold text-lg hover:bg-secondary hover:-translate-y-0.5 transition-all duration-300"
                >
                  {t('home.specialOrder')}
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
              {t('home.browse')}
            </motion.p>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">{t('home.shopByCategory')}</h2>
          </div>
          <Link to="/products" className="text-primary text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
            {t('home.viewAll')} <ChevronRight className="w-4 h-4" />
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
                  <span className="text-xs text-muted-foreground">{cat.count} {t('products.items')}</span>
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
              <p className="text-primary text-sm font-semibold uppercase tracking-wider mb-1">{t('home.freshPicks')}</p>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground">{t('home.todaysBest')}</h2>
            </div>
            <Link to="/products" className="text-primary text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
              {t('home.viewAll')} <ChevronRight className="w-4 h-4" />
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
              {t('home.cantFind')}
            </h2>
            <p className="text-primary-foreground/80 text-lg mb-8 leading-relaxed">
              {t('home.cantFindDesc')}
            </p>
            <Link
              to="/custom-order"
              className="group inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-card text-foreground font-semibold text-lg hover:bg-card/90 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
            >
              {t('home.placeSpecialOrder')}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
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
              {t('home.stayUpdated')}
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">{t('home.weeklyDeals')}</h2>
            <p className="text-muted-foreground mb-6 text-sm leading-relaxed">
              {t('home.weeklyDealsDesc')} {site.siteName}.
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder={t('home.enterEmail')}
                className="flex-1 px-5 py-3.5 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
              />
              <button className="px-6 py-3.5 rounded-2xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 hover:-translate-y-0.5 transition-all duration-300 shadow-sm hover:shadow-md">
                {t('home.subscribe')}
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
