import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Camera, Check, ChevronLeft, Store, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { calculateTier } from '@/lib/tierUtils';
import CustomerOrderDetail from '@/components/admin/CustomerOrderDetail';

const SCANNER_ID = 'html5-qr-scanner';
const TIER_LABELS = { dong: '🥉 Đồng', bac: '🥈 Bạc', vang: '🥇 Vàng', kim_cuong: '💎 Kim Cương' };

function QRScanner({ onResult, scanning }) {
  const [error, setError] = useState(null);
  const calledRef = useRef(false);
  const scannerRef = useRef(null);

  useEffect(() => {
    calledRef.current = false;
    let stopped = false;

    // Small delay to ensure the DOM element is ready after Dialog animation
    const timer = setTimeout(() => {
      const scanner = new Html5Qrcode(SCANNER_ID);
      scannerRef.current = scanner;
      scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          if (calledRef.current || stopped) return;
          calledRef.current = true;
          scanner.stop().catch(() => {}).finally(() => onResult(decodedText));
        },
        () => {}
      ).catch(() => setError('Không thể mở camera. Vui lòng cấp quyền camera và thử lại.'));
    }, 300);

    return () => {
      stopped = true;
      clearTimeout(timer);
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  return (
    <div>
      <div id={SCANNER_ID} style={{ width: '100%', borderRadius: 12, overflow: 'hidden' }} />
      {error && <p className="text-sm text-red-500 text-center mt-3">{error}</p>}
      {scanning
        ? <p className="text-xs text-center mt-3 font-semibold" style={{ color: '#E8B84B' }}>⏳ Đang xử lý mã QR...</p>
        : <p className="text-xs text-center text-muted-foreground mt-3">Đưa mã QR của khách vào khung để quét tự động</p>
      }
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    waiting: { label: 'Chờ lấy', color: '#E8B84B', bg: '#FFF8E6' },
    ready: { label: 'Sẵn sàng', color: '#22c55e', bg: '#f0fdf4' },
    completed: { label: 'Hoàn thành', color: '#888', bg: '#f5f5f5' },
    pending: { label: 'Chờ xử lý', color: '#E8B84B', bg: '#FFF8E6' },
    preparing: { label: 'Đang chuẩn bị', color: '#3b82f6', bg: '#eff6ff' },
    shipping: { label: 'Đang giao', color: '#8b5cf6', bg: '#f5f3ff' },
    delivered: { label: 'Đã giao', color: '#22c55e', bg: '#f0fdf4' },
    cancelled: { label: 'Đã huỷ', color: '#ef4444', bg: '#fef2f2' },
  };
  const cfg = map[status] || { label: status, color: '#888', bg: '#f5f5f5' };
  return (
    <span style={{ fontSize: 10, fontWeight: 700, color: cfg.color, background: cfg.bg, padding: '2px 8px', borderRadius: 20 }}>
      {cfg.label}
    </span>
  );
}

function OrderCard({ order, type, onComplete, completing }) {
  const isPickup = type === 'pickup';
  const isShipping = type === 'shipping';
  return (
    <div style={{ background: 'white', borderRadius: 12, padding: 12, border: '1px solid #EDE4D8', marginBottom: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {isPickup ? <Store size={13} color="#ffffff" /> : <Truck size={13} color="#3b82f6" />}
          <span style={{ fontSize: 12, fontWeight: 700, color: '#2E9E9A' }}>
            {isPickup ? order.pickup_code : order.order_code}
          </span>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {isPickup && order.store_name && (
        <p style={{ fontSize: 11, color: '#9C7A5A', margin: '0 0 4px' }}>🏪 {order.store_name}</p>
      )}
      {isPickup && order.pickup_time && (
        <p style={{ fontSize: 11, color: '#9C7A5A', margin: '0 0 4px' }}>
          🕐 {new Date(order.pickup_time).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
        </p>
      )}
      {isShipping && (order.shipping_address || order.recipient_address) && (
        <p style={{ fontSize: 11, color: '#9C7A5A', margin: '0 0 4px' }}>
          📦 {order.recipient_name || order.customer_name} · {order.shipping_address || order.recipient_address}
        </p>
      )}

      <div style={{ borderTop: '1px solid #F0E8DF', marginTop: 6, paddingTop: 6 }}>
        {(order.items || []).map((item, i) => (
          <p key={i} style={{ fontSize: 11, color: '#555', margin: '1px 0' }}>• {item.product_name} x{item.quantity}</p>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#2E9E9A' }}>{(order.total || 0).toLocaleString()}đ</span>
        {isPickup && order.status === 'waiting' && (
          <button
            onClick={() => onComplete(order)}
            disabled={completing}
            style={{ padding: '4px 12px', background: '#22c55e', color: 'white', border: 'none', borderRadius: 8, fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
          >
            {completing ? '⏳...' : '✓ Đã giao'}
          </button>
        )}
      </div>
    </div>
  );
}

export default function AdminQRScanner() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState('scan');
  const [foundUser, setFoundUser] = useState(null);
  const [pickupOrders, setPickupOrders] = useState([]);
  const [personalOrders, setPersonalOrders] = useState([]);
  const [giftOrders, setGiftOrders] = useState([]);
  const [points, setPoints] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [completingOrderId, setCompletingOrderId] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState(null);

  const reset = () => {
    setStep('scan');
    setFoundUser(null);
    setPoints('');
    setPickupOrders([]);
    setPersonalOrders([]);
    setGiftOrders([]);
    setScanError(null);
    setScanning(false);
  };

  const handleScan = async (rawValue) => {
    setScanning(true);
    setScanError(null);
    try {
      const res = await base44.functions.invoke('lookupCustomerByQR', { qr_value: rawValue });
      const { customer, pickupOrders: pickup, personalOrders: personal, giftOrders: gifts } = res.data;
      setFoundUser(customer);
      setPickupOrders(pickup || []);
      setPersonalOrders(personal || []);
      setGiftOrders(gifts || []);
      setStep('detail');
    } catch (err) {
      const msg = err?.response?.data?.error || err?.message || 'Vui lòng thử lại';
      setScanError(msg);
    } finally {
      setScanning(false);
    }
  };

  const handleCompletePickup = async (order) => {
    setCompletingOrderId(order.id);
    await base44.entities.PickupOrder.update(order.id, { status: 'completed' });
    setPickupOrders(prev => prev.filter(o => o.id !== order.id));

    if (order.total && foundUser) {
      const pts = Math.floor(order.total / 10000);
      if (pts > 0) {
        const newPoints = (foundUser.points || 0) + pts;
        const newTotalEarned = (foundUser.total_points_earned || 0) + pts;
        const newTier = calculateTier(newTotalEarned);
        await Promise.all([
          base44.entities.Transaction.create({ user_id: foundUser.id, type: 'earn', points: pts, description: `Đơn đặt trước ${order.pickup_code}`, balance_after: newPoints }),
          base44.entities.User.update(foundUser.id, { points: newPoints, total_points_earned: newTotalEarned, tier: newTier }),
        ]);
        setFoundUser(u => ({ ...u, points: newPoints }));
        toast.success(`✓ Đã giao · +${pts} điểm cho ${foundUser.full_name}`);
      } else {
        toast.success('✓ Đã xác nhận giao hàng');
      }
    } else {
      toast.success('✓ Đã xác nhận giao hàng');
    }
    setCompletingOrderId(null);
  };

  const handleAddPoints = async () => {
    const pts = parseInt(points);
    if (!foundUser || !pts || pts <= 0) return;
    setSubmitting(true);
    const newPoints = (foundUser.points || 0) + pts;
    const newTotalEarned = (foundUser.total_points_earned || 0) + pts;
    const newTier = calculateTier(newTotalEarned);
    await Promise.all([
      base44.entities.Transaction.create({ user_id: foundUser.id, type: 'earn', points: pts, description: 'Cộng điểm thủ công tại cửa hàng', balance_after: newPoints }),
      base44.entities.User.update(foundUser.id, { points: newPoints, total_points_earned: newTotalEarned, tier: newTier }),
      base44.entities.Notification.create({ title: '🌟 Tích điểm thành công!', content: `Bạn được cộng ${pts} điểm tại cửa hàng! Số dư: ${newPoints} điểm.` }),
    ]);
    setFoundUser(u => ({ ...u, points: newPoints }));
    toast.success(`Đã cộng ${pts} điểm cho ${foundUser.full_name} ✓`);
    setPoints('');
    setSubmitting(false);
  };

  const tier = foundUser ? calculateTier(foundUser.total_points_earned || 0) : null;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center justify-center gap-2 h-12 rounded-xl font-semibold text-sm mb-4"
        style={{ background: '#ffffff', color: '#2E9E9A' }}
      >
        <Camera className="w-5 h-5" />
        📷 Quét mã khách hàng
      </button>

      <Dialog open={open} onOpenChange={v => { if (!v) { setOpen(false); reset(); } }}>
        <DialogContent className="max-w-sm rounded-2xl p-0 overflow-hidden max-h-[90vh] flex flex-col">
          <DialogHeader className="px-4 pt-4 pb-3 border-b border-[#EDD9C0] flex-shrink-0">
            <div className="flex items-center gap-2">
              {step === 'detail' && (
                <button onClick={reset} className="p-1 rounded-lg hover:bg-muted">
                  <ChevronLeft size={18} />
                </button>
              )}
              <DialogTitle className="font-heading text-base">
                {step === 'scan' ? 'Quét mã khách hàng' : 'Thông tin khách hàng'}
              </DialogTitle>
            </div>
          </DialogHeader>

          {/* SCAN STEP — always mounted to avoid html5-qrcode DOM crash */}
          <div style={{ display: step === 'scan' ? 'block' : 'none' }} className="p-4">
            <QRScanner key="scanner" onResult={handleScan} scanning={scanning} />
            {scanError && (
              <div className="mt-3 p-3 rounded-xl text-sm font-medium text-center" style={{ background: '#FEE2E2', color: '#DC2626' }}>
                ❌ Lỗi: {scanError}
              </div>
            )}
          </div>

          {/* DETAIL STEP — show loading if foundUser not yet set */}
          {step === 'detail' && !foundUser && (
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center text-muted-foreground text-sm">⏳ Đang tải thông tin khách hàng...</div>
            </div>
          )}

          {step === 'detail' && foundUser && (
            <div className="overflow-y-auto flex-1 p-4 space-y-4">
              <div style={{ background: 'linear-gradient(135deg, #2E9E9A, #6B3A1F)', borderRadius: 16, padding: '16px', color: 'white' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 50, height: 50, borderRadius: '50%', background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, color: '#2E9E9A', flexShrink: 0, overflow: 'hidden' }}>
                    {foundUser.avatar_url
                      ? <img src={foundUser.avatar_url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                      : (foundUser.full_name || '?')[0].toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 700, fontSize: 16, margin: 0 }}>{foundUser.full_name}</p>
                    <p style={{ fontSize: 11, opacity: 0.75, margin: '2px 0 0' }}>{foundUser.email}</p>
                    <p style={{ fontSize: 12, margin: '4px 0 0', color: '#E8B84B', fontWeight: 700 }}>
                      {TIER_LABELS[tier] || tier} · ⭐ {(foundUser.points || 0).toLocaleString()} điểm
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#2E9E9A', marginBottom: 10 }}>📋 Đơn hàng</p>
                <CustomerOrderDetail
                  personalOrders={personalOrders}
                  giftOrders={giftOrders}
                  pickupOrders={pickupOrders}
                  onCompletePickup={handleCompletePickup}
                  completingOrderId={completingOrderId}
                />
              </div>

              <div style={{ background: '#FDF6EC', borderRadius: 12, padding: 14, border: '1px solid #EDD9C0' }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#2E9E9A', marginBottom: 10 }}>⭐ Cộng điểm thủ công</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Input
                    type="number"
                    placeholder="Số điểm muốn cộng"
                    value={points}
                    onChange={e => setPoints(e.target.value)}
                    className="rounded-xl flex-1"
                    style={{ fontSize: 14 }}
                  />
                  <Button
                    onClick={handleAddPoints}
                    disabled={submitting || !points || parseInt(points) <= 0}
                    className="rounded-xl px-4 flex-shrink-0"
                    style={{ background: '#22c55e', color: 'white' }}
                  >
                    <Check size={16} />
                    {submitting ? '...' : 'Cộng'}
                  </Button>
                </div>
              </div>

              <Button variant="outline" onClick={reset} className="w-full rounded-xl gap-2">
                <Camera size={15} /> Quét mã khác
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}