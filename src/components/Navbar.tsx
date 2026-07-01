import { Link } from 'react-router-dom';
import { ShoppingCart, Search, Moon, Sun, Download } from 'lucide-react';
import { useCartStore } from '@/store';
import { useState } from 'react';
import logoImg from '@/assets/logo.png';
import { useSiteSettings } from '@/store/siteSettings';
import { NotificationPanel } from '@/components/NotificationPanel';
import { usePWA } from '@/hooks/usePWA';

export function Navbar() {
  const itemCount = useCartStore(s => s.itemCount());
  const { settings: siteSettings } = useSiteSettings();
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));
  const { canInstall, install } = usePWA();

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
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
        {/* Left: Logo + Name */}
        <Link to="/" className="flex items-center min-w-0 group">
          <div className="relative flex items-center">
            <img
              src={siteSettings.logoUrl || logoImg}
              alt={siteSettings.siteName}
              className="w-12 h-12 object-contain flex-shrink-0 drop-shadow-md group-active:scale-95 transition-transform"
            />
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

        {/* Right: Action icons */}
        <div className="flex items-center gap-0.5 bg-secondary/50 rounded-full p-1 border border-border/30">
          {/* Install PWA — only shows when installable, hides forever after install */}
          {canInstall && (
            <button
              onClick={install}
              className="w-9 h-9 rounded-full flex items-center justify-center bg-primary/15 hover:bg-primary/25 active:scale-90 transition-all"
              aria-label="Install App"
              title="Install App"
            >
              <Download className="w-[16px] h-[16px] text-primary" strokeWidth={2} />
            </button>
          )}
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
