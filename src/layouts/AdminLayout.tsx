import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingBag, BarChart3, Settings, ChevronLeft, Users, Tag, MessageSquare, Star, LifeBuoy, Palette, Store, LogOut, Bell, Wallet, Percent } from 'lucide-react';
import logoImg from '@/assets/logo.png';
import { Outlet } from 'react-router-dom';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSiteSettings } from '@/store/siteSettings';
import { useTranslation } from 'react-i18next';
import { useAdminBadges } from '@/hooks/useAdminBadges';

const navSections = (t: any) => [
  {
    label: 'Main',
    items: [
      { to: '/admin', icon: LayoutDashboard, label: t('admin.dashboard'), end: true },
      { to: '/admin/products', icon: Package, label: t('admin.products') },
      { to: '/admin/discounts', icon: Percent, label: t('admin.discounts') },
      { to: '/admin/orders', icon: ShoppingBag, label: t('admin.orders') },
      { to: '/admin/customers', icon: Users, label: t('admin.customers') },
    ],
  },
  {
    label: 'Content',
    items: [
      { to: '/admin/categories', icon: Tag, label: t('admin.categories') },
      { to: '/admin/custom-requests', icon: MessageSquare, label: t('admin.tickets') },
      { to: '/admin/feedback', icon: Star, label: t('admin.feedback') },
      { to: '/admin/tickets', icon: LifeBuoy, label: t('admin.tickets') },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/admin/wallet', icon: Wallet, label: t('admin.wallet') },
      { to: '/admin/reminders', icon: Bell, label: t('admin.reminders') },
      { to: '/admin/analytics', icon: BarChart3, label: t('admin.analytics') },
      { to: '/admin/customize', icon: Palette, label: t('admin.customize') },
      { to: '/admin/settings', icon: Settings, label: t('admin.settings') },
    ],
  },
];

export function AdminLayout() {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { settings: site } = useSiteSettings();
  const { pendingOrders, openTickets, newFeedback } = useAdminBadges();

  const sections = navSections(t);
  const allItems = sections.flatMap(s => s.items);

  // Map badges to routes
  const badges: Record<string, number> = {
    '/admin/orders': pendingOrders,
    '/admin/tickets': openTickets,
    '/admin/feedback': newFeedback,
    '/admin/custom-requests': openTickets,
  };

  const isActive = (item: { to: string; end?: boolean }) => {
    if (item.end) return location.pathname === item.to;
    return location.pathname.startsWith(item.to) && item.to !== '/admin';
  };

  const currentPage = allItems.find(item => isActive(item)) || allItems[0];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 76 : 272 }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        className="hidden md:flex flex-col h-screen sticky top-0 bg-card/80 backdrop-blur-xl border-r border-border/60"
      >
        {/* Logo Area */}
        <div className={`h-[72px] flex items-center gap-3 px-5 border-b border-border/60 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-9 h-9 rounded-xl overflow-hidden shrink-0 shadow-sm">
            <img src={site.logoUrl || logoImg} alt={site.siteName} className="w-full h-full object-contain" />
          </div>
          {!collapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 min-w-0">
              <p className="font-bold text-foreground text-sm truncate">{site.siteName}</p>
              <p className="text-[11px] text-muted-foreground truncate">Admin Panel</p>
            </motion.div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg hover:bg-secondary/80 transition-colors shrink-0"
          >
            <ChevronLeft className={`w-4 h-4 text-muted-foreground transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-5 px-3 space-y-6 scrollbar-none">
          {sections.map(section => (
            <div key={section.label}>
              {!collapsed && (
                <p className="px-3 mb-2.5 text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/50">
                  {section.label}
                </p>
              )}
              {collapsed && <div className="h-px bg-border/40 mx-2 mb-2" />}
              <div className="space-y-1">
                {section.items.map(item => {
                  const active = isActive(item);
                  const badge = badges[item.to] || 0;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      title={collapsed ? item.label : undefined}
                      className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 ${
                        active
                          ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                          : 'text-muted-foreground hover:bg-secondary/80 hover:text-foreground'
                      } ${collapsed ? 'justify-center' : ''}`}
                    >
                      <div className="relative shrink-0">
                        <item.icon className={`w-[18px] h-[18px] transition-colors ${active ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-foreground'}`} />
                        {badge > 0 && collapsed && (
                          <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-[8px] flex items-center justify-center font-bold">
                            {badge > 99 ? '99+' : badge}
                          </span>
                        )}
                      </div>
                      {!collapsed && (
                        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1">
                          {item.label}
                        </motion.span>
                      )}
                      {/* Badge count on the right when expanded */}
                      {!collapsed && badge > 0 && (
                        <span className={`min-w-[20px] h-5 px-1 rounded-full text-[10px] flex items-center justify-center font-bold ${
                          active ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-destructive text-destructive-foreground'
                        }`}>
                          {badge > 99 ? '99+' : badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-border/60">
          <Link
            to="/"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-muted-foreground hover:bg-secondary/80 hover:text-foreground transition-all ${collapsed ? 'justify-center' : ''}`}
          >
            <Store className="w-[18px] h-[18px] shrink-0" />
            {!collapsed && <span>{t('admin.backToStore')}</span>}
          </Link>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-xl border-b border-border/60">
          <div className="flex items-center justify-between h-[72px] px-4 md:px-8">
            {/* Mobile: Logo + Nav */}
            <div className="md:hidden flex items-center gap-3">
              <Link to="/" className="flex items-center gap-2">
                <img src={site.logoUrl || logoImg} alt={site.siteName} className="w-7 h-7 rounded-lg object-contain" />
                <span className="font-bold text-foreground text-sm">Admin</span>
              </Link>
            </div>

            {/* Desktop: Page Title */}
            <div className="hidden md:block">
              <h2 className="text-lg font-bold text-foreground">{currentPage.label}</h2>
              <p className="text-xs text-muted-foreground">Manage your store</p>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              <button className="relative p-2.5 rounded-xl hover:bg-secondary/80 transition-colors">
                <Bell className="w-[18px] h-[18px] text-muted-foreground" />
                {(pendingOrders + openTickets + newFeedback) > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-destructive text-destructive-foreground text-[9px] flex items-center justify-center font-bold">
                    {pendingOrders + openTickets + newFeedback}
                  </span>
                )}
              </button>
              <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground text-sm font-bold shadow-sm">
                A
              </div>
            </div>
          </div>

          {/* Mobile Nav Scrollbar */}
          <div className="md:hidden flex gap-1 px-4 pb-3 overflow-x-auto scrollbar-none">
            {allItems.map(item => {
              const active = isActive(item);
              const badge = badges[item.to] || 0;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                    active
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'bg-secondary/60 text-muted-foreground hover:bg-secondary'
                  }`}
                >
                  <item.icon className="w-3.5 h-3.5" />
                  {item.label}
                  {badge > 0 && (
                    <span className="ml-0.5 min-w-[16px] h-4 px-1 rounded-full bg-destructive text-destructive-foreground text-[9px] flex items-center justify-center font-bold">
                      {badge > 99 ? '99+' : badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
