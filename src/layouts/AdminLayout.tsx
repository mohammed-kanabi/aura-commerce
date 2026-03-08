import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingBag, BarChart3, Settings, ChevronLeft, Users, Tag, MessageSquare, Star, LifeBuoy, Palette } from 'lucide-react';
import logoImg from '@/assets/logo.png';
import { Outlet } from 'react-router-dom';
import { useState } from 'react';
import { motion } from 'framer-motion';

const navItems = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/products', icon: Package, label: 'Products' },
  { to: '/admin/orders', icon: ShoppingBag, label: 'Orders' },
  { to: '/admin/customers', icon: Users, label: 'Customers' },
  { to: '/admin/categories', icon: Tag, label: 'Categories' },
  { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/admin/custom-requests', icon: MessageSquare, label: 'Requests' },
  { to: '/admin/feedback', icon: Star, label: 'Feedback' },
  { to: '/admin/tickets', icon: LifeBuoy, label: 'Tickets' },
  { to: '/admin/settings', icon: Settings, label: 'Settings' },
];

export function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background flex">
      <motion.aside
        animate={{ width: collapsed ? 72 : 260 }}
        className="hidden md:flex flex-col border-r border-border bg-card h-screen sticky top-0"
      >
        <div className="p-4 flex items-center justify-between border-b border-border">
          {!collapsed && (
            <Link to="/" className="flex items-center gap-2 font-bold text-lg">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <Leaf className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-foreground">Sami Market</span>
            </Link>
          )}
          <button onClick={() => setCollapsed(!collapsed)} className="p-2 rounded-xl hover:bg-secondary transition-colors">
            <ChevronLeft className={`w-4 h-4 text-muted-foreground transition-transform ${collapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <nav className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto">
          {navItems.map(item => {
            const active = item.end ? location.pathname === item.to : location.pathname.startsWith(item.to) && item.to !== '/admin';
            const isExactAdmin = item.to === '/admin' && location.pathname === '/admin';
            const isActive = active || isExactAdmin;
            return (
              <Link key={item.to} to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}>
                <item.icon className="w-5 h-5 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border">
          <Link to="/" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors">
            <ChevronLeft className="w-5 h-5" />
            {!collapsed && <span>Back to Store</span>}
          </Link>
        </div>
      </motion.aside>

      <div className="flex-1 flex flex-col">
        <header className="md:hidden flex items-center justify-between p-4 border-b border-border bg-card">
          <Link to="/" className="flex items-center gap-2 font-bold">
            <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center">
              <Leaf className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-foreground">Admin</span>
          </Link>
          <div className="flex gap-1.5 overflow-x-auto">
            {navItems.slice(0, 5).map(item => {
              const active = item.end ? location.pathname === item.to : location.pathname.startsWith(item.to) && item.to !== '/admin';
              const isExactAdmin = item.to === '/admin' && location.pathname === '/admin';
              return (
                <Link key={item.to} to={item.to}
                  className={`p-2 rounded-xl transition-colors ${(active || isExactAdmin) ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary'}`}>
                  <item.icon className="w-5 h-5" />
                </Link>
              );
            })}
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8 overflow-auto"><Outlet /></main>
      </div>
    </div>
  );
}
