import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingBag, BarChart3, Settings, ChevronLeft, Users, Tag, MessageSquare, Star, LifeBuoy, Palette, Store } from 'lucide-react';
import logoImg from '@/assets/logo.png';
import { Outlet } from 'react-router-dom';
import { useState } from 'react';
import { motion } from 'framer-motion';

const navSections = [
  {
    label: 'Main',
    items: [
      { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
      { to: '/admin/products', icon: Package, label: 'Products' },
      { to: '/admin/orders', icon: ShoppingBag, label: 'Orders' },
      { to: '/admin/customers', icon: Users, label: 'Customers' },
    ],
  },
  {
    label: 'Content',
    items: [
      { to: '/admin/categories', icon: Tag, label: 'Categories' },
      { to: '/admin/custom-requests', icon: MessageSquare, label: 'Requests' },
      { to: '/admin/feedback', icon: Star, label: 'Feedback' },
      { to: '/admin/tickets', icon: LifeBuoy, label: 'Tickets' },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
      { to: '/admin/customize', icon: Palette, label: 'Customize' },
      { to: '/admin/settings', icon: Settings, label: 'Settings' },
    ],
  },
];

const allItems = navSections.flatMap(s => s.items);

export function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const isActive = (item: { to: string; end?: boolean }) => {
    if (item.end) return location.pathname === item.to;
    return location.pathname.startsWith(item.to) && item.to !== '/admin';
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 260 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="hidden md:flex flex-col h-screen sticky top-0 bg-card border-r border-border"
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-border">
          {!collapsed && (
            <Link to="/" className="flex items-center gap-2.5">
              <img src={logoImg} alt="Sami Market" className="w-8 h-8 rounded-lg object-contain" />
              <span className="font-bold text-foreground tracking-tight">Admin</span>
            </Link>
          )}
          {collapsed && (
            <img src={logoImg} alt="Sami Market" className="w-8 h-8 rounded-lg object-contain mx-auto" />
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`p-1.5 rounded-lg hover:bg-secondary transition-colors ${collapsed ? 'mx-auto mt-0' : ''}`}
          >
            <ChevronLeft className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${collapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
          {navSections.map(section => (
            <div key={section.label}>
              {!collapsed && (
                <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                  {section.label}
                </p>
              )}
              <div className="space-y-0.5">
                {section.items.map(item => {
                  const active = isActive(item);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 ${
                        active
                          ? 'bg-primary/10 text-primary'
                          : 'text-muted-foreground hover:bg-secondary/80 hover:text-foreground'
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="admin-nav-indicator"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-full bg-primary"
                          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                        />
                      )}
                      <item.icon className={`w-[18px] h-[18px] shrink-0 transition-colors ${active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`} />
                      {!collapsed && <span>{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-border">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-muted-foreground hover:bg-secondary/80 hover:text-foreground transition-all"
          >
            <Store className="w-[18px] h-[18px] shrink-0" />
            {!collapsed && <span>Back to Store</span>}
          </Link>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-3 border-b border-border bg-card sticky top-0 z-40">
          <Link to="/" className="flex items-center gap-2">
            <img src={logoImg} alt="Sami Market" className="w-7 h-7 rounded-lg object-contain" />
            <span className="font-bold text-foreground text-sm">Admin</span>
          </Link>
          <div className="flex gap-1 overflow-x-auto scrollbar-none">
            {allItems.slice(0, 6).map(item => {
              const active = isActive(item);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`p-2 rounded-xl transition-all ${
                    active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-secondary'
                  }`}
                >
                  <item.icon className="w-[18px] h-[18px]" />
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
