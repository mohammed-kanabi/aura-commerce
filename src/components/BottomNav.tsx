import { Link, useLocation } from 'react-router-dom';
import { Home, Store, Search, Heart, User } from 'lucide-react';
import { useCartStore } from '@/store';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/hooks/useAuth';

export function BottomNav() {
  const location = useLocation();
  const itemCount = useCartStore(s => s.itemCount());
  const { user } = useAuth();
  const { t } = useTranslation();

  const tabs = [
    { to: '/', icon: Home, label: t('nav.home') },
    { to: '/products', icon: Store, label: t('nav.shop') },
    { to: '/products?search=true', icon: Search, label: t('nav.search') },
    { to: '/custom-order', icon: Heart, label: t('nav.specialOrder') },
    { to: user ? '/profile' : '/login', icon: User, label: user ? t('nav.account') : t('nav.signIn') },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path.split('?')[0]);
  };

  return (
    <div className="px-4 pb-2 pt-1">
      <nav className="bg-card rounded-[22px] shadow-[0_-2px_20px_rgba(0,0,0,0.06)] border border-border/30 px-2 py-2">
        <div className="flex items-center justify-around">
          {tabs.map(tab => {
            const active = isActive(tab.to);
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 px-3 rounded-2xl transition-all duration-200 relative ${
                  active ? 'text-primary' : 'text-muted-foreground active:scale-90'
                }`}
              >
                <tab.icon className={`w-[22px] h-[22px] ${active ? 'stroke-[2.5px]' : 'stroke-[1.5px]'}`} />
                <span className={`text-[10px] leading-none ${active ? 'font-bold' : 'font-medium'}`}>
                  {tab.label}
                </span>
                {/* Active indicator bar */}
                {active && (
                  <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-5 h-[3px] rounded-full bg-primary" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
