import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider, useQuery } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { HashRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { CartProvider } from '@/lib/CartContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import { base44 } from '@/api/base44Client';


import React, { useState } from 'react';
import MobileLayout from '@/components/layout/MobileLayout';
import { loadLogoOnce } from '@/lib/logoStore';
import { ThemeProvider } from '@/lib/ThemeContext';
// Load logo once immediately
loadLogoOnce();



// Pages
import Home from '@/pages/Home';
import Order from '@/pages/Order';
import Store from '@/pages/Store';
import Profile from '@/pages/Profile';
import MemberCardDetail from '@/pages/MemberCardDetail';
import Cart from '@/pages/Cart';
import History from '@/pages/History';
import Referral from '@/pages/Referral';
import Admin from '@/pages/Admin';
import Benefits from '@/pages/Benefits';
import Notifications from '@/pages/Notifications';
import Events from '@/pages/Events';
import EventDetail from '@/pages/EventDetail';
import GiftOrder from '@/pages/GiftOrder';
import Affiliate from '@/pages/Affiliate';
import NewsDetail from '@/pages/NewsDetail';
import News from '@/pages/News';
import Products from '@/pages/Products';
import ProductDetail from '@/pages/ProductDetail';
import ManagerDashboard from '@/pages/ManagerDashboard';
import StaffDashboard from '@/pages/StaffDashboard';
import StoreManagerDashboard from '@/pages/StoreManagerDashboard';
import Rewards from '@/pages/Rewards';
import RewardDetail from '@/pages/RewardDetail';
import GiftMusic from '@/pages/GiftMusic';
import GiftAdd from '@/pages/GiftAdd';
import VendingConfig from '@/pages/VendingConfig';
import VendingOrder from '@/pages/VendingOrder';
import VendingTest from '@/pages/VendingTest';
import Privacy from '@/pages/Privacy';
import CustomLogin from '@/pages/CustomLogin';

const ProtectedAdminRoute = ({ children }) => {
  const { data: me, isLoading } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  if (isLoading) return null;
  if (!me || me.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

const ProtectedManagerRoute = ({ children }) => {
  const { data: me, isLoading } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  if (isLoading) return null;
  if (!me || (me.role !== 'manager' && me.role !== 'admin')) return <Navigate to="/" replace />;
  return children;
};

const ProtectedStaffRoute = ({ children }) => {
  const { data: me, isLoading } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  if (isLoading) return null;
  if (!me || !['staff', 'store_manager', 'admin'].includes(me.role)) return <Navigate to="/" replace />;
  return children;
};

const ProtectedStoreManagerRoute = ({ children }) => {
  const { data: me, isLoading } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  if (isLoading) return null;
  if (!me || !['store_manager', 'admin'].includes(me.role)) return <Navigate to="/" replace />;
  return children;
};

const PUBLIC_PATHS = ['/privacy', '/custom-login'];

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();
  const location = useLocation();
  const isPublic = PUBLIC_PATHS.some(p => location.pathname === p || location.pathname.startsWith(p + '/'));

  if (isLoadingPublicSettings || isLoadingAuth) {
    return null;
  }

  if (authError && !isPublic) {
    if (authError.type === 'user_not_registered') return <UserNotRegisteredError />;
    else if (authError.type === 'auth_required') { navigateToLogin(); return null; }
  }

  return (
    <Routes>
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/custom-login" element={<CustomLogin />} />
      <Route element={<MobileLayout />}>
        {/* New 5-tab nav routes */}
        <Route path="/" element={<Home />} />
        <Route path="/order" element={<Order />} />
        <Route path="/tich-diem" element={<Home />} />
        <Route path="/store" element={<Store />} />
        <Route path="/profile" element={<Profile />} />

        {/* Sub-pages accessible from main tabs */}
        <Route path="/member-card" element={<MemberCardDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/history" element={<History />} />
        <Route path="/referral" element={<Referral />} />
        <Route path="/benefits" element={<Benefits />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/gift-order" element={<GiftOrder />} />
        <Route path="/affiliate" element={<Affiliate />} />
        <Route path="/news" element={<News />} />
        <Route path="/news/:id" element={<NewsDetail />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/rewards" element={<Rewards />} />
        <Route path="/rewards/:id" element={<RewardDetail />} />
      </Route>
      <Route path="/gift-music" element={<GiftMusic />} />
      <Route path="/gift-add" element={<GiftAdd />} />

      <Route path="/admin" element={<ProtectedAdminRoute><Admin /></ProtectedAdminRoute>} />
      <Route path="/admin/vending-config" element={<VendingConfig />} />
      <Route path="/admin/vending-test" element={<VendingTest />} />
      <Route path="/vending" element={<VendingOrder />} />
      <Route path="/manager" element={<ProtectedManagerRoute><ManagerDashboard /></ProtectedManagerRoute>} />
      <Route path="/staff" element={<ProtectedStaffRoute><StaffDashboard /></ProtectedStaffRoute>} />
      <Route path="/store-manager" element={<ProtectedStoreManagerRoute><StoreManagerDashboard /></ProtectedStoreManagerRoute>} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <>
      <AuthProvider>
        <QueryClientProvider client={queryClientInstance}>
          <ThemeProvider>
            <CartProvider>
              <Router>
                <AuthenticatedApp />
              </Router>
            </CartProvider>
            <Toaster />
          </ThemeProvider>
        </QueryClientProvider>
      </AuthProvider>
    </>
  );
}

export default App