import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Truck, ShieldCheck, Clock, ChevronRight, Apple, Plus, Heart, Percent, Gift } from 'lucide-react';
import { useProducts } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { useBundles } from '@/hooks/useBundles';
import { ProductCard } from '@/components/ProductCard';
import { FlashDeal } from '@/components/FlashDeal';
import { BundleCard } from '@/components/BundleCard';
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
  const { data: products = [] } = useProducts();
  const { data: categories = [] } = useCategories();
  const { data: bundles = [] } = useBundles();

  const featured = products.filter(p => p.featured);
  const discounted = products.filter(p => p.originalPrice && p.originalPrice > p.price && !p.isFlashDeal);
  const buyXGetYProducts = products.filter(p => p.buyXGetY);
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
        <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-primary/5 blur-[100px] -z-10" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full bg-accent/5 blur-[80px] -z-10" />

        <div className="px-5 pt-8 pb-10">
          <div className="text-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, type: 'spring' }}
              className="flex flex-col items-center mb-5"
            >
              <div className="relative mb-4">
                <img src={site.logoUrl || logoImg} alt={site.siteName} className="w-28 h-28 object-contain drop-shadow-lg" />
                <Link to="/products">
                  <motion.div
                    className="absolute -top-1 -right-1 w-7 h-7 rounded-full gradient-primary flex items-center justify-center shadow-md cursor-pointer"
                    animate={{ scale: [1, 1.15, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Plus className="w-3.5 h-3.5 text-primary-foreground" />
                  </motion.div>
                </Link>
              </div>
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight">
                <span className="text-gradient">{site.siteName.split(' ')[0]}</span>
                <span className="text-foreground"> {site.siteName.split(' ').slice(1).join(' ')}</span>
              </h1>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15 }}>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
                <Heart className="w-3 h-3 fill-primary" />
                {t('home.trustedBy')}
              </div>
              <p className="text-sm text-muted-foreground mb-6 max-w-xs mx-auto leading-relaxed">
                {t('home.tagline')}
              </p>
              <div className="flex flex-col gap-3">
                <Link
                  to="/products"
                  className="group flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl gradient-primary text-primary-foreground font-semibold shadow-lg shadow-primary/20 active:scale-[0.97] transition-all"
                >
                  {t('home.shopNow')}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
                <Link
                  to="/custom-order"
                  className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-card border border-border text-foreground font-semibold active:scale-[0.97] transition-all"
                >
                  {t('home.specialOrder')}
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Features Strip ── */}
      <section className="border-y border-border/50 bg-card/50">
        <div className="px-5 py-5">
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-2 gap-4"
          >
            {features.map(f => (
              <motion.div key={f.title} variants={item} className="flex items-start gap-2.5">
                <div className={`p-2 rounded-xl flex-shrink-0 ${f.color.split(' ')[0]}`}>
                  <f.icon className={`w-4 h-4 ${f.color.split(' ')[1]}`} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-foreground leading-tight">{f.title}</p>
                  <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="py-8">
        <div className="px-5 flex items-end justify-between mb-5">
          <div>
            <p className="text-primary text-[11px] font-bold uppercase tracking-wider mb-0.5">
              {t('home.browse')}
            </p>
            <h2 className="text-xl font-bold text-foreground">{t('home.shopByCategory')}</h2>
          </div>
          <Link to="/products" className="text-primary text-xs font-semibold flex items-center gap-0.5 hover:gap-1 transition-all">
            {t('home.viewAll')} <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Horizontal scroll */}
        <div className="overflow-x-auto scrollbar-hide">
          <div className="flex gap-4 px-5 pb-2">
            {categories.map(cat => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.name}`}
                className="group flex flex-col items-center gap-2.5 min-w-[76px] active:scale-[0.92] transition-all duration-200"
              >
                <div className={`w-[62px] h-[62px] rounded-[18px] bg-gradient-to-br ${categoryColors[cat.name] || 'from-primary/8 to-primary/3'} flex items-center justify-center text-[28px] shadow-[0_2px_12px_rgba(0,0,0,0.04)] group-hover:shadow-[0_4px_20px_rgba(0,0,0,0.08)] group-hover:-translate-y-1 transition-all duration-300 ring-1 ring-black/[0.03] dark:ring-white/[0.06]`}>
                  {cat.icon}
                </div>
                <span className="text-[11px] font-semibold text-muted-foreground text-center leading-tight whitespace-nowrap group-hover:text-foreground transition-colors">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Flash Deal of the Day ── */}
      <FlashDeal />

      {/* ── Bundles ── */}
      <section className="py-6">
        <div className="px-5 flex items-center gap-2 mb-4">
          <span className="text-lg">📦</span>
          <h2 className="text-lg font-bold text-foreground">{t('home.bundles')}</h2>
        </div>
        <div className="overflow-x-auto scrollbar-hide">
          <div className="flex gap-3 px-5 pb-2">
            {bundles.map(b => (
              <BundleCard key={b.id} bundle={b} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Hot Deals (normal discounted products) ── */}
      {discounted.length > 0 && (
        <section className="py-6 bg-destructive/[0.03]">
          <div className="px-5 flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-destructive/10 flex items-center justify-center">
              <Percent className="w-4 h-4 text-destructive" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">{t('home.hotDeals')}</h2>
              <p className="text-[10px] text-muted-foreground">{t('home.hotDealsDesc')}</p>
            </div>
          </div>
          <div className="overflow-x-auto scrollbar-hide">
            <div className="flex gap-3 px-5 pb-2">
              {discounted.map((p, i) => (
                <div key={p.id} className="min-w-[160px] max-w-[160px]">
                  <ProductCard product={p} index={i} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Buy X Get Y Free ── */}
      {buyXGetYProducts.length > 0 && (
        <section className="py-6">
          <div className="px-5 flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-success/10 flex items-center justify-center">
              <Gift className="w-4 h-4 text-success" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">{t('home.buyMoreGetFree')}</h2>
              <p className="text-[10px] text-muted-foreground">{t('home.buyMoreGetFreeDesc')}</p>
            </div>
          </div>
          <div className="overflow-x-auto scrollbar-hide">
            <div className="flex gap-3 px-5 pb-2">
              {buyXGetYProducts.map((p, i) => (
                <div key={p.id} className="min-w-[160px] max-w-[160px]">
                  <ProductCard product={p} index={i} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Featured Products ── */}
      <section className="bg-secondary/20">
        <div className="px-5 py-8">
          <div className="flex items-end justify-between mb-5">
            <div>
              <p className="text-primary text-[11px] font-bold uppercase tracking-wider mb-0.5">{t('home.freshPicks')}</p>
              <h2 className="text-xl font-bold text-foreground">{t('home.todaysBest')}</h2>
            </div>
            <Link to="/products" className="text-primary text-xs font-semibold flex items-center gap-0.5 hover:gap-1 transition-all">
              {t('home.viewAll')} <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {featured.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="px-5 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl gradient-primary p-7"
        >
          <div className="relative z-10 text-center">
            <h2 className="text-xl font-bold text-primary-foreground mb-2">
              {t('home.cantFind')}
            </h2>
            <p className="text-primary-foreground/80 text-sm mb-5 leading-relaxed">
              {t('home.cantFindDesc')}
            </p>
            <Link
              to="/custom-order"
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-card text-foreground font-semibold text-sm shadow-lg active:scale-[0.97] transition-all"
            >
              {t('home.placeSpecialOrder')}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-primary-foreground/10 blur-2xl" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-primary-foreground/10 blur-2xl" />
        </motion.div>
      </section>

      {/* ── Newsletter ── */}
      <section className="border-t border-border/50 bg-card/50">
        <div className="px-5 py-8">
          <div className="text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/10 text-accent text-[10px] font-bold uppercase tracking-wider mb-3">
              {t('home.stayUpdated')}
            </div>
            <h2 className="text-lg font-bold text-foreground mb-1.5">{t('home.weeklyDeals')}</h2>
            <p className="text-xs text-muted-foreground mb-5 leading-relaxed">
              {t('home.weeklyDealsDesc')} {site.siteName}.
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder={t('home.enterEmail')}
                className="flex-1 min-w-0 px-4 py-3 rounded-2xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button className="px-5 py-3 rounded-2xl gradient-primary text-primary-foreground text-sm font-bold active:scale-[0.95] transition-all shadow-sm">
                {t('home.subscribe')}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
