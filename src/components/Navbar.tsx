import { Link } from 'react-router-dom';
import { ShoppingCart, Search, Moon, Sun } from 'lucide-react';
import { useCartStore } from '@/store';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import logoImg from '@/assets/logo.png';
import { useSiteSettings } from '@/store/siteSettings';
import { FlagIcon } from '@/components/FlagIcon';
import { NotificationPanel } from '@/components/NotificationPanel';

const languages = [
  { code: 'en', name: 'English', dir: 'ltr' },
  { code: 'ku', name: 'کوردی', dir: 'rtl' },
  { code: 'ar', name: 'العربية', dir: 'rtl' },
];

export function Navbar() {
  const itemCount = useCartStore(s => s.itemCount());
  const { settings: siteSettings } = useSiteSettings();
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  const { i18n } = useTranslation();

  const currentLang = languages.find(l => l.code === i18n.language) || languages[0];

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

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    // Clear any leftover inline styles that could override dark mode
    document.documentElement.style.removeProperty('--background');
    document.documentElement.style.removeProperty('--foreground');
    document.documentElement.style.removeProperty('--card');
    document.documentElement.style.removeProperty('--card-foreground');
    document.documentElement.style.removeProperty('--popover');
    document.documentElement.style.removeProperty('--popover-foreground');
    document.documentElement.style.removeProperty('--border');
    document.documentElement.style.removeProperty('--input');
    document.documentElement.style.removeProperty('--muted');
    document.documentElement.style.removeProperty('--muted-foreground');
    document.documentElement.style.removeProperty('--secondary');
    document.documentElement.style.removeProperty('--secondary-foreground');
    localStorage.setItem('sami-dark-mode', next ? 'dark' : 'light');
  };

  return (
    <nav className="px-4 py-3">
      <div className="flex items-center justify-between">
        {/* Left: Logo mixed with name - overlapping style */}
        <Link to="/" className="flex items-center min-w-0 group">
          <div className="relative flex items-center">
            {/* Logo overlapping into text */}
            <img
              src={siteSettings.logoUrl || logoImg}
              alt={siteSettings.siteName}
              className="w-12 h-12 object-contain flex-shrink-0 drop-shadow-md group-active:scale-95 transition-transform"
            />
            {/* Name tucked next to logo */}
            <div className="flex flex-col -ml-1">
              <span className="font-black text-[16px] text-foreground leading-none tracking-tight">
                {siteSettings.siteName.split(' ')[0]}
              </span>
              <span className="font-bold text-[11px] text-primary leading-none mt-0.5 tracking-wide">
                {siteSettings.siteName.split(' ').slice(1).join(' ') || 'Market'}
              </span>
            </div>
          </div>
        </Link>

        {/* Right: Action icons in a pill */}
        <div className="flex items-center gap-0.5 bg-secondary/50 rounded-full p-1 border border-border/30">
          {/* Language */}
          <div ref={langRef} className="relative">
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-background/80 active:scale-90 transition-all"
              aria-label="Change language"
            >
              <FlagIcon code={currentLang.code} className="w-6 h-6 rounded-full ring-1 ring-border/50 shadow-sm" />
            </button>

            <AnimatePresence>
              {langOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.9 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute top-full mt-2 end-0 w-44 bg-card backdrop-blur-xl rounded-2xl border border-border/50 shadow-2xl shadow-black/10 overflow-hidden z-50"
                >
                  {languages.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => changeLanguage(lang.code)}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-[13px] font-medium transition-all ${
                        i18n.language === lang.code
                          ? 'bg-primary/10 text-primary'
                          : 'text-foreground hover:bg-secondary/60'
                      }`}
                    >
                      <FlagIcon code={lang.code} className="w-5 h-5 rounded-full ring-1 ring-border/30" />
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

          {/* Dark mode */}
          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-background/80 active:scale-90 transition-all"
            aria-label="Toggle theme"
          >
            {isDark ? (
              <Sun className="w-[17px] h-[17px] text-foreground/60" strokeWidth={2} />
            ) : (
              <Moon className="w-[17px] h-[17px] text-foreground/60" strokeWidth={2} />
            )}
          </button>

          {/* Search */}
          <Link
            to="/products"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-background/80 active:scale-90 transition-all"
            aria-label="Search"
          >
            <Search className="w-[17px] h-[17px] text-foreground/60" strokeWidth={2} />
          </Link>

          {/* Notifications */}
          <NotificationPanel />

          {/* Cart */}
          <Link
            to="/cart"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-primary/10 hover:bg-primary/15 active:scale-90 transition-all relative"
            aria-label="Cart"
          >
            <ShoppingCart className="w-[17px] h-[17px] text-primary" strokeWidth={2} />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-[4px] rounded-full bg-primary text-primary-foreground text-[9px] flex items-center justify-center font-bold ring-2 ring-secondary/50">
                {itemCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}
