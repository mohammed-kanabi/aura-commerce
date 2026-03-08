import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Search, Menu, X, User, LogIn, Globe } from 'lucide-react';
import { useCartStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useCurrencyStore } from '@/store/currency';
import { ProfileSidebar } from '@/components/ProfileSidebar';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import logoImg from '@/assets/logo.png';
import { useSiteSettings } from '@/store/siteSettings';

const languages = [
  { code: 'en', name: 'English', flag: '🇬🇧', dir: 'ltr' },
  { code: 'ku', name: 'کوردی', flag: '🇹🇯', dir: 'rtl' },
  { code: 'ckb', name: 'سۆرانی', flag: '🇮🇶', dir: 'rtl' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦', dir: 'rtl' },
];

export function Navbar() {
  const itemCount = useCartStore(s => s.itemCount());
  const { user, signOut } = useAuth();
  const { currency, setCurrency } = useCurrencyStore();
  const { settings: siteSettings } = useSiteSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const { t, i18n } = useTranslation();

  const currentLang = languages.find(l => l.code === i18n.language) || languages[0];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close lang dropdown on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const changeLanguage = (code: string) => {
    i18n.changeLanguage(code);
    setLangOpen(false);
  };

  const links = [
    { to: '/', label: t('nav.home') },
    { to: '/products', label: t('nav.shop') },
    { to: '/custom-order', label: t('nav.specialOrder') },
    { to: '/feedback', label: t('nav.feedback') },
    { to: '/support', label: t('nav.support') },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-card/95 backdrop-blur-xl shadow-sm border-b border-border' : 'bg-transparent'
    }`}>
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <img src={siteSettings.logoUrl || logoImg} alt={siteSettings.siteName} className="w-9 h-9 rounded-xl object-contain group-hover:scale-105 transition-transform" />
          <span className="font-bold text-lg text-foreground tracking-tight">{siteSettings.siteName}</span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-0.5 bg-secondary/60 backdrop-blur-sm rounded-full p-1">
          {links.map(l => (
            <Link
              key={l.to}
              to={l.to}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                location.pathname === l.to
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5">
          {/* Language Switcher */}
          <div ref={langRef} className="relative">
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-secondary/60 hover:bg-secondary transition-colors text-sm"
            >
              <span className="text-base leading-none">{currentLang.flag}</span>
              <span className="hidden sm:inline text-xs font-semibold text-foreground">{currentLang.name}</span>
            </button>

            <AnimatePresence>
              {langOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full mt-2 end-0 w-48 bg-card rounded-xl border border-border shadow-xl overflow-hidden z-50"
                >
                  {languages.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => changeLanguage(lang.code)}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
                        i18n.language === lang.code
                          ? 'bg-primary/10 text-primary'
                          : 'text-foreground hover:bg-secondary/80'
                      }`}
                    >
                      <span className="text-xl leading-none">{lang.flag}</span>
                      <span>{lang.name}</span>
                      {i18n.language === lang.code && (
                        <span className="ms-auto w-2 h-2 rounded-full bg-primary" />
                      )}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Currency Switcher */}
          <div className="flex items-center bg-secondary/60 rounded-full p-0.5 text-xs font-semibold">
            <button
              onClick={() => setCurrency('USD')}
              className={`px-2.5 py-1.5 rounded-full transition-all ${currency === 'USD' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              $
            </button>
            <button
              onClick={() => setCurrency('IQD')}
              className={`px-2.5 py-1.5 rounded-full transition-all ${currency === 'IQD' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              د.ع
            </button>
          </div>

          <Link to="/products" className="p-2.5 rounded-full hover:bg-secondary/80 transition-colors">
            <Search className="w-[18px] h-[18px] text-muted-foreground" />
          </Link>

          <Link to="/cart" className="relative p-2.5 rounded-full hover:bg-secondary/80 transition-colors">
            <ShoppingCart className="w-[18px] h-[18px] text-muted-foreground" />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full gradient-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold shadow-sm">
                {itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <ProfileSidebar>
              <button className="p-2.5 rounded-full hover:bg-secondary/80 transition-colors">
                <User className="w-[18px] h-[18px] text-muted-foreground" />
              </button>
            </ProfileSidebar>
          ) : (
            <Link
              to="/login"
              className="hidden md:inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold gradient-primary text-primary-foreground hover:opacity-90 transition-opacity shadow-sm"
            >
              <LogIn className="w-4 h-4" />
              {t('nav.getStarted')}
            </Link>
          )}

          <button className="md:hidden p-2.5 rounded-full hover:bg-secondary/80 transition-colors" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-5 h-5 text-foreground" /> : <Menu className="w-5 h-5 text-foreground" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden bg-card/95 backdrop-blur-xl border-t border-border"
          >
            <div className="p-4 flex flex-col gap-1">
              {links.map(l => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setMobileOpen(false)}
                  className={`px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
                    location.pathname === l.to
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }`}
                >
                  {l.label}
                </Link>
              ))}

              {/* Mobile Language Selector */}
              <div className="mt-2 px-4 py-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Language</p>
                <div className="grid grid-cols-2 gap-2">
                  {languages.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => { changeLanguage(lang.code); setMobileOpen(false); }}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        i18n.language === lang.code
                          ? 'bg-primary/10 text-primary border border-primary/20'
                          : 'bg-secondary/60 text-muted-foreground hover:bg-secondary'
                      }`}
                    >
                      <span className="text-lg">{lang.flag}</span>
                      <span>{lang.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {user ? (
                <ProfileSidebar>
                  <button onClick={() => setMobileOpen(false)} className="w-full px-4 py-3 rounded-2xl text-sm font-medium text-muted-foreground hover:bg-secondary text-start">
                    {t('nav.myProfile')}
                  </button>
                </ProfileSidebar>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl gradient-primary text-primary-foreground font-semibold text-sm shadow-sm"
                >
                  <LogIn className="w-4 h-4" />
                  {t('nav.getStarted')}
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
