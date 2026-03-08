import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Search, Menu, X, Leaf, User } from 'lucide-react';
import { useCartStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useCurrencyStore } from '@/store/currency';
import { ProfileSidebar } from '@/components/ProfileSidebar';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function Navbar() {
  const itemCount = useCartStore(s => s.itemCount());
  const { user, signOut } = useAuth();
  const { currency, setCurrency } = useCurrencyStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const links = [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'Shop' },
    { to: '/custom-order', label: 'Special Order' },
    { to: '/feedback', label: 'Feedback' },
    { to: '/support', label: 'Support' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
          <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
            <Leaf className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-foreground">Sami Market</span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {links.map(l => (
            <Link
              key={l.to}
              to={l.to}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                location.pathname === l.to
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Currency Switcher */}
          <div className="flex items-center bg-secondary rounded-full p-0.5 text-xs font-semibold">
            <button
              onClick={() => setCurrency('USD')}
              className={`px-2.5 py-1.5 rounded-full transition-all ${currency === 'USD' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              $
            </button>
            <button
              onClick={() => setCurrency('IQD')}
              className={`px-2.5 py-1.5 rounded-full transition-all ${currency === 'IQD' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              د.ع
            </button>
          </div>
          <Link to="/products" className="p-2 rounded-full hover:bg-secondary transition-colors">
            <Search className="w-5 h-5 text-muted-foreground" />
          </Link>
          <Link to="/cart" className="relative p-2 rounded-full hover:bg-secondary transition-colors">
            <ShoppingCart className="w-5 h-5 text-muted-foreground" />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full gradient-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                {itemCount}
              </span>
            )}
          </Link>
          {user ? (
            <>
              <Link to="/profile" className="p-2 rounded-full hover:bg-secondary transition-colors">
                <User className="w-5 h-5 text-muted-foreground" />
              </Link>
              <button onClick={signOut} className="hidden md:flex p-2 rounded-full hover:bg-secondary transition-colors" title="Sign out">
                <LogOut className="w-5 h-5 text-muted-foreground" />
              </button>
            </>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 rounded-full text-sm font-medium border border-border text-foreground hover:bg-secondary transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/login?mode=signup"
                className="px-4 py-2 rounded-full text-sm font-medium gradient-primary text-primary-foreground hover:opacity-90 transition-opacity"
              >
                Sign Up
              </Link>
            </div>
          )}
          <Link
            to="/admin"
            className="hidden md:inline-flex px-3 py-1.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            Admin
          </Link>
          <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden border-t border-border"
          >
            <div className="p-4 flex flex-col gap-2">
              {links.map(l => (
                <Link key={l.to} to={l.to} onClick={() => setMobileOpen(false)}
                  className={`px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    location.pathname === l.to ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary'
                  }`}>{l.label}</Link>
              ))}
              {user ? (
                <>
                  <Link to="/profile" onClick={() => setMobileOpen(false)} className="px-4 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:bg-secondary">My Profile</Link>
                  <button onClick={() => { signOut(); setMobileOpen(false); }} className="px-4 py-3 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 text-left">Sign Out</button>
                </>
              ) : (
                <div className="flex gap-2">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 px-4 py-3 rounded-xl text-sm font-medium border border-border text-foreground text-center">Sign In</Link>
                  <Link to="/login?mode=signup" onClick={() => setMobileOpen(false)} className="flex-1 px-4 py-3 rounded-xl text-sm font-medium gradient-primary text-primary-foreground text-center">Sign Up</Link>
                </div>
              )}
              <Link to="/admin" onClick={() => setMobileOpen(false)} className="px-4 py-3 rounded-xl text-sm font-medium bg-secondary text-secondary-foreground">Admin</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
