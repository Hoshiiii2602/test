import React from 'react';
import { Users, Package, Star, TrendingUp } from 'lucide-react';

export default function AdminStats({ users = [], transactions = [], orders = [], giftOrders = [] }) {
  const totalMembers = users.length;
  const totalOrders = (orders?.length || 0) + (giftOrders?.length || 0);
  const totalPointsIssued = transactions.filter(t => t.points > 0).reduce((s, t) => s + t.points, 0);
  const totalRevenue = [
    ...transactions.filter(t => t.type === 'earn' && t.order_code)
  ].length > 0
    ? transactions.filter(t => t.type === 'earn').reduce((s, t) => s + (t.balance_after || 0), 0)
    : null;

  const stats = [
    {
      label: 'Thành viên',
      value: totalMembers.toLocaleString(),
      sub: 'người dùng đăng ký',
      icon: '👥',
      iconBg: '#FFF3E0',
    },
    {
      label: 'Đơn hàng',
      value: totalOrders.toLocaleString(),
      sub: 'đơn hàng tổng cộng',
      icon: '📦',
      iconBg: '#E3F2FD',
    },
    {
      label: 'Điểm đã phát',
      value: totalPointsIssued.toLocaleString(),
      sub: 'điểm tích lũy',
      icon: '⭐',
      iconBg: '#FFFDE7',
    },
    {
      label: 'Giao dịch',
      value: transactions.length.toLocaleString(),
      sub: 'giao dịch điểm',
      icon: '💰',
      iconBg: '#F3E5F5',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {stats.map(({ label, value, sub, icon, iconBg }) => (
        <div key={label} className="bg-white rounded-xl shadow-sm border border-[#EDD9C0] p-4">
          <div className="flex items-start justify-between mb-2">
            <p className="text-xs text-gray-500 font-medium">{label}</p>
            <span style={{ background: iconBg, borderRadius: 8, padding: '4px 6px', fontSize: 18 }}>{icon}</span>
          </div>
          <p className="text-2xl font-heading font-bold text-[#2E9E9A]">{value}</p>
          <p className="text-[10px] text-gray-400 mt-1">{sub}</p>
        </div>
      ))}
    </div>
  );
}