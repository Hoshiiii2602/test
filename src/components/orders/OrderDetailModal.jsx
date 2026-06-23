import React, { useState } from 'react';
import { X, CheckCircle2, Clock, Truck, PackageCheck, PackageX, MapPin, Phone, User, CreditCard, ShoppingBag } from 'lucide-react';
import { format } from 'date-fns';
import OrderStatusBadge from '@/components/orders/OrderStatusBadge';
import GiftCardPrint from '@/components/orders/GiftCardPrint';
import GiftCardPreview from '@/components/checkout/GiftCardPreview';

const STEPS = [
  { key: 'pending',   label: 'Đặt hàng thành công',  icon: CheckCircle2,  color: '#2E9E9A' },
  { key: 'preparing', label: 'Đang chuẩn bị hàng',   icon: Clock,         color: '#F59E0B' },
  { key: 'shipping',  label: 'Chờ vận chuyển',        icon: Truck,         color: '#6366F1' },
  { key: 'delivered', label: 'Đã nhận hàng',          icon: PackageCheck,  color: '#10B981' },
];

function maskPhone(phone) {
  if (!phone) return '';
  const str = String(phone);
  if (str.length <= 4) return str;
  return str.slice(0, 3) + '****' + str.slice(-3);
}

function InfoRow({ label, value, mono }) {
  if (!value) return null;
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', paddingBlock: 5, borderBottom: '1px solid #f3f4f6' }}>
      <span style={{ fontSize: 12, color: '#9CA3AF', flexShrink: 0, minWidth: 100 }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 600, color: '#1E0F00', flex: 1, textAlign: 'right', fontFamily: mono ? 'monospace' : undefined, wordBreak: 'break-word' }}>{value}</span>
    </div>
  );
}

function Timeline({ order }) {
  const currentIdx = STEPS.findIndex(s => s.key === order.status);
  const isCancelled = order.status === 'cancelled';

  const getTimestamp = (statusKey) => {
    const h = (order.status_history || []).find(h => h.status === statusKey);
    if (h?.timestamp) return format(new Date(h.timestamp), 'HH:mm · dd/MM/yyyy');
    if (statusKey === 'pending' && order.created_date) return format(new Date(order.created_date), 'HH:mm · dd/MM/yyyy');
    return null;
  };

  if (isCancelled) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 0', color: '#EF4444' }}>
        <PackageX style={{ width: 20, height: 20 }} />
        <span style={{ fontSize: 13, fontWeight: 700 }}>Đơn hàng đã bị hủy</span>
        {order.created_date && (
          <span style={{ fontSize: 11, color: '#9CA3AF', marginLeft: 'auto' }}>
            {format(new Date(order.created_date), 'dd/MM/yyyy')}
          </span>
        )}
      </div>
    );
  }

  return (
    <div style={{ padding: '4px 0' }}>
      {STEPS.map((step, i) => {
        const done = i <= currentIdx;
        const active = i === currentIdx;
        const Icon = step.icon;
        const ts = getTimestamp(step.key);
        return (
          <div key={step.key} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', position: 'relative' }}>
            {/* Line connector */}
            {i < STEPS.length - 1 && (
              <div style={{
                position: 'absolute', left: 15, top: 30, width: 2, height: 28,
                background: done && i < currentIdx ? step.color : '#E5E7EB',
              }} />
            )}
            {/* Icon */}
            <div style={{
              width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
              background: done ? step.color : '#F3F4F6',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: active ? `0 0 0 4px ${step.color}30` : 'none',
              transition: 'all 0.2s',
            }}>
              <Icon style={{ width: 14, height: 14, color: done ? '#fff' : '#D1D5DB' }} />
            </div>
            {/* Label + time */}
            <div style={{ flex: 1, paddingBottom: 20 }}>
              <p style={{ fontSize: 13, fontWeight: active ? 700 : done ? 600 : 400, color: done ? '#1E0F00' : '#9CA3AF', margin: 0 }}>
                {step.label}
              </p>
              {ts && <p style={{ fontSize: 11, color: '#9CA3AF', margin: '2px 0 0' }}>{ts}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function OrderDetailModal({ order, isGift, onClose }) {
  const [printOpen, setPrintOpen] = useState(false);
  if (!order) return null;

  const showGiftCard = isGift || order.order_type === 'gift' || order.include_card;
  const shippingFee = order.shipping_fee ?? 30000;
  const isGiftOrder = isGift || order.order_type === 'gift';

  return (
    <>
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 200 }} onClick={onClose} />
      <div style={{
        position: 'fixed', insetInline: 0, bottom: 0, zIndex: 201,
        maxWidth: 480, margin: '0 auto',
        borderRadius: '24px 24px 0 0',
        background: '#FAFAFA',
        overflowY: 'auto', maxHeight: '92vh',
      }}>

        {/* Header */}
        <div style={{
          position: 'sticky', top: 0, zIndex: 10, background: '#FAFAFA',
          borderBottom: '1px solid #E5E7EB',
          padding: '16px 20px 12px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div>
            <p style={{ fontSize: 11, color: '#9CA3AF', margin: '0 0 2px', textTransform: 'uppercase', letterSpacing: 1 }}>Chi tiết đơn hàng</p>
            <p style={{ fontSize: 16, fontWeight: 800, color: '#1E0F00', margin: 0, fontFamily: 'monospace', letterSpacing: 1 }}>#{order.order_code}</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <OrderStatusBadge status={order.status || 'pending'} />
            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
              <X style={{ width: 20, height: 20, color: '#6B7280' }} />
            </button>
          </div>
        </div>

        <div style={{ padding: '16px 20px 40px', display: 'flex', flexDirection: 'column', gap: 12 }}>

          {/* Trạng thái timeline */}
          <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #E5E7EB', padding: '14px 16px' }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: 1 }}>Trạng thái đơn hàng</p>
            <Timeline order={order} />
          </div>

          {/* Thông tin người nhận */}
          <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #E5E7EB', padding: '14px 16px' }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: 1 }}>
              {isGiftOrder ? 'Thông tin tặng quà' : 'Thông tin giao hàng'}
            </p>
            {isGiftOrder ? (
              <>
                <InfoRow label="Người gửi" value={order.sender_name || order.customer_name} />
                <InfoRow label="Người nhận" value={order.recipient_name} />
                <InfoRow label="SĐT người nhận" value={maskPhone(order.recipient_phone)} />
                <InfoRow label="Địa chỉ" value={order.recipient_address} />
                {order.gift_message && <InfoRow label="Lời nhắn" value={order.gift_message} />}
              </>
            ) : (
              <>
                <InfoRow label="Người nhận" value={order.customer_name} />
                <InfoRow label="SĐT" value={maskPhone(order.customer_phone)} />
                <InfoRow label="Địa chỉ giao hàng" value={order.shipping_address} />
              </>
            )}
          </div>

          {/* Sản phẩm */}
          <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #E5E7EB', padding: '14px 16px' }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: 1 }}>Sản phẩm đã đặt</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(order.items || []).map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, color: '#1E0F00', margin: 0 }}>{item.product_name}</p>
                    <p style={{ fontSize: 11, color: '#9CA3AF', margin: '2px 0 0' }}>{(item.price || 0).toLocaleString()}đ × {item.quantity}</p>
                  </div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#C47A2B', margin: 0, flexShrink: 0 }}>
                    {((item.price || 0) * (item.quantity || 1)).toLocaleString()}đ
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Thiệp quà tặng */}
          {showGiftCard && (
            <div style={{ borderRadius: 16, border: '1.5px solid #C47A2B', background: '#FDF6EC', padding: '14px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: '#3D1C02', margin: 0, textTransform: 'uppercase', letterSpacing: 1 }}>Thiệp quà tặng</p>
                <button
                  onClick={() => setPrintOpen(true)}
                  style={{ fontSize: 11, fontWeight: 700, padding: '5px 12px', borderRadius: 99, background: '#3D1C02', color: '#E8B84B', border: 'none', cursor: 'pointer' }}
                >
                  Tải thiệp
                </button>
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
            <p style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: 1 }}>Tóm tắt thanh toán</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <InfoRow label="Tạm tính" value={`${(order.subtotal || 0).toLocaleString()}đ`} />
              <InfoRow label="Phí vận chuyển" value={`${shippingFee.toLocaleString()}đ`} />
              {(order.points_discount > 0) && (
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', paddingBlock: 5, borderBottom: '1px solid #f3f4f6' }}>
                  <span style={{ fontSize: 12, color: '#10B981', flexShrink: 0, minWidth: 100 }}>Giảm từ điểm</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#10B981', flex: 1, textAlign: 'right' }}>−{(order.points_discount).toLocaleString()}đ</span>
                </div>
              )}
              {(order.discount_amount > 0) && (
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', paddingBlock: 5, borderBottom: '1px solid #f3f4f6' }}>
                  <span style={{ fontSize: 12, color: '#10B981', flexShrink: 0, minWidth: 100 }}>Mã giảm giá</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#10B981', flex: 1, textAlign: 'right' }}>−{(order.discount_amount).toLocaleString()}đ</span>
                </div>
              )}
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', paddingTop: 8, marginTop: 4, borderTop: '2px solid #E5E7EB' }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#1E0F00', flexShrink: 0, minWidth: 100 }}>Tổng cộng</span>
                <span style={{ fontSize: 15, fontWeight: 800, color: '#C47A2B', flex: 1, textAlign: 'right' }}>{(order.total || 0).toLocaleString()}đ</span>
              </div>
            </div>
            <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: 8, background: '#F3F4F6', display: 'flex', alignItems: 'center', gap: 6 }}>
              <CreditCard style={{ width: 14, height: 14, color: '#6B7280' }} />
              <span style={{ fontSize: 12, color: '#6B7280' }}>
                {order.payment_method === 'cod' ? 'Thanh toán khi nhận hàng (COD)' : 'Chuyển khoản ngân hàng'}
              </span>
            </div>
          </div>

          {/* Ngày đặt */}
          {order.created_date && (
            <p style={{ fontSize: 11, color: '#9CA3AF', textAlign: 'center', margin: 0 }}>
              Đặt lúc {format(new Date(order.created_date), 'HH:mm · dd/MM/yyyy')}
            </p>
          )}
        </div>
      </div>

      {printOpen && <GiftCardPrint order={order} onClose={() => setPrintOpen(false)} />}
    </>
  );
}