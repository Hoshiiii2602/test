import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router-dom';
import DashboardLayout from '@/components/admin/DashboardLayout';
import AdminQRScanner from '@/components/admin/AdminQRScanner';
import UpgradeRequestManager from '@/components/admin/UpgradeRequestManager';
import CtvKpiManager from '@/components/admin/CtvKpiManager';
import CtvStatsView from '@/components/admin/CtvStatsView';
import OrderList from '@/components/orders/OrderList';
import DefaultCardSettingsManager from '@/components/admin/DefaultCardSettingsManager';
import ProductManager from '@/components/admin/ProductManager';
import InventoryManager from '@/components/admin/InventoryManager';

export default function StoreManagerDashboard() {
  const [activeTab, setActiveTab] = useState('qr');
  const { data: me } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  const isAllowed = !!(me && (me.role === 'store_manager' || me.role === 'admin'));

  const { data: upgradeRequests = [], refetch: refetchRequests } = useQuery({ queryKey: ['upgrade-requests'], queryFn: () => base44.entities.UpgradeRequest.filter({ status: 'pending' }, '-created_date'), enabled: isAllowed });
  const { data: allAffiliates = [] } = useQuery({ queryKey: ['all-affiliates'], queryFn: () => base44.entities.Affiliate.filter({ status: 'approved' }), enabled: isAllowed });
  const { data: allAffOrders = [] } = useQuery({ queryKey: ['all-aff-orders'], queryFn: () => base44.entities.AffiliateOrder.list('-created_date', 500), enabled: isAllowed });
  const { data: allKpis = [], refetch: refetchKpis } = useQuery({ queryKey: ['all-ctv-kpis'], queryFn: () => base44.entities.CtvKPI.list('-created_date'), enabled: isAllowed });
  const { data: allOrders = [], refetch: refetchOrders } = useQuery({ queryKey: ['sm-orders'], queryFn: () => base44.entities.Order.list('-created_date', 200), enabled: isAllowed });
  const { data: allGiftOrders = [], refetch: refetchGiftOrders } = useQuery({ queryKey: ['sm-gift-orders'], queryFn: () => base44.entities.GiftOrder.list('-created_date', 100), enabled: isAllowed });
  const { data: products = [], refetch: refetchProducts } = useQuery({ queryKey: ['sm-products'], queryFn: () => base44.entities.Product.list(), enabled: isAllowed });

  if (me && !isAllowed) return <Navigate to="/" replace />;

  const pendingCount = upgradeRequests.filter(r => r.status === 'pending').length;

  const TABS = [
    { value: 'qr', label: '📷 Quét QR' },
    { value: 'orders', label: '🛍️ Đơn mua' },
    { value: 'gift-orders', label: '🎁 Đơn quà' },
    { value: 'products', label: '🍫 Sản phẩm' },
    { value: 'inventory', label: '📦 Tồn kho' },
    { value: 'ctv-stats', label: '📊 Thống kê CTV' },
    { value: 'kpi', label: '🎯 Đặt KPI' },
    { value: 'upgrade', label: '✅ Duyệt nâng cấp', badge: pendingCount },
    { value: 'card-settings', label: '💌 Thiệp mặc định' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'qr': return <AdminQRScanner />;
      case 'orders': return <OrderList orders={allOrders} isGift={false} canManageStatus={true} onRefresh={refetchOrders} />;
      case 'gift-orders': return <OrderList orders={allGiftOrders} isGift={true} canManageStatus={true} onRefresh={refetchGiftOrders} />;
      case 'ctv-stats': return <CtvStatsView affiliates={allAffiliates} orders={allAffOrders} kpis={allKpis} />;
      case 'kpi': return <CtvKpiManager affiliates={allAffiliates} kpis={allKpis} onRefresh={refetchKpis} />;
      case 'upgrade': return <UpgradeRequestManager requests={upgradeRequests} onRefresh={refetchRequests} me={me} />;
      case 'products': return <ProductManager products={products} onRefresh={refetchProducts} isAdmin={false} />;
      case 'inventory': return <InventoryManager me={me} />;
      case 'card-settings': return <DefaultCardSettingsManager me={me} />;
      default: return null;
    }
  };

  return (
    <DashboardLayout me={me} tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} title="Quản lý cửa hàng">
      {renderContent()}
    </DashboardLayout>
  );
}