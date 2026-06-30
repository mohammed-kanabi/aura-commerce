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
import { useGlobalTheme } from "@/hooks/useGlobalTheme";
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

import { AdminLayout } from "@/layouts/AdminLayout";

// Lazy load admin child pages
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
  // Local theme as fallback
  const theme = useThemeStore(s => s.theme);
  useEffect(() => { applyTheme(theme); }, [theme]);
  // Global theme from Supabase (overrides local, syncs across all users)
  useGlobalTheme();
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

            {/* Admin */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Suspense fallback={<div className="flex items-center justify-center py-20"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>}><AdminDashboard /></Suspense>} />
              <Route path="products" element={<Suspense fallback=""><AdminProducts /></Suspense>} />
              <Route path="orders" element={<Suspense fallback=""><AdminOrders /></Suspense>} />
              <Route path="customers" element={<Suspense fallback=""><AdminCustomers /></Suspense>} />
              <Route path="categories" element={<Suspense fallback=""><AdminCategories /></Suspense>} />
              <Route path="analytics" element={<Suspense fallback=""><AdminAnalytics /></Suspense>} />
              <Route path="custom-requests" element={<Suspense fallback=""><AdminCustomRequests /></Suspense>} />
              <Route path="feedback" element={<Suspense fallback=""><AdminFeedback /></Suspense>} />
              <Route path="tickets" element={<Suspense fallback=""><AdminTickets /></Suspense>} />
              <Route path="settings" element={<Suspense fallback=""><AdminSettings /></Suspense>} />
              <Route path="customize" element={<Suspense fallback=""><AdminCustomize /></Suspense>} />
              <Route path="wallet" element={<Suspense fallback=""><AdminWallet /></Suspense>} />
              <Route path="discounts" element={<Suspense fallback=""><AdminDiscounts /></Suspense>} />
              <Route path="reminders" element={<Suspense fallback=""><AdminReminders /></Suspense>} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
