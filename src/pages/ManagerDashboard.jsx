import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router-dom';
import DashboardLayout from '@/components/admin/DashboardLayout';
import ArticleManager from '@/components/admin/ArticleManager';
import EventManager from '@/components/admin/EventManager';
import ProductManager from '@/components/admin/ProductManager';
import OrderList from '@/components/orders/OrderList';
import InventoryManager from '@/components/admin/InventoryManager';

const TABS = [
  { value: 'articles', label: '📰 Tin tức' },
  { value: 'events', label: '🎉 Sự kiện' },
  { value: 'products', label: '🍫 Sản phẩm' },
  { value: 'inventory', label: '📦 Tồn kho' },
  { value: 'orders', label: '🛍️ Đơn mua' },
  { value: 'gift-orders', label: '🎁 Đơn quà tặng' },
];

export default function ManagerDashboard() {
  const [activeTab, setActiveTab] = useState('articles');
  const { data: me } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  const isAllowed = me?.role === 'manager' || me?.role === 'admin';

  const { data: articles = [], refetch: refetchArticles } = useQuery({ queryKey: ['manager-articles'], queryFn: () => base44.entities.Article.list('-created_date', 100), enabled: isAllowed });
  const { data: events = [], refetch: refetchEvents } = useQuery({ queryKey: ['manager-events'], queryFn: () => base44.entities.Event.list('-start_date'), enabled: isAllowed });
  const { data: products = [], refetch: refetchProducts } = useQuery({ queryKey: ['manager-products'], queryFn: () => base44.entities.Product.list(), enabled: isAllowed });
  const { data: orders = [], refetch: refetchOrders } = useQuery({ queryKey: ['manager-orders'], queryFn: () => base44.entities.Order.list('-created_date', 200), enabled: isAllowed });
  const { data: giftOrders = [], refetch: refetchGiftOrders } = useQuery({ queryKey: ['manager-gift-orders'], queryFn: () => base44.entities.GiftOrder.list('-created_date', 100), enabled: isAllowed });

  if (me && !isAllowed) return <Navigate to="/" replace />;

  const renderContent = () => {
    switch (activeTab) {
      case 'articles': return <ArticleManager articles={articles} onRefresh={refetchArticles} />;
      case 'events': return <EventManager events={events} onRefresh={refetchEvents} />;
      case 'products': return <ProductManager products={products} onRefresh={refetchProducts} />;
      case 'orders': return <OrderList orders={orders} isGift={false} canManageStatus={true} onRefresh={refetchOrders} />;
      case 'inventory': return <InventoryManager me={me} />;
      case 'gift-orders': return <OrderList orders={giftOrders} isGift={true} canManageStatus={true} onRefresh={refetchGiftOrders} />;
      default: return null;
    }
  };

  return (
    <DashboardLayout me={me} tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} title="Quản lý">
      {renderContent()}
    </DashboardLayout>
  );
}