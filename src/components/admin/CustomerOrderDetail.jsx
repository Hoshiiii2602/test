import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Package, Gift, Store } from 'lucide-react';

const STATUS_MAP = {
  waiting:   { label: 'Chờ lấy',        color: '#E8B84B', bg: '#FFF8E6' },
  ready:     { label: 'Sẵn sàng',        color: '#22c55e', bg: '#f0fdf4' },
  completed: { label: 'Hoàn thành',      color: '#888',    bg: '#f5f5f5' },
  expired:   { label: 'Hết hạn',         color: '#ef4444', bg: '#fef2f2' },
  pending:   { label: 'Chờ xử lý',       color: '#E8B84B', bg: '#FFF8E6' },
  preparing: { label: 'Đang chuẩn bị',   color: '#3b82f6', bg: '#eff6ff' },
  shipping:  { label: 'Đang giao',        color: '#8b5cf6', bg: '#f5f3ff' },
  delivered: { label: 'Đã giao',         color: '#22c55e', bg: '#f0fdf4' },
  cancelled: { label: 'Đã huỷ',          color: '#ef4444', bg: '#fef2f2' },
};

function StatusBadge({ status }) {
  const cfg = STATUS_MAP[status] || { label: status, color: '#888', bg: '#f5f5f5' };
  return (
    <span style={{ fontSize: 10, fontWeight: 700, color: cfg.color, background: cfg.bg, padding: '2px 8px', borderRadius: 20 }}>
      {cfg.label}
    </span>
  );
}

function OrderDetailCard({ order, type, onCompletePickup, completing }) {
  const [expanded, setExpanded] = useState(false);
  const code = type === 'pickup' ? order.pickup_code : order.order_code;

  return (
    <div style={{ background: 'white', borderRadius: 12, border: '1px solid #EDE4D8', marginBottom: 8, overflow: 'hidden' }}>
      {/* Header row - always visible */}
      <button
        onClick={() => setExpanded(v => !v)}
        style={{ width: '100%', padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#3D1C02' }}>#{code}</span>
          <StatusBadge status={order.status} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#C47A2B' }}>{(order.total || 0).toLocaleString()}đ</span>
          {expanded ? <ChevronUp size={14} color="#9C7A5A" /> : <ChevronDown size={14} color="#9C7A5A" />}
        </div>
      </button>

      {/* Expanded detail */}
      {expanded && (
        <div style={{ padding: '0 12px 12px', borderTop: '1px solid #F0E8DF' }}>
          {/* Type-specific info */}
          {type === 'pickup' && (
            <div style={{ marginTop: 8 }}>
              {order.store_name && <p style={{ fontSize: 11, color: '#9C7A5A', margin: '2px 0' }}>🏪 {order.store_name}</p>}
              {order.pickup_time && (
                <p style={{ fontSize: 11, color: '#9C7A5A', margin: '2px 0' }}>
                  🕐 {new Date(order.pickup_time).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </p>
              )}
              {order.notes && <p style={{ fontSize: 11, color: '#9C7A5A', margin: '2px 0' }}>📝 {order.notes}</p>}
            </div>
          )}
          {type === 'personal' && (
            <div style={{ marginTop: 8 }}>
              {order.shipping_address && <p style={{ fontSize: 11, color: '#9C7A5A', margin: '2px 0' }}>📦 {order.shipping_address}</p>}
              {order.customer_phone && <p style={{ fontSize: 11, color: '#9C7A5A', margin: '2px 0' }}>📞 {order.customer_phone}</p>}
            </div>
          )}
          {type === 'gift' && (
            <div style={{ marginTop: 8 }}>
              {order.recipient_name && <p style={{ fontSize: 11, color: '#9C7A5A', margin: '2px 0' }}>🎁 Người nhận: {order.recipient_name}</p>}
              {order.recipient_phone && <p style={{ fontSize: 11, color: '#9C7A5A', margin: '2px 0' }}>📞 {order.recipient_phone}</p>}
              {order.recipient_address && <p style={{ fontSize: 11, color: '#9C7A5A', margin: '2px 0' }}>📦 {order.recipient_address}</p>}
              {order.message && <p style={{ fontSize: 11, color: '#9C7A5A', margin: '4px 0', fontStyle: 'italic' }}>💬 "{order.message}"</p>}
              {order.song_title && <p style={{ fontSize: 11, color: '#9C7A5A', margin: '2px 0' }}>🎵 {order.song_title}</p>}
            </div>
          )}

          {/* Items */}
          <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #F5EDE4' }}>
            <p style={{ fontSize: 11, fontWeight: 600, color: '#3D1C02', marginBottom: 4 }}>Sản phẩm:</p>
            {(order.items || []).map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                <span style={{ fontSize: 11, color: '#555' }}>• {item.product_name} x{item.quantity}</span>
                <span style={{ fontSize: 11, color: '#888' }}>{(item.price * item.quantity).toLocaleString()}đ</span>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #F5EDE4' }}>
            {order.subtotal != null && order.subtotal !== order.total && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                <span style={{ fontSize: 11, color: '#888' }}>Tạm tính</span>
                <span style={{ fontSize: 11, color: '#888' }}>{(order.subtotal || 0).toLocaleString()}đ</span>
              </div>
            )}
            {order.shipping_fee > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                <span style={{ fontSize: 11, color: '#888' }}>Phí giao hàng</span>
                <span style={{ fontSize: 11, color: '#888' }}>{(order.shipping_fee || 0).toLocaleString()}đ</span>
              </div>
            )}
            {order.points_discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                <span style={{ fontSize: 11, color: '#22c55e' }}>Giảm điểm</span>
                <span style={{ fontSize: 11, color: '#22c55e' }}>-{(order.points_discount || 0).toLocaleString()}đ</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#3D1C02' }}>Tổng cộng</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#C47A2B' }}>{(order.total || 0).toLocaleString()}đ</span>
            </div>
          </div>

          {/* Payment */}
          <div style={{ marginTop: 6 }}>
            <span style={{ fontSize: 10, color: '#9C7A5A' }}>
              💳 {order.payment_method === 'cod' ? 'Thanh toán khi nhận' : order.payment_method === 'bank_transfer' ? 'Chuyển khoản' : order.payment_method === 'at_counter' ? 'Tại quầy' : order.payment_method}
            </span>
          </div>

          {/* Complete pickup button */}
          {type === 'pickup' && order.status === 'waiting' && (
            <button
              onClick={() => onCompletePickup(order)}
              disabled={completing}
              style={{ marginTop: 10, width: '100%', padding: '8px', background: '#22c55e', color: 'white', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              {completing ? '⏳ Đang xử lý...' : '✓ Xác nhận đã giao hàng'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

const TABS = [
  { key: 'personal', label: 'Mua cho họ', icon: Package, color: '#3b82f6' },
  { key: 'gift',     label: 'Tặng quà',   icon: Gift,    color: '#e879f9' },
  { key: 'pickup',   label: 'Tại quầy',   icon: Store,   color: '#C47A2B' },
];

export default function CustomerOrderDetail({ personalOrders, giftOrders, pickupOrders, onCompletePickup, completingOrderId }) {
  const [activeTab, setActiveTab] = useState('personal');

  const tabOrders = { personal: personalOrders, gift: giftOrders, pickup: pickupOrders };
  const currentOrders = tabOrders[activeTab] || [];

  return (
    <div>
      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
        {TABS.map(({ key, label, icon: Icon, color }) => {
          const count = (tabOrders[key] || []).length;
          const active = activeTab === key;
          return (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              style={{
                flex: 1, padding: '8px 4px', borderRadius: 10, border: active ? `1.5px solid ${color}` : '1.5px solid #EDD9C0',
                background: active ? `${color}15` : 'white', cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
              }}
            >
              <Icon size={14} color={active ? color : '#9C7A5A'} />
              <span style={{ fontSize: 10, fontWeight: 700, color: active ? color : '#9C7A5A', lineHeight: 1 }}>{label}</span>
              <span style={{ fontSize: 10, color: active ? color : '#9C7A5A', fontWeight: 600 }}>({count})</span>
            </button>
          );
        })}
      </div>

      {/* Orders list */}
      {currentOrders.length === 0 ? (
        <p style={{ fontSize: 12, color: '#9C7A5A', fontStyle: 'italic', padding: '12px 0', textAlign: 'center' }}>
          Không có đơn hàng nào
        </p>
      ) : (
        currentOrders.map(o => (
          <OrderDetailCard
            key={o.id}
            order={o}
            type={activeTab}
            onCompletePickup={onCompletePickup}
            completing={completingOrderId === o.id}
          />
        ))
      )}
    </div>
  );
}