import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { MobileLayout } from "@/layouts/MobileLayout";
import { LanguagePicker } from "@/components/LanguagePicker";
import { lazy, Suspense, useEffect } from "react";
import { useThemeStore, applyTheme } from "@/store/theme";
import HomePage from "@/pages/HomePage";
import ProductsPage from "@/pages/ProductsPage";
import ProductDetailPage from "@/pages/ProductDetailPage";
import CustomOrderPage from "@/pages/CustomOrderPage";
import CartPage from "@/pages/CartPage";
import CheckoutPage from "@/pages/CheckoutPage";
import TrackOrderPage from "@/pages/TrackOrderPage";
import LoginPage from "@/pages/LoginPage";
import ProfilePage from "@/pages/ProfilePage";
import FeedbackPage from "@/pages/FeedbackPage";
import SupportPage from "@/pages/SupportPage";
import NotFound from "./pages/NotFound";

// Lazy load admin pages (only loaded when visiting /admin)
const AdminLayout = lazy(() => import("@/layouts/AdminLayout").then(m => ({ default: m.AdminLayout })));
const AdminDashboard = lazy(() => import("@/pages/admin/AdminDashboard"));
const AdminProducts = lazy(() => import("@/pages/admin/AdminProducts"));
const AdminOrders = lazy(() => import("@/pages/admin/AdminOrders"));
const AdminCustomers = lazy(() => import("@/pages/admin/AdminCustomers"));
const AdminCategories = lazy(() => import("@/pages/admin/AdminCategories"));
const AdminAnalytics = lazy(() => import("@/pages/admin/AdminAnalytics"));
const AdminCustomRequests = lazy(() => import("@/pages/admin/AdminCustomRequests"));
const AdminSettings = lazy(() => import("@/pages/admin/AdminSettings"));
const AdminFeedback = lazy(() => import("@/pages/admin/AdminFeedback"));
const AdminTickets = lazy(() => import("@/pages/admin/AdminTickets"));
const AdminCustomize = lazy(() => import("@/pages/admin/AdminCustomize"));
const AdminWallet = lazy(() => import("@/pages/admin/AdminWallet"));
const AdminDiscounts = lazy(() => import("@/pages/admin/AdminDiscounts"));
const AdminReminders = lazy(() => import("@/pages/admin/AdminReminders"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // Data stays fresh for 5 minutes
      gcTime: 1000 * 60 * 30, // Cache kept for 30 minutes
      refetchOnWindowFocus: false, // Don't refetch when tab regains focus
      retry: 1, // Only retry once on failure
    },
  },
});

import { useNightlyReminder } from "@/hooks/useReminder";

function ThemeApplier() {
  const theme = useThemeStore(s => s.theme);
  useEffect(() => { applyTheme(theme); }, [theme]);
  return null;
}

function NightlyReminder() {
  useNightlyReminder();
  return null;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <NightlyReminder />
      <TooltipProvider>
        <ThemeApplier />
        <LanguagePicker />
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Storefront */}
            <Route element={<MobileLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/:id" element={<ProductDetailPage />} />
              <Route path="/custom-order" element={<CustomOrderPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/track-order" element={<TrackOrderPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/feedback" element={<FeedbackPage />} />
              <Route path="/support" element={<SupportPage />} />
            </Route>

            {/* Auth - inside mobile frame but no navbar/bottom nav */}
            <Route path="/login" element={<LoginPage />} />

            {/* Admin (lazy loaded) */}
            <Route path="/admin" element={<Suspense fallback={<div className="flex items-center justify-center h-screen"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>}><AdminLayout /></Suspense>}>
              <Route index element={<AdminDashboard />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="customers" element={<AdminCustomers />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="custom-requests" element={<AdminCustomRequests />} />
              <Route path="feedback" element={<AdminFeedback />} />
              <Route path="tickets" element={<AdminTickets />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="customize" element={<AdminCustomize />} />
              <Route path="wallet" element={<AdminWallet />} />
              <Route path="discounts" element={<AdminDiscounts />} />
              <Route path="reminders" element={<AdminReminders />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
