import { Link, useLocation } from 'react-router-dom';
import { Home, Grid3X3, ShoppingCart, Pencil, MapPin } from 'lucide-react';
import { useCartStore } from '@/store';
import { useTranslation } from 'react-i18next';

export function BottomNav() {
  const location = useLocation();
  const itemCount = useCartStore(s => s.itemCount());
  const { t } = useTranslation();

  const tabs = [
    { to: '/', icon: Home, label: t('nav.home') },
    { to: '/products', icon: Grid3X3, label: t('nav.shop') },
    { to: '/cart', icon: ShoppingCart, label: t('nav.cart') },
    { to: '/custom-order', icon: Pencil, label: t('nav.specialOrder') },
    { to: '/track-order', icon: MapPin, label: t('nav.track') },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden glass border-t border-border">
      <div className="flex items-center justify-around h-16 px-2">
        {tabs.map(tab => {
          const active = location.pathname === tab.to;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition-colors relative ${
                active ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{tab.label}</span>
              {tab.to === '/cart' && itemCount > 0 && (
                <span className="absolute -top-1 right-0 w-4 h-4 rounded-full gradient-primary text-primary-foreground text-[9px] flex items-center justify-center font-bold">
                  {itemCount}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
