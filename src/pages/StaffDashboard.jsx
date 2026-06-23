import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import DashboardLayout from '@/components/admin/DashboardLayout';
import AdminQRScanner from '@/components/admin/AdminQRScanner';
import OrderList from '@/components/orders/OrderList';
import StaffPickupOrders from '@/components/staff/StaffPickupOrders';
import { format } from 'date-fns';

const TABS = [
  { value: 'qr', label: '📷 Quét QR' },
  { value: 'orders', label: '🛍️ Đơn mua' },
  { value: 'gift-orders', label: '🎁 Đơn quà' },
  { value: 'pickup', label: '📋 Đơn đặt trước' },
];

export default function StaffDashboard() {
  const [activeTab, setActiveTab] = useState('qr');
  const { data: me } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });

  const todayStr = new Date().toISOString().slice(0, 10);
  const isAllowed = me && (me.role === 'staff' || me.role === 'store_manager' || me.role === 'admin');

  const { data: todayTransactions = [] } = useQuery({
    queryKey: ['staff-today-transactions', me?.id],
    queryFn: () => base44.entities.Transaction.filter({ created_by: me?.email }, '-created_date', 30),
    enabled: !!me?.id,
  });

  const { data: allOrders = [], refetch: refetchOrders } = useQuery({
    queryKey: ['staff-orders'],
    queryFn: () => base44.entities.Order.list('-created_date', 200),
    enabled: !!me?.id,
  });

  const { data: allGiftOrders = [], refetch: refetchGiftOrders } = useQuery({
    queryKey: ['staff-gift-orders'],
    queryFn: () => base44.entities.GiftOrder.list('-created_date', 200),
    enabled: !!me?.id,
  });

  if (me && !isAllowed) return <Navigate to="/" replace />;

  const todayScans = todayTransactions.filter(t =>
    t.type === 'earn' && t.created_date?.startsWith(todayStr)
  ).slice(0, 10);

  const renderContent = () => {
    switch (activeTab) {
      case 'qr': return (
        <div className="space-y-4">
          <AdminQRScanner />
          {todayScans.length > 0 && (
            <div className="bg-white rounded-2xl border border-[#EDD9C0] p-4">
              <h3 className="font-semibold text-sm mb-3 text-[#3D1C02]">📋 Quét hôm nay ({todayScans.length})</h3>
              <div className="space-y-2">
                {todayScans.map(t => (
                  <div key={t.id} className="flex justify-between items-center py-2 border-b border-[#F0E4D0] last:border-0 text-sm">
                    <div>
                      <p className="font-medium text-[#3D1C02]">{t.description}</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(t.created_date), 'HH:mm')}</p>
                    </div>
                    <span className="font-bold text-green-600">+{t.points} điểm</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      );
      case 'orders': return <OrderList orders={allOrders} isGift={false} canManageStatus={true} onRefresh={refetchOrders} />;
      case 'gift-orders': return <OrderList orders={allGiftOrders} isGift={true} canManageStatus={true} onRefresh={refetchGiftOrders} />;
      case 'pickup': return <StaffPickupOrders />;
      default: return null;
    }
  };

  return (
    <DashboardLayout me={me} tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} title="Nhân viên">
      {renderContent()}
    </DashboardLayout>
  );
}