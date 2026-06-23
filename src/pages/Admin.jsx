import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router-dom';
import DashboardLayout from '@/components/admin/DashboardLayout';
import AdminStats from '@/components/admin/AdminStats';
import MemberList from '@/components/admin/MemberList';
import RewardManager from '@/components/admin/RewardManager';
import NotificationManager from '@/components/admin/NotificationManager';
import EventManager from '@/components/admin/EventManager';
import BannerManager from '@/components/admin/BannerManager';
import OrderList from '@/components/orders/OrderList';
import ProductManager from '@/components/admin/ProductManager';
import DiscountCodeManager from '@/components/admin/DiscountCodeManager';
import AffiliateManager from '@/components/admin/AffiliateManager';
import ArticleManager from '@/components/admin/ArticleManager';
import StoreManager from '@/components/admin/StoreManager';
import UpgradeRequestManager from '@/components/admin/UpgradeRequestManager';
import CtvKpiManager from '@/components/admin/CtvKpiManager';
import CtvStatsView from '@/components/admin/CtvStatsView';
import PaymentSettingsManager from '@/components/admin/PaymentSettingsManager';
import AdminQRScanner from '@/components/admin/AdminQRScanner';
import DefaultCardSettingsManager from '@/components/admin/DefaultCardSettingsManager';
import LogoManager from '@/components/admin/LogoManager';
import AppThemeManager from '@/components/admin/AppThemeManager';
import GiftCardsAdmin from '@/components/admin/GiftCardsAdmin';
import InventoryManager from '@/components/admin/InventoryManager';
import ActivityLogView from '@/components/admin/ActivityLogView';

const TABS = [
  { value: 'overview', label: '📊 Tổng quan' },
  { value: 'members', label: '👥 Thành viên' },
  { value: 'products', label: '🍫 Sản phẩm' },
  { value: 'orders', label: '🛍️ Đơn mua' },
  { value: 'gift-orders', label: '🎁 Đơn quà tặng' },
  { value: 'gift-cards', label: '🎴 Gift Cards (Debug)' },
  { value: 'discount-codes', label: '🎟️ Mã giảm giá' },
  { value: 'affiliates', label: '🤝 CTV' },
  { value: 'events', label: '🎉 Sự kiện' },
  { value: 'banners', label: '🖼️ Banner' },
  { value: 'notifications', label: '🔔 Thông báo' },
  { value: 'articles', label: '📰 Tin tức' },
  { value: 'stores', label: '🏪 Cửa hàng' },
  { value: 'upgrades', label: '⬆️ Duyệt CTV' },
  { value: 'ctv-kpi', label: '🎯 KPI CTV' },
  { value: 'payment', label: '💳 Cài đặt thanh toán' },
  { value: 'card-settings', label: '💌 Thiệp mặc định' },
  { value: 'app-settings', label: '⚙️ Cài đặt app' },
  { value: 'theme', label: '🎨 Giao diện' },
  { value: 'inventory', label: '📦 Tồn kho' },
];

export default function Admin() {
  const [activeTab, setActiveTab] = useState('overview');

  const { data: me } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  const isAdmin = me?.role === 'admin';

  const { data: users = [], refetch: refetchUsers } = useQuery({ queryKey: ['admin-users'], queryFn: () => base44.entities.User.list(), enabled: isAdmin });
  const { data: transactions = [] } = useQuery({ queryKey: ['admin-transactions'], queryFn: () => base44.entities.Transaction.list('-created_date', 500), enabled: isAdmin });
  const { data: rewards = [], refetch: refetchRewards } = useQuery({ queryKey: ['admin-rewards'], queryFn: () => base44.entities.Reward.list(), enabled: isAdmin });
  const { data: notifications = [], refetch: refetchNotifications } = useQuery({ queryKey: ['admin-notifications'], queryFn: () => base44.entities.Notification.list('-created_date', 50), enabled: isAdmin });
  const { data: events = [], refetch: refetchEvents } = useQuery({ queryKey: ['admin-events'], queryFn: () => base44.entities.Event.list('-start_date'), enabled: isAdmin });
  const { data: banners = [], refetch: refetchBanners } = useQuery({ queryKey: ['admin-banners'], queryFn: () => base44.entities.Banner.list('sort_order'), enabled: isAdmin });
  const { data: giftOrders = [], refetch: refetchGiftOrders } = useQuery({ queryKey: ['admin-gift-orders'], queryFn: () => base44.entities.GiftOrder.list('-created_date', 100), enabled: isAdmin });
  const { data: regularOrders = [], refetch: refetchRegularOrders } = useQuery({ queryKey: ['admin-orders'], queryFn: () => base44.entities.Order.list('-created_date', 200), enabled: isAdmin });
  const { data: products = [], refetch: refetchProducts } = useQuery({ queryKey: ['admin-products'], queryFn: () => base44.entities.Product.list(), enabled: isAdmin });
  const { data: discountCodes = [], refetch: refetchCodes } = useQuery({ queryKey: ['admin-discount-codes'], queryFn: () => base44.entities.DiscountCode.list('-created_date'), enabled: isAdmin });
  const { data: allAffiliates = [], refetch: refetchAffiliates } = useQuery({ queryKey: ['admin-affiliates'], queryFn: () => base44.entities.Affiliate.list('-created_date'), enabled: isAdmin });
  const { data: allWithdrawals = [], refetch: refetchWithdrawals } = useQuery({ queryKey: ['admin-withdrawals'], queryFn: () => base44.entities.WithdrawalRequest.list('-created_date'), enabled: isAdmin });
  const { data: articles = [], refetch: refetchArticles } = useQuery({ queryKey: ['admin-articles'], queryFn: () => base44.entities.Article.list('-created_date', 100), enabled: isAdmin });
  const { data: stores = [], refetch: refetchStores } = useQuery({ queryKey: ['admin-stores'], queryFn: () => base44.entities.StoreLocation.list(), enabled: isAdmin });
  const { data: upgradeRequests = [], refetch: refetchUpgrades } = useQuery({ queryKey: ['admin-upgrade-requests'], queryFn: () => base44.entities.UpgradeRequest.list('-created_date', 100), enabled: isAdmin });
  const { data: allKpis = [], refetch: refetchKpis } = useQuery({ queryKey: ['admin-ctv-kpis'], queryFn: () => base44.entities.CtvKPI.list('-created_date'), enabled: isAdmin });

  if (me && me.role !== 'admin') return <Navigate to="/" replace />;

  const pendingUpgrades = upgradeRequests.filter(r => r.status === 'pending').length;
  const tabs = TABS.map(t => ({
    ...t,
    badge: t.value === 'upgrades' ? pendingUpgrades : 0,
  }));

  const renderContent = () => {
    switch (activeTab) {
      case 'overview': return (
        <div className="space-y-6">
          <AdminStats users={users} transactions={transactions} />
          <ActivityLogView />
          <AdminQRScanner />
        </div>
      );
      case 'members': return <MemberList users={users} onRefresh={refetchUsers} />;
      case 'products': return <ProductManager products={products} onRefresh={refetchProducts} isAdmin={true} />;
      case 'orders': return <OrderList orders={regularOrders} isGift={false} canManageStatus={true} onRefresh={refetchRegularOrders} />;
      case 'gift-orders': return <OrderList orders={giftOrders} isGift={true} canManageStatus={true} onRefresh={refetchGiftOrders} />;
      case 'gift-cards': return <GiftCardsAdmin />;
      case 'discount-codes': return <DiscountCodeManager codes={discountCodes} onRefresh={refetchCodes} />;
      case 'affiliates': return <AffiliateManager affiliates={allAffiliates} withdrawals={allWithdrawals} onRefresh={() => { refetchAffiliates(); refetchWithdrawals(); }} />;
      case 'events': return <EventManager events={events} onRefresh={refetchEvents} />;
      case 'banners': return <BannerManager banners={banners} onRefresh={refetchBanners} />;
      case 'notifications': return <NotificationManager notifications={notifications} onRefresh={refetchNotifications} />;
      case 'articles': return <ArticleManager articles={articles} onRefresh={refetchArticles} />;
      case 'stores': return <StoreManager stores={stores} onRefresh={refetchStores} />;
      case 'upgrades': return <UpgradeRequestManager requests={upgradeRequests} onRefresh={refetchUpgrades} me={me} />;
      case 'ctv-kpi': return (
        <div className="space-y-6">
          <CtvStatsView affiliates={allAffiliates} orders={[]} kpis={allKpis} />
          <CtvKpiManager affiliates={allAffiliates} kpis={allKpis} onRefresh={refetchKpis} />
        </div>
      );
      case 'payment': return <PaymentSettingsManager />;
      case 'card-settings': return <DefaultCardSettingsManager me={me} />;
      case 'app-settings': return <div className="space-y-6"><LogoManager /></div>;
      case 'theme': return <AppThemeManager />;
      case 'inventory': return <InventoryManager me={me} />;
      default: return null;
    }
  };

  return (
    <DashboardLayout me={me} tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} title="Admin">
      {renderContent()}
    </DashboardLayout>
  );
}