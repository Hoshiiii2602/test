import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Minus } from 'lucide-react';

function genPickupCode() {
  return 'PU-' + Math.floor(1000 + Math.random() * 9000);
}



const todayStr = () => new Date().toISOString().split('T')[0];
const maxDateStr = () => {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().split('T')[0];
};

export default function PickupOrderTab() {
  const [selectedStore, setSelectedStore] = useState('');
  const [pickupDate, setPickupDate] = useState(todayStr());
  const [pickupTime, setPickupTime] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('at_counter');
  const [orderItems, setOrderItems] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const { data: me } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  const { data: stores = [] } = useQuery({
    queryKey: ['store-locations-active'],
    queryFn: () => base44.entities.StoreLocation.filter({ is_active: true }),
  });
  const { data: products = [] } = useQuery({
    queryKey: ['products-active'],
    queryFn: () => base44.entities.Product.filter({ is_active: true }),
  });

  const subtotal = orderItems.reduce((s, i) => s + i.product.price * i.qty, 0);

  const updateQty = (product, delta) => {
    setOrderItems(prev => {
      const existing = prev.find(i => i.product.id === product.id);
      if (!existing && delta > 0) return [...prev, { product, qty: 1 }];
      if (!existing) return prev;
      const newQty = existing.qty + delta;
      if (newQty <= 0) return prev.filter(i => i.product.id !== product.id);
      return prev.map(i => i.product.id === product.id ? { ...i, qty: newQty } : i);
    });
  };

  const getQty = (productId) => orderItems.find(i => i.product.id === productId)?.qty || 0;

  const handleSubmit = async () => {
    if (!selectedStore) { toast.error('⚠️ Vui lòng chọn cửa hàng muốn đến lấy'); return; }
    if (!pickupDate) { toast.error('⚠️ Vui lòng chọn ngày đến lấy'); return; }
    if (!pickupTime) { toast.error('⚠️ Vui lòng nhập giờ đến lấy — ví dụ: 14:30'); return; }
    // Validate time format HH:MM
    if (!/^\d{2}:\d{2}$/.test(pickupTime)) { toast.error('⚠️ Giờ không hợp lệ. Vui lòng nhập theo định dạng HH:MM (ví dụ: 14:30)'); return; }
    const [ph, pm] = pickupTime.split(':').map(Number);
    if (ph < 0 || ph > 23 || pm < 0 || pm > 59) { toast.error('⚠️ Giờ không hợp lệ. Vui lòng nhập giờ từ 00:00 đến 23:59'); return; }
    if (orderItems.length === 0) { toast.error('⚠️ Bạn chưa chọn sản phẩm nào. Vui lòng chọn ít nhất 1 sản phẩm'); return; }

    const store = stores.find(s => s.id === selectedStore);
    const pickupDateTime = new Date(`${pickupDate}T${String(ph).padStart(2,'0')}:${String(pm).padStart(2,'0')}:00`);

    const code = genPickupCode();
    setSubmitting(true);

    const order = await base44.entities.PickupOrder.create({
      pickup_code: code,
      customer_id: me.id,
      customer_name: me.full_name,
      customer_phone: me.phone || '',
      store_id: selectedStore,
      store_name: store?.name || '',
      items: orderItems.map(i => ({ product_id: i.product.id, product_name: i.product.name, price: i.product.price, quantity: i.qty })),
      subtotal,
      total: subtotal,
      pickup_time: pickupDateTime.toISOString(),
      notes,
      payment_method: paymentMethod,
      payment_status: paymentMethod === 'online' ? 'paid' : 'pending',
      status: 'waiting',
    });

    setConfirmedOrder({
      ...order,
      pickup_code: code,
      store_name: store?.name || '',
      pickup_time: pickupDateTime,
      pickup_date_label: pickupDate === todayStr() ? 'Hôm nay' : pickupDate,
      pickup_time_label: `${String(ph).padStart(2,'0')}:${String(pm).padStart(2,'0')}`,
      items_data: orderItems.map(i => ({ name: i.product.name, quantity: i.qty })),
      customer_id: me.id,
    });
    setSubmitting(false);
    toast.success('Đặt trước thành công!');
  };

  if (confirmedOrder) {
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=3D1C02&bgcolor=FFFFFF&qzone=2&data=SAYNAMA-USER-${confirmedOrder.customer_id}`;
    return (
      <div style={{ textAlign: 'center', padding: '20px 0' }}>
        <div style={{ fontSize: 40, marginBottom: 8 }}>✅</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: '#3D1C02', marginBottom: 4 }}>Đặt trước thành công!</div>
        <div style={{ fontSize: 13, color: '#888', marginBottom: 20 }}>Đến quầy đưa mã QR tích điểm để nhận hàng</div>

        <div style={{ background: 'white', borderRadius: 16, padding: 20, margin: '0 4px', boxShadow: '0 4px 20px rgba(61,28,2,0.1)', marginBottom: 16 }}>
          <div style={{ fontSize: 12, color: '#C47A2B', marginBottom: 12, fontWeight: 600 }}>🔍 Mã QR nhận hàng của bạn</div>
          <img src={qrUrl} alt="QR Code" style={{ width: 200, height: 200, display: 'block', margin: '0 auto' }} />
          <div style={{ fontSize: 11, color: '#888', marginTop: 12 }}>Đây là mã QR tích điểm của bạn</div>
          <div style={{ fontSize: 12, color: '#3D1C02', fontWeight: 600, marginTop: 4 }}>Đưa mã này cho nhân viên khi đến lấy hàng</div>
        </div>

        <div style={{ margin: '0 4px 16px', background: '#FDF6EC', borderRadius: 12, padding: 14, textAlign: 'left' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#3D1C02', marginBottom: 8 }}>📋 Thông tin đơn đặt trước</div>
          <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>🏪 {confirmedOrder.store_name}</div>
          <div style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>🕐 {confirmedOrder.pickup_date_label} lúc {confirmedOrder.pickup_time_label}</div>
          {confirmedOrder.items_data.map((item, i) => (
            <div key={i} style={{ fontSize: 12, color: '#666' }}>• {item.name} x{item.quantity}</div>
          ))}
          <div style={{ fontSize: 13, fontWeight: 700, color: '#C47A2B', marginTop: 8, paddingTop: 8, borderTop: '1px solid #EDE4D8' }}>
            Tổng: {subtotal.toLocaleString()}đ
          </div>
        </div>

        <button
          onClick={() => { setConfirmedOrder(null); setOrderItems([]); setNotes(''); setPickupTime(''); }}
          style={{ background: '#3D1C02', color: '#E8B84B', border: 'none', borderRadius: 12, padding: '12px 32px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
        >
          Đặt thêm
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-6">
      {/* Intro */}
     <div style={{ background: 'linear-gradient(135deg, #2E9E9A, #b2f7f4ff)', borderRadius: 16, padding: '14px 16px', color: 'white' }}>
  <p style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>📋 Đặt trước tại quầy</p>
  <p style={{ fontSize: 12, opacity: 0.8 }}>Đặt hàng trước, đến lấy ngay — không cần chờ đợi!</p>
</div>

      {/* Store */}
      <div>
        <label className="text-xs font-semibold mb-1 block" style={{ color: '#3D1C02' }}>🏪 Chọn cửa hàng</label>
        <Select value={selectedStore} onValueChange={setSelectedStore}>
          <SelectTrigger className="rounded-xl"><SelectValue placeholder="Chọn chi nhánh..." /></SelectTrigger>
          <SelectContent>
            {stores.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Date picker */}
        <div>
  <label style={{ fontSize: 13, fontWeight: 600, color: '#3D1C02', display: 'block', marginBottom: 6 }}>📅 Chọn ngày đến lấy</label>
  <input
    type="date"
    value={pickupDate}
    min={todayStr()}
    onChange={e => setPickupDate(e.target.value)}
    style={{ width: '100%', padding: '12px 14px', border: '1.5px solid #ffffff', borderRadius: 10, fontSize: 14, color: '#3D1C02', boxSizing: 'border-box', background: 'white' }}
  />
</div>

      {/* Time input */}
      <div>
        <label style={{ fontSize: 13, fontWeight: 600, color: '#3D1C02', display: 'block', marginBottom: 6 }}>🕐 Giờ đến lấy</label>
        <input
          type="time"
          value={pickupTime}
          onChange={e => setPickupTime(e.target.value)}
          style={{ width: '100%', padding: '12px 14px', border: `1.5px solid ${pickupTime ? '#2E9E9A' : '#E8D5C0'}`, borderRadius: 10, fontSize: 15, color: '#3D1C02', boxSizing: 'border-box', background: 'white', outline: 'none' }}
        />
        <p style={{ fontSize: 11, color: '#9C7A5A', marginTop: 4 }}>Nhập giờ bạn muốn đến lấy — ví dụ: 14:30</p>
      </div>

      {/* Product picker */}
        <div>
        <label className="text-xs font-semibold mb-2 block" style={{ color: '#3D1C02' }}>🛍️ Chọn sản phẩm</label>
        <div className="space-y-2">
          {products.filter(p => p.status !== 'hidden').map(p => {
            const qty = getQty(p.id);
            return (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'white', borderRadius: 12, padding: '8px 12px', border: qty > 0 ? '1.5px solid #2E9E9A' : '1px solid #2E9E9A' }}>
                <div style={{ width: 40, height: 40, borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}>
                  {p.image_url ? <img src={p.image_url} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', background: '#F0E4D0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🍫</div>}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.3, color: '#2E9E9A' }}>{p.name}</p>
                  <p style={{ fontSize: 11, color: '#2E9E9A', fontWeight: 700 }}>{Number(p.price).toLocaleString()}đ</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  {qty > 0 && (
                    <>
                      {/* ĐÃ SỬA: Nút trừ nền xanh #2E9E9A, bỏ border ngoài nếu muốn giống nút cộng */}
                      <button onClick={() => updateQty(p, -1)} style={{ width: 26, height: 26, borderRadius: '50%', border: 'none', background: '#2E9E9A', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {/* ĐÃ SỬA: Icon dấu trừ đổi thành màu trắng #ffffff */}
                        <Minus className="w-3 h-3" style={{ color: '#ffffff' }} />
                      </button>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#2E9E9A', minWidth: 16, textAlign: 'center' }}>{qty}</span>
                    </>
                  )}
                  <button
                    onClick={() => updateQty(p, 1)}
                    disabled={p.status === 'out_of_stock'}
                    style={{ width: 26, height: 26, borderRadius: '50%', background: '#2E9E9A', border: 'none', cursor: p.status === 'out_of_stock' ? 'not-allowed' : 'pointer', opacity: p.status === 'out_of_stock' ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Plus className="w-3 h-3" style={{ color: '#ffffff' }} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* Notes */}
      <div>
        <label className="text-xs font-semibold mb-1 block" style={{ color: '#3D1C02' }}>📝 Ghi chú <span style={{ fontWeight: 400, color: '#2E9E9A' }}>(tuỳ chọn)</span></label>
        <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Ví dụ: gói quà, không đường, riêng hộp..." className="rounded-xl resize-none h-16" />
      </div>

      {/* Payment */}
      <div>
  <label className="text-xs font-semibold mb-2 block" style={{ color: '#3D1C02' }}>💳 Thanh toán</label>
  <div className="space-y-2">
    {[
      { value: 'at_counter', label: 'Thanh toán tại quầy khi đến', emoji: '🏪' },
      { value: 'online', label: 'Thanh toán online ngay', emoji: '💳' },
    ].map(opt => (
      <button key={opt.value} onClick={() => setPaymentMethod(opt.value)}
        style={{ width: '100%', padding: '10px 14px', borderRadius: 12, textAlign: 'left', cursor: 'pointer', border: paymentMethod === opt.value ? '2px solid #ffffff' : '1.5px solid #2E9E9A', background: paymentMethod === opt.value ? '#2E9E9A' : 'white', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${paymentMethod === opt.value ? '#ffffff' : '#2E9E9A'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          {paymentMethod === opt.value && <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ffffff' }} />}
        </div>
        <span style={{ fontSize: 13 }}>{opt.emoji}</span>
        
        {/* ĐÃ SỬA: Thêm điều kiện thay đổi màu chữ và độ đậm ở đây */}
        <span style={{ 
          fontSize: 13, 
          fontWeight: 'bold', // Luôn in đậm theo ý bạn (hoặc đổi thành paymentMethod === opt.value ? 'bold' : 500 nếu chỉ muốn đậm khi chọn)
          color: paymentMethod === opt.value ? '#ffffff' : '#3D1C02' // Khi chọn thì chữ màu trắng, ngược lại là màu nâu cũ
        }}>
          {opt.label}
        </span>
      </button>
    ))}
  </div>
</div>

      {orderItems.length > 0 && (
        <div style={{ background: 'var(--t-btn-primary-bg,#3D1C02)', borderRadius: 12, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'var(--t-btn-primary-text,#E8B84B)', fontSize: 13 }}>Tổng: <strong>{subtotal.toLocaleString()}đ</strong></span>
          <span style={{ color: '#ffffff', fontSize: 11 }}>{orderItems.reduce((s, i) => s + i.qty, 0)} sản phẩm</span>
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={submitting}
        style={{ width: '100%', height: 48, borderRadius: 14, background: 'var(--t-btn-primary-bg,#3D1C02)', color: 'var(--t-btn-primary-text,#E8B84B)', border: 'none', fontSize: 15, fontWeight: 700, cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1 }}
      >
        {submitting ? 'Đang đặt...' : '📋 Đặt trước ngay'}
      </button>
    </div>
  );
}