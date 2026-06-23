import React, { useState } from 'react';
import OrderDetailModal from '@/components/orders/OrderDetailModal';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpCircle, ArrowDownCircle, Clock, CheckCircle2, Circle } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import EmptyState from '@/components/shared/EmptyState';
import OrderStatusBadge, { STATUS_CONFIG } from '@/components/orders/OrderStatusBadge';
import GiftCardPrint from '@/components/orders/GiftCardPrint';
import { format } from 'date-fns';

const PICKUP_STATUS = {
  waiting: { label: 'Chờ đến lấy', color: '#F59E0B', bg: '#FEF3C7' },
  ready: { label: 'Sẵn sàng', color: '#3B82F6', bg: '#EFF6FF' },
  completed: { label: 'Đã lấy', color: '#22C55E', bg: '#F0FDF4' },
  expired: { label: 'Hết hạn', color: '#9CA3AF', bg: '#F3F4F6' },
};

const TYPE_LABELS = {
  earn: 'Tích điểm',
  redeem: 'Đổi thưởng',
  referral_bonus: 'Giới thiệu',
  admin_adjust: 'Điều chỉnh',
};

const ORDER_STATUSES = ['pending', 'preparing', 'shipping', 'delivered'];

function OrderTimeline({ order }) {
  const currentIdx = ORDER_STATUSES.indexOf(order.status);
  const isCancelled = order.status === 'cancelled';

  const steps = [
    { key: 'pending',   label: 'Đặt hàng thành công' },
    { key: 'preparing', label: 'Đang chuẩn bị' },
    { key: 'shipping',  label: 'Đang giao hàng' },
    { key: 'delivered', label: 'Đã giao thành công' },
  ];

  const getTimestamp = (statusKey) => {
    const h = order.status_history?.find(h => h.status === statusKey);
    if (h?.timestamp) return format(new Date(h.timestamp), 'HH:mm dd/MM');
    if (statusKey === 'pending' && order.created_date) return format(new Date(order.created_date), 'HH:mm dd/MM');
    return null;
  };

  return (
    <div className="mt-3 space-y-1.5">
      {isCancelled ? (
        <p className="text-xs font-semibold text-red-500">❌ Đơn hàng đã bị hủy</p>
      ) : (
        steps.map((step, i) => {
          const done = i <= currentIdx;
          const active = i === currentIdx;
          const ts = getTimestamp(step.key);
          return (
            <div key={step.key} className="flex items-center gap-2">
              {done ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0" />
              ) : active ? (
                <div className="w-3.5 h-3.5 rounded-full border-2 border-[#C47A2B] shrink-0 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#C47A2B]" />
                </div>
              ) : (
                <Circle className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              )}
              <span className={`text-xs ${done ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>{step.label}</span>
              {ts && <span className="text-[10px] text-muted-foreground ml-auto">{ts}</span>}
            </div>
          );
        })
      )}
    </div>
  );
}

function OrderCard({ order, isGift = false, onClick }) {
  return (
    <div className="bg-card rounded-xl border border-border p-4 cursor-pointer active:scale-[0.99] transition-transform" onClick={onClick}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <p className="font-bold text-sm">{order.order_code}</p>
          <p className="text-xs text-muted-foreground">{order.created_date ? format(new Date(order.created_date), 'dd/MM/yyyy HH:mm') : ''}</p>
        </div>
        <OrderStatusBadge status={order.status || 'pending'} />
      </div>

      {isGift && (
        <p className="text-xs text-muted-foreground mb-1">Người nhận: <span className="font-medium text-foreground">{order.recipient_name}</span></p>
      )}

      {order.items?.length > 0 && (
        <p className="text-xs text-muted-foreground border-t border-border pt-2 mt-2">
          {order.items.map((item, i) => `${item.product_name} x${item.quantity}`).join(', ')}
        </p>
      )}

      <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
        <p className="font-bold text-sm text-secondary">{order.total?.toLocaleString()}đ</p>
        <span className="text-xs text-muted-foreground">Xem chi tiết →</span>
      </div>
    </div>
  );
}

export default function History() {
  const [txFilter, setTxFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedIsGift, setSelectedIsGift] = useState(false);

  const { data: me } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });

  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions', me?.id],
    queryFn: () => base44.entities.Transaction.filter({ user_id: me?.id }, '-created_date'),
    enabled: !!me?.id,
  });

  const { data: myOrders = [] } = useQuery({
    queryKey: ['my-orders', me?.id],
    queryFn: () => base44.entities.Order.filter({ customer_id: me?.id }, '-created_date', 50),
    enabled: !!me?.id,
  });

  const { data: myGiftOrders = [] } = useQuery({
    queryKey: ['my-gift-orders', me?.id],
    queryFn: () => base44.entities.GiftOrder.filter({ sender_id: me?.id }, '-created_date', 50),
    enabled: !!me?.id,
  });

  const { data: myPickupOrders = [] } = useQuery({
    queryKey: ['my-pickup-orders', me?.id],
    queryFn: () => base44.entities.PickupOrder.filter({ customer_id: me?.id }, '-created_date', 50),
    enabled: !!me?.id,
  });

  const filtered = txFilter === 'all'
    ? transactions
    : txFilter === 'earn'
    ? transactions.filter(t => t.type === 'earn' || t.type === 'referral_bonus' || t.type === 'admin_adjust')
    : transactions.filter(t => t.type === 'redeem');

  return (
    <div className="max-w-lg mx-auto px-4 pt-6 pb-24" style={{ background: '#FDF6EC', minHeight: '100vh' }}>
      <h1 className="font-heading text-xl font-bold mb-4 text-[#3D1C02]">Lịch sử</h1>

      <Tabs defaultValue="orders">
        <TabsList className="w-full rounded-xl bg-muted mb-4 grid grid-cols-4">
          <TabsTrigger value="orders" className="rounded-lg data-[state=active]:bg-card text-xs">🛍️ Đơn mua</TabsTrigger>
          <TabsTrigger value="gifts" className="rounded-lg data-[state=active]:bg-card text-xs">🎁 Quà</TabsTrigger>
          <TabsTrigger value="pickup" className="rounded-lg data-[state=active]:bg-card text-xs">📋 Đặt trước</TabsTrigger>
          <TabsTrigger value="points" className="rounded-lg data-[state=active]:bg-card text-xs">⭐ Điểm</TabsTrigger>
        </TabsList>

        <TabsContent value="orders">
          {myOrders.length === 0 ? (
            <EmptyState icon={Clock} title="Chưa có đơn hàng" description="Các đơn mua sắm sẽ hiển thị tại đây" />
          ) : (
            <div className="space-y-3">
              {myOrders.map(o => <OrderCard key={o.id} order={o} isGift={false} onClick={() => { setSelectedOrder(o); setSelectedIsGift(false); }} />)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="gifts">
          {myGiftOrders.length === 0 ? (
            <EmptyState icon={Clock} title="Chưa gửi quà nào" description="Các đơn quà tặng sẽ hiển thị tại đây" />
          ) : (
            <div className="space-y-3">
              {myGiftOrders.map(o => <OrderCard key={o.id} order={o} isGift={true} onClick={() => { setSelectedOrder(o); setSelectedIsGift(true); }} />)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="pickup">
          {myPickupOrders.length === 0 ? (
            <EmptyState icon={Clock} title="Chưa có đơn đặt trước" description="Các đơn đặt trước tại quầy sẽ hiển thị tại đây" />
          ) : (
            <div className="space-y-3">
              {myPickupOrders.map(o => {
                const cfg = PICKUP_STATUS[o.status] || PICKUP_STATUS.waiting;
                return (
                  <div key={o.id} className="bg-card rounded-xl border border-border p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p style={{ fontFamily: 'monospace', fontSize: 18, fontWeight: 800, color: '#3D1C02', letterSpacing: 2 }}>{o.pickup_code}</p>
                        <p className="text-xs text-muted-foreground">{o.created_date ? format(new Date(o.created_date), 'dd/MM/yyyy HH:mm') : ''}</p>
                      </div>
                      <span style={{ background: cfg.bg, color: cfg.color, fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20 }}>{cfg.label}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">🏪 {o.store_name}</p>
                    {o.pickup_time && (
                      <p className="text-xs text-muted-foreground mb-1">🕐 {format(new Date(o.pickup_time), 'HH:mm · dd/MM/yyyy')}</p>
                    )}
                    {o.items?.length > 0 && (
                      <p className="text-xs text-muted-foreground border-t border-border pt-2 mt-2">
                        {o.items.map(i => `${i.product_name} x${i.quantity}`).join(', ')}
                      </p>
                    )}
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
                      <p className="font-bold text-sm text-secondary">{o.total?.toLocaleString()}đ</p>
                      <span className="text-xs text-muted-foreground">{o.payment_method === 'at_counter' ? '🏪 Thanh toán tại quầy' : '💳 Đã thanh toán'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="points">
          <div className="flex gap-1 mb-4">
            {['all', 'earn', 'redeem'].map(f => (
              <button
                key={f}
                onClick={() => setTxFilter(f)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${txFilter === f ? 'bg-white shadow text-[#3D1C02]' : 'text-muted-foreground'}`}
              >
                {f === 'all' ? 'Tất cả' : f === 'earn' ? 'Tích điểm' : 'Đổi thưởng'}
              </button>
            ))}
          </div>
          {filtered.length === 0 ? (
            <EmptyState icon={Clock} title="Chưa có giao dịch" description="Lịch sử điểm sẽ hiển thị tại đây" />
          ) : (
            <div className="space-y-2">
              {filtered.map(tx => {
                const isPositive = tx.points > 0;
                return (
                  <div key={tx.id} className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isPositive ? 'bg-green-100' : 'bg-red-100'}`}>
                      {isPositive ? <ArrowUpCircle className="w-5 h-5 text-green-600" /> : <ArrowDownCircle className="w-5 h-5 text-red-500" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{tx.description || TYPE_LABELS[tx.type]}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground">{format(new Date(tx.created_date), 'dd/MM/yyyy HH:mm')}</span>
                        {tx.order_code && <span className="text-xs bg-muted px-1.5 py-0.5 rounded">#{tx.order_code}</span>}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`font-bold text-sm ${isPositive ? 'text-green-600' : 'text-red-500'}`}>
                        {isPositive ? '+' : ''}{tx.points}
                      </p>
                      {tx.balance_after !== undefined && <p className="text-xs text-muted-foreground">Dư: {tx.balance_after}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          isGift={selectedIsGift}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </div>
  );
}