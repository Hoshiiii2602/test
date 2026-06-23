import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Bell, CheckCheck, Package, X, ChevronRight, CheckCircle2, Clock, Truck, PackageCheck, PackageX, CreditCard } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import EmptyState from '@/components/shared/EmptyState';
import GiftCardPreview from '@/components/checkout/GiftCardPreview';
import GiftCardPrint from '@/components/orders/GiftCardPrint';
import OrderStatusBadge from '@/components/orders/OrderStatusBadge';

function RelatedProducts({ onClose }) {
  const navigate = useNavigate();
  const { data: products = [] } = useQuery({
    queryKey: ['products-active'],
    queryFn: () => base44.entities.Product.filter({ is_active: true }),
  });
  const shown = products.slice(0, 6);
  if (shown.length === 0) return null;

  return (
    <div style={{ padding: '20px 0 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, paddingInline: 20 }}>
        <p style={{ fontSize: 15, fontWeight: 700, color: '#1E0F00', margin: 0 }}>Sản phẩm nổi bật</p>
        <button onClick={() => { onClose(); navigate('/products'); }} style={{ fontSize: 12, color: '#2E9E9A', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 2 }}>
          Xem tất cả <ChevronRight style={{ width: 14, height: 14 }} />
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, paddingInline: 20 }}>
        {shown.map(p => (
          <button
            key={p.id}
            onClick={() => { onClose(); navigate(`/products/${p.id}`); }}
            style={{ background: '#fff', borderRadius: 12, border: '1px solid #E8D5C0', overflow: 'hidden', textAlign: 'left', padding: 0, cursor: 'pointer' }}
          >
            <div style={{ width: '100%', aspectRatio: '1/1', background: '#FAF6F0', overflow: 'hidden' }}>
              {(p.thumbnail_url || p.image_url)
                ? <img src={p.thumbnail_url || p.image_url} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
                : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>🍫</div>
              }
            </div>
            <div style={{ padding: '6px 8px 8px' }}>
              <p style={{ fontSize: 11, fontWeight: 600, color: '#1E0F00', margin: 0, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.name}</p>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#C47A2B', margin: '4px 0 0' }}>{Number(p.price).toLocaleString()}đ</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

const ORDER_STEPS = [
  { key: 'pending',   label: 'Đặt hàng thành công', icon: CheckCircle2, color: '#2E9E9A' },
  { key: 'preparing', label: 'Đang chuẩn bị hàng',  icon: Clock,        color: '#F59E0B' },
  { key: 'shipping',  label: 'Chờ vận chuyển',       icon: Truck,        color: '#6366F1' },
  { key: 'delivered', label: 'Đã nhận hàng',         icon: PackageCheck, color: '#10B981' },
];

function maskPhone(phone) {
  if (!phone) return '';
  const s = String(phone);
  if (s.length <= 4) return s;
  return s.slice(0, 3) + '****' + s.slice(-3);
}

function InfoRow({ label, value }) {
  if (!value) return null;
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', paddingBlock: 5, borderBottom: '1px solid #f3f4f6' }}>
      <span style={{ fontSize: 12, color: '#9CA3AF', flexShrink: 0, minWidth: 100 }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 600, color: '#1E0F00', flex: 1, textAlign: 'right', wordBreak: 'break-word' }}>{value}</span>
    </div>
  );
}

function OrderTimeline({ order }) {
  const currentIdx = ORDER_STEPS.findIndex(s => s.key === order.status);
  const isCancelled = order.status === 'cancelled';
  const getTs = (key) => {
    const h = (order.status_history || []).find(h => h.status === key);
    if (h?.timestamp) return format(new Date(h.timestamp), 'HH:mm · dd/MM/yyyy');
    if (key === 'pending' && order.created_date) return format(new Date(order.created_date), 'HH:mm · dd/MM/yyyy');
    return null;
  };
  if (isCancelled) return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#EF4444' }}>
      <PackageX style={{ width: 18, height: 18 }} />
      <span style={{ fontSize: 13, fontWeight: 700 }}>Đơn hàng đã bị hủy</span>
    </div>
  );
  return (
    <div>
      {ORDER_STEPS.map((step, i) => {
        const done = i <= currentIdx;
        const active = i === currentIdx;
        const Icon = step.icon;
        const ts = getTs(step.key);
        return (
          <div key={step.key} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', position: 'relative' }}>
            {i < ORDER_STEPS.length - 1 && (
              <div style={{ position: 'absolute', left: 14, top: 28, width: 2, height: 26, background: done && i < currentIdx ? step.color : '#E5E7EB' }} />
            )}
            <div style={{ width: 28, height: 28, borderRadius: '50%', flexShrink: 0, background: done ? step.color : '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: active ? `0 0 0 4px ${step.color}30` : 'none' }}>
              <Icon style={{ width: 13, height: 13, color: done ? '#fff' : '#D1D5DB' }} />
            </div>
            <div style={{ flex: 1, paddingBottom: 18 }}>
              <p style={{ fontSize: 13, fontWeight: active ? 700 : done ? 600 : 400, color: done ? '#1E0F00' : '#9CA3AF', margin: 0 }}>{step.label}</p>
              {ts && <p style={{ fontSize: 11, color: '#9CA3AF', margin: '2px 0 0' }}>{ts}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function OrderDetailPage({ order, isGift, onClose }) {
  const [printOpen, setPrintOpen] = useState(false);
  if (!order) return null;
  const shippingFee = order.shipping_fee ?? 30000;
  const isGiftOrder = isGift || order.order_type === 'gift';
  const showGiftCard = isGiftOrder || order.include_card;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, background: '#FAFAFA', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ position: 'sticky', top: 0, zIndex: 10, background: '#FAFAFA', borderBottom: '1px solid #E5E7EB', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={onClose} style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(0,0,0,0.08)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
          <ArrowLeft style={{ width: 16, height: 16 }} />
        </button>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 11, color: '#9CA3AF', margin: 0, textTransform: 'uppercase', letterSpacing: 1 }}>Chi tiết đơn hàng</p>
          <p style={{ fontSize: 15, fontWeight: 800, color: '#1E0F00', margin: 0, fontFamily: 'monospace', letterSpacing: 1 }}>#{order.order_code}</p>
        </div>
        <OrderStatusBadge status={order.status || 'pending'} />
      </div>

      <div style={{ flex: 1, padding: '16px 16px 60px', display: 'flex', flexDirection: 'column', gap: 12 }}>

        {/* Timeline */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #E5E7EB', padding: '14px 16px' }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: 1 }}>Trạng thái đơn hàng</p>
          <OrderTimeline order={order} />
        </div>

        {/* Thông tin người nhận */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #E5E7EB', padding: '14px 16px' }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: 1 }}>
            {isGiftOrder ? 'Thông tin tặng quà' : 'Thông tin giao hàng'}
          </p>
          {isGiftOrder ? (
            <>
              <InfoRow label="Người gửi" value={order.sender_name || order.customer_name} />
              <InfoRow label="Người nhận" value={order.recipient_name} />
              <InfoRow label="SĐT người nhận" value={maskPhone(order.recipient_phone)} />
              <InfoRow label="Địa chỉ giao" value={order.recipient_address || order.shipping_address} />
              <InfoRow label="Lời nhắn" value={order.gift_message || order.message} />
            </>
          ) : (
            <>
              <InfoRow label="Người nhận" value={order.customer_name || order.recipient_name} />
              <InfoRow label="SĐT" value={maskPhone(order.customer_phone || order.recipient_phone)} />
              <InfoRow label="Địa chỉ giao" value={order.shipping_address || order.recipient_address} />
            </>
          )}
        </div>

        {/* Sản phẩm */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #E5E7EB', padding: '14px 16px' }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: 1 }}>Sản phẩm đã đặt</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {(order.items || []).map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: '#1E0F00', margin: 0 }}>{item.product_name}</p>
                  <p style={{ fontSize: 11, color: '#9CA3AF', margin: '2px 0 0' }}>{(item.price || 0).toLocaleString()}đ × {item.quantity}</p>
                </div>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#C47A2B', margin: 0 }}>{((item.price || 0) * (item.quantity || 1)).toLocaleString()}đ</p>
              </div>
            ))}
          </div>
        </div>

        {/* Thiệp quà */}
        {showGiftCard && (
          <div style={{ borderRadius: 16, border: '1.5px solid #C47A2B', background: '#FDF6EC', padding: '14px 16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#3D1C02', margin: 0, textTransform: 'uppercase', letterSpacing: 1 }}>Thiệp quà tặng</p>
              <button onClick={() => setPrintOpen(true)} style={{ fontSize: 11, fontWeight: 700, padding: '5px 12px', borderRadius: 99, background: '#3D1C02', color: '#E8B84B', border: 'none', cursor: 'pointer' }}>Tải thiệp</button>
            </div>
            <GiftCardPreview
              sender={order.sender_name || order.customer_name}
              recipient={order.recipient_name}
              message={order.gift_message}
              songTitle={order.song_title}
              songVideoId={order.song_video_id}
              songArtist={order.song_artist}
              giftPageUrl={order.gift_page_url}
            />
          </div>
        )}

        {/* Tóm tắt giá */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #E5E7EB', padding: '14px 16px' }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: 1 }}>Tóm tắt thanh toán</p>
          <InfoRow label="Mã đơn hàng" value={order.order_code} />
          <InfoRow label="Tạm tính" value={`${(order.subtotal || 0).toLocaleString()}đ`} />
          <InfoRow label="Phí vận chuyển" value={`${shippingFee.toLocaleString()}đ`} />
          {order.points_discount > 0 && (
            <div style={{ display: 'flex', gap: 8, paddingBlock: 5, borderBottom: '1px solid #f3f4f6' }}>
              <span style={{ fontSize: 12, color: '#10B981', flexShrink: 0, minWidth: 100 }}>Giảm từ điểm</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#10B981', flex: 1, textAlign: 'right' }}>−{order.points_discount.toLocaleString()}đ</span>
            </div>
          )}
          {order.discount_amount > 0 && (
            <div style={{ display: 'flex', gap: 8, paddingBlock: 5, borderBottom: '1px solid #f3f4f6' }}>
              <span style={{ fontSize: 12, color: '#10B981', flexShrink: 0, minWidth: 100 }}>Mã giảm giá</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#10B981', flex: 1, textAlign: 'right' }}>−{order.discount_amount.toLocaleString()}đ</span>
            </div>
          )}
          <div style={{ display: 'flex', gap: 8, paddingTop: 8, marginTop: 4, borderTop: '2px solid #E5E7EB' }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#1E0F00', flexShrink: 0, minWidth: 100 }}>Tổng cộng</span>
            <span style={{ fontSize: 15, fontWeight: 800, color: '#C47A2B', flex: 1, textAlign: 'right' }}>{(order.total || 0).toLocaleString()}đ</span>
          </div>
          <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: 8, background: '#F3F4F6', display: 'flex', alignItems: 'center', gap: 6 }}>
            <CreditCard style={{ width: 14, height: 14, color: '#6B7280' }} />
            <span style={{ fontSize: 12, color: '#6B7280' }}>
              {order.payment_method === 'cod' ? 'Thanh toán khi nhận hàng (COD)' : 'Chuyển khoản ngân hàng'}
            </span>
          </div>
        </div>

        {order.created_date && (
          <p style={{ fontSize: 11, color: '#9CA3AF', textAlign: 'center', margin: 0 }}>
            Đặt lúc {format(new Date(order.created_date), 'HH:mm · dd/MM/yyyy')}
          </p>
        )}
      </div>
      {printOpen && <GiftCardPrint order={order} onClose={() => setPrintOpen(false)} />}
    </div>
  );
}

function NotifDetailPage({ notif, onClose }) {
  const navigate = useNavigate();
  if (!notif) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, background: '#DEF6F5', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ position: 'sticky', top: 0, zIndex: 10, background: '#DEF6F5', borderBottom: '1px solid rgba(0,0,0,0.06)', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={onClose} style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(0,0,0,0.08)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
          <ArrowLeft style={{ width: 16, height: 16 }} />
        </button>
        <p style={{ fontSize: 15, fontWeight: 700, flex: 1, margin: 0, color: '#1E0F00' }}>Thông báo</p>
      </div>

      {/* Body */}
      <div style={{ flex: 1 }}>
        {notif.image_url && (
          <img src={notif.image_url} alt="" style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', display: 'block' }} />
        )}
        <div style={{ padding: '20px 20px 0' }}>
          <p style={{ fontSize: 11, color: '#2E9E9A', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 8px' }}>SAYNAMA</p>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: '#1E0F00', margin: '0 0 10px', lineHeight: 1.3, fontFamily: 'var(--font-heading)' }}>{notif.title}</h2>
          <p style={{ fontSize: 12, color: '#B08D6A', margin: '0 0 16px' }}>{format(new Date(notif.created_date), 'HH:mm · dd/MM/yyyy')}</p>
          <div style={{ width: '100%', height: 1, background: 'rgba(0,0,0,0.08)', marginBottom: 16 }} />
          <p style={{ fontSize: 15, color: '#3D2010', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-wrap' }}>{notif.content}</p>
        </div>
        <div style={{ marginTop: 28, paddingBottom: 40, borderTop: '1px solid rgba(0,0,0,0.07)', paddingTop: 4 }}>
          <RelatedProducts onClose={onClose} />
        </div>
      </div>
    </div>
  );
}

export default function Notifications() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedOrderIsGift, setSelectedOrderIsGift] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);

  const { data: me } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });

  const { data: notifications = [], refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => base44.entities.Notification.list('-created_date', 50),
  });

  const unreadIds = notifications
    .filter((n) => !n.is_read_by?.includes(me?.id))
    .map((n) => n.id);

  const markAllRead = async () => {
    if (!me?.id || unreadIds.length === 0) return;
    await Promise.all(
      unreadIds.map((id) => {
        const notif = notifications.find((n) => n.id === id);
        return base44.entities.Notification.update(id, {
          is_read_by: [...(notif.is_read_by || []), me.id],
        });
      })
    );
    await refetch();
    queryClient.invalidateQueries({ queryKey: ['notifications-unread'] });
  };

  const markRead = async (notif) => {
    if (!me?.id || notif.is_read_by?.includes(me.id)) return;
    await base44.entities.Notification.update(notif.id, {
      is_read_by: [...(notif.is_read_by || []), me.id],
    });
    refetch();
    queryClient.invalidateQueries({ queryKey: ['notifications-unread'] });
  };

  const handleNotifClick = async (notif) => {
    await markRead(notif);

    if (notif.link_event_id) {
      navigate(`/events/${notif.link_event_id}`);
      return;
    }

    if (notif.link_order_id) {
      const order = await base44.entities.Order.get(notif.link_order_id);
      if (order) { setSelectedOrderIsGift(false); setSelectedOrder(order); return; }
    }

    if (notif.link_gift_order_id) {
      const order = await base44.entities.GiftOrder.get(notif.link_gift_order_id);
      if (order) { setSelectedOrderIsGift(true); setSelectedOrder(order); return; }
    }

    // Fallback: try to extract order_code from title and look up the order
    const codeMatch = notif.title?.match(/\b([A-Z0-9]{6,})\b/);
    if (codeMatch) {
      const code = codeMatch[1];
      const orders = await base44.entities.Order.filter({ order_code: code });
      if (orders[0]) { setSelectedOrderIsGift(false); setSelectedOrder(orders[0]); return; }
      const giftOrders = await base44.entities.GiftOrder.filter({ order_code: code });
      if (giftOrders[0]) { setSelectedOrderIsGift(true); setSelectedOrder(giftOrders[0]); return; }
    }

    setSelectedNotif(notif);
  };

  const getNotifIcon = (notif) => {
    if (notif.image_url) {
      return <img src={notif.image_url} alt="" style={{ width: 48, height: 48, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }} />;
    }
    if (notif.link_order_id || notif.link_gift_order_id) {
      return (
        <div style={{ width: 48, height: 48, borderRadius: 12, background: '#DEF6F5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Package style={{ width: 20, height: 20, color: '#2E9E9A' }} />
        </div>
      );
    }
    return (
      <div style={{ width: 48, height: 48, borderRadius: 12, background: '#F0F4FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Bell style={{ width: 20, height: 20, color: '#6B7280' }} />
      </div>
    );
  };

  return (
    <div style={{ background: '#DEF6F5', minHeight: '100vh', maxWidth: 480, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 16px 12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link to="/" style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', flexShrink: 0 }}>
            <ArrowLeft style={{ width: 16, height: 16, color: '#1E0F00' }} />
          </Link>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: '#1E0F00', margin: 0, fontFamily: 'var(--font-heading)' }}>Thông báo</h1>
        </div>
        {unreadIds.length > 0 && (
          <button onClick={markAllRead} style={{ fontSize: 12, color: '#2E9E9A', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
            <CheckCheck style={{ width: 14, height: 14 }} /> Đọc tất cả
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="Chưa có thông báo" description="Thông báo từ Saynama sẽ hiện ở đây" />
      ) : (
        <div style={{ padding: '0 12px', display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 100 }}>
          {notifications.map((notif) => {
            const isRead = notif.is_read_by?.includes(me?.id);
            const hasLink = notif.link_event_id || notif.link_order_id || notif.link_gift_order_id;
            return (
              <div
                key={notif.id}
                onClick={() => handleNotifClick(notif)}
                style={{
                  background: isRead ? '#ffffff' : '#f0fffe',
                  border: `1.5px solid ${isRead ? '#e5e7eb' : '#2E9E9A'}`,
                  borderRadius: 16,
                  padding: '12px 14px',
                  cursor: 'pointer',
                  transition: 'opacity 0.15s',
                  display: 'flex',
                  gap: 12,
                  alignItems: 'flex-start',
                }}
              >
                {getNotifIcon(notif)}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                    <p style={{ fontSize: 14, fontWeight: isRead ? 500 : 700, color: '#1E0F00', margin: 0, lineHeight: 1.35 }}>{notif.title}</p>
                    {!isRead && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#2E9E9A', flexShrink: 0, marginTop: 4 }} />}
                  </div>
                  <p style={{ fontSize: 12, color: '#9CA3AF', margin: '4px 0 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.5 }}>{notif.content}</p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
                    <p style={{ fontSize: 10, color: '#B08D6A', margin: 0 }}>{format(new Date(notif.created_date), 'dd/MM/yyyy HH:mm')}</p>
                    {(hasLink || true) && <span style={{ fontSize: 10, color: '#2E9E9A', fontWeight: 600 }}>Xem →</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedOrder && (
        <OrderDetailPage
          order={selectedOrder}
          isGift={selectedOrderIsGift}
          onClose={() => setSelectedOrder(null)}
        />
      )}

      {selectedNotif && (
        <NotifDetailPage notif={selectedNotif} onClose={() => setSelectedNotif(null)} />
      )}
    </div>
  );
}