import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { format, isPast, isToday } from 'date-fns';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

const STATUS_CONFIG = {
  waiting: { label: 'Chờ đến lấy', color: '#F59E0B', bg: '#FEF3C7' },
  ready: { label: 'Sẵn sàng', color: '#3B82F6', bg: '#EFF6FF' },
  completed: { label: 'Đã lấy', color: '#22C55E', bg: '#F0FDF4' },
  expired: { label: 'Hết hạn', color: '#9CA3AF', bg: '#F3F4F6' },
};

const FILTER_OPTS = [
  { value: 'today', label: 'Hôm nay' },
  { value: 'upcoming', label: 'Sắp đến hạn' },
  { value: 'all', label: 'Tất cả' },
];

export default function StaffPickupOrders() {
  const [filter, setFilter] = useState('today');

  const { data: orders = [], refetch } = useQuery({
    queryKey: ['pickup-orders-staff'],
    queryFn: () => base44.entities.PickupOrder.list('-pickup_time', 200),
  });

  const markCompleted = async (order) => {
    await base44.entities.PickupOrder.update(order.id, { status: 'completed' });
    toast.success(`✓ Đơn ${order.pickup_code} đã giao`);
    refetch();
  };

  const notifyCustomer = async (order) => {
    // Send in-app notification
    await base44.entities.Notification.create({
      user_id: order.customer_id,
      title: '📦 Đơn đặt trước đang chờ bạn',
      message: `Đơn ${order.pickup_code} đang chờ bạn tại quầy ${order.store_name}. Đơn sẽ hết hạn sau 24 giờ.`,
      type: 'pickup_reminder',
    });
    toast.success('📢 Đã gửi thông báo nhắc khách');
  };

  const filtered = orders.filter(o => {
    const pt = new Date(o.pickup_time);
    if (filter === 'today') return isToday(pt) && o.status !== 'completed' && o.status !== 'expired';
    if (filter === 'upcoming') {
      const diff = (pt - new Date()) / (1000 * 60);
      return diff > 0 && diff <= 120 && o.status === 'waiting';
    }
    return true;
  });

  return (
    <div>
      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        {FILTER_OPTS.map(opt => (
          <button
            key={opt.value}
            onClick={() => setFilter(opt.value)}
            style={{
              flex: 1, padding: '6px 0', borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600,
              background: filter === opt.value ? '#3D1C02' : '#F0E4D0',
              color: filter === opt.value ? '#E8B84B' : '#9C7A5A',
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', color: '#9C7A5A', fontSize: 13, padding: '32px 0' }}>
          <p style={{ fontSize: 32, marginBottom: 8 }}>📋</p>
          <p>Không có đơn đặt trước nào</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(order => {
            const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.waiting;
            const pt = new Date(order.pickup_time);
            return (
              <div key={order.id} style={{ background: 'white', borderRadius: 14, border: '1px solid #EDD9C0', padding: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div>
                    <p style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: 800, color: '#3D1C02', letterSpacing: 2 }}>{order.pickup_code}</p>
                    <p style={{ fontSize: 12, color: '#3D1C02', fontWeight: 600 }}>{order.customer_name}</p>
                    {order.customer_phone && <p style={{ fontSize: 11, color: '#9C7A5A' }}>{order.customer_phone}</p>}
                  </div>
                  <span style={{ background: cfg.bg, color: cfg.color, fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 20 }}>
                    {cfg.label}
                  </span>
                </div>

                <div style={{ fontSize: 11, color: '#9C7A5A', marginBottom: 4 }}>
                  🕐 {format(pt, 'HH:mm')} · {isToday(pt) ? 'Hôm nay' : format(pt, 'dd/MM/yyyy')} · {order.store_name}
                </div>

                <div style={{ fontSize: 12, color: '#3D1C02', marginBottom: 10 }}>
                  📦 {order.items?.map(i => `${i.product_name} x${i.quantity}`).join(', ')}
                </div>

                {order.notes && (
                  <div style={{ fontSize: 11, color: '#9C7A5A', background: '#FDF6EC', borderRadius: 8, padding: '4px 8px', marginBottom: 10 }}>
                    📝 {order.notes}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 6 }}>
                  {order.status === 'waiting' || order.status === 'ready' ? (
                    <>
                      <button
                        onClick={() => markCompleted(order)}
                        style={{ flex: 1, height: 36, borderRadius: 10, background: '#22C55E', color: 'white', border: 'none', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                      >
                        ✓ Đã giao
                      </button>
                      <button
                        onClick={() => notifyCustomer(order)}
                        style={{ flex: 1, height: 36, borderRadius: 10, background: '#FDF6EC', color: '#3D1C02', border: '1px solid #EDD9C0', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                      >
                        📢 Nhắc khách
                      </button>
                    </>
                  ) : (
                    <span style={{ fontSize: 11, color: '#9C7A5A' }}>
                      {order.status === 'completed' ? `✓ Đã giao lúc ${format(new Date(order.updated_date || order.pickup_time), 'HH:mm')}` : 'Đã hết hạn'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}