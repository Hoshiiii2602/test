import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { X, CheckCircle2, ChevronDown, ChevronUp, Plus, Minus } from 'lucide-react';
import OrderItemsSummary from '@/components/product/OrderItemsSummary';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { useCart } from '@/lib/CartContext';
import { useNavigate } from 'react-router-dom';
import AddressPicker from '@/components/shared/AddressPicker';

const SHIPPING_FEE = 30000;
const POINTS_PER_UNIT = 100;
const VND_PER_UNIT = 10000;

function genCode() {
  return 'SAY' + Date.now().toString(36).toUpperCase();
}

function pointsToVnd(pts) {
  return Math.floor(pts / POINTS_PER_UNIT) * VND_PER_UNIT;
}

// ── Collapsible selected-products section ──
function SelectedProductsSection({ orderItems, setOrderItems }) {
  const [open, setOpen] = useState(true);
  const subtotal = orderItems.reduce((s, i) => s + i.product.price * i.qty, 0);

  const updateQty = (productId, delta) => {
    setOrderItems(prev => prev.map(i =>
      i.product.id === productId ? { ...i, qty: Math.max(1, i.qty + delta) } : i
    ));
  };

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold"
      >
        <span>🛍️ Sản phẩm đã chọn ({orderItems.length} món)</span>
        {open ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
      </button>
      {open && (
        <div className="px-3 pb-3 space-y-2">
          {orderItems.map(({ product, qty }) => (
            <div key={product.id} className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0">
                {product.image_url
                  ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full bg-muted flex items-center justify-center text-lg">🍫</div>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold line-clamp-1">{product.name}</p>
                <p className="text-xs text-secondary font-bold">{(product.price * qty).toLocaleString()}đ</p>
              </div>
              <div className="flex items-center gap-1 border border-border rounded-lg overflow-hidden shrink-0">
                <button onClick={() => updateQty(product.id, -1)} className="w-7 h-7 flex items-center justify-center font-bold text-muted-foreground hover:bg-muted">−</button>
                <span className="w-6 text-center text-xs font-bold">{qty}</span>
                <button onClick={() => updateQty(product.id, 1)} className="w-7 h-7 flex items-center justify-center font-bold text-muted-foreground hover:bg-muted">+</button>
              </div>
            </div>
          ))}
          <div className="border-t border-border pt-2 flex justify-between text-sm">
            <span className="text-muted-foreground">Tạm tính:</span>
            <span className="font-bold">{subtotal.toLocaleString()}đ</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Upsell section ──
function UpsellSection({ orderItems, setOrderItems, allProducts }) {
  const inOrderIds = new Set(orderItems.map(i => i.product.id));
  const suggestions = allProducts.filter(p => !inOrderIds.has(p.id) && p.status !== 'out_of_stock').slice(0, 6);
  const [addedQtys, setAddedQtys] = useState({});

  const handleAdd = (product) => {
    const newQty = (addedQtys[product.id] || 0) + 1;
    setAddedQtys(prev => ({ ...prev, [product.id]: newQty }));
    if (!inOrderIds.has(product.id)) {
      setOrderItems(prev => [...prev, { product, qty: 1 }]);
    } else {
      setOrderItems(prev => prev.map(i => i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i));
    }
  };

  const handleChangeQty = (product, delta) => {
    const current = addedQtys[product.id] || 0;
    const next = current + delta;
    if (next <= 0) {
      setAddedQtys(prev => { const n = { ...prev }; delete n[product.id]; return n; });
      setOrderItems(prev => prev.filter(i => i.product.id !== product.id));
    } else {
      setAddedQtys(prev => ({ ...prev, [product.id]: next }));
      setOrderItems(prev => prev.map(i => i.product.id === product.id ? { ...i, qty: next } : i));
    }
  };

  if (suggestions.length === 0) return null;

  const addedCount = Object.keys(addedQtys).length;

  return (
    <div>
      <p className="text-sm font-semibold mb-2">
        {addedCount > 0 ? `🍫 Đã thêm ${addedCount} sản phẩm` : '🍫 Thêm vào đơn hàng?'}
      </p>
      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
        {suggestions.map(product => {
          const qty = addedQtys[product.id] || 0;
          return (
            <div key={product.id} className="shrink-0 w-28 bg-card rounded-xl border border-border overflow-hidden flex flex-col">
              <div className="w-full aspect-square overflow-hidden">
                {product.image_url
                  ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full bg-muted flex items-center justify-center text-2xl">🍫</div>}
              </div>
              <div className="p-2 flex flex-col flex-1 justify-between">
                <p className="text-[10px] font-semibold leading-tight line-clamp-2 mb-1">{product.name}</p>
                <p className="text-[10px] text-secondary font-bold mb-2">{Number(product.price).toLocaleString()}đ</p>
                {qty === 0 ? (
                  <button
                    onClick={() => handleAdd(product)}
                    className="w-7 h-7 rounded-full flex items-center justify-center mx-auto"
                    style={{ background: '#2E9E9A' }}
                  >
                    <Plus className="w-4 h-4 text-white" />
                  </button>
                ) : (
                  <div className="flex items-center justify-center gap-1 border border-border rounded-lg overflow-hidden">
                    <button onClick={() => handleChangeQty(product, -1)} className="w-6 h-6 flex items-center justify-center font-bold text-muted-foreground hover:bg-muted text-sm">−</button>
                    <span className="w-5 text-center text-xs font-bold">{qty}</span>
                    <button onClick={() => handleChangeQty(product, 1)} className="w-6 h-6 flex items-center justify-center font-bold text-muted-foreground hover:bg-muted text-sm">+</button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function CartCheckout({ onClose, selectedItems }) {
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const [step, setStep] = useState(1);
  const [shipping, setShipping] = useState({ name: '', phone: '', address: '' });
  const [pointsInput, setPointsInput] = useState('');
  const [usePoints, setUsePoints] = useState(false);
  const [discountCode, setDiscountCode] = useState('');
  const [discountData, setDiscountData] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [orderCode, setOrderCode] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Mutable order items (can be modified in step 1 & upsell in step 2)
  const [orderItems, setOrderItems] = useState(
    (selectedItems || []).map(i => ({ product: i.product, qty: i.quantity }))
  );

  const { data: me, refetch: refetchMe } = useQuery({
    queryKey: ['me'],
    queryFn: () => base44.auth.me(),
  });

  const { data: allProducts = [] } = useQuery({
    queryKey: ['products-active'],
    queryFn: () => base44.entities.Product.filter({ is_active: true }),
  });

  const subtotal = orderItems.reduce((s, i) => s + i.product.price * i.qty, 0);
  const maxBySubtotal = Math.floor((subtotal * 0.5) / VND_PER_UNIT) * POINTS_PER_UNIT;
  const maxPoints = Math.min(me?.points || 0, maxBySubtotal);
  const pointsUsed = usePoints ? Math.min(parseInt(pointsInput) || 0, maxPoints) : 0;
  const pointsDiscount = pointsToVnd(pointsUsed);
  const codeDiscount = discountData
    ? discountData.discount_type === 'percent'
      ? Math.floor(subtotal * discountData.discount_value / 100)
      : discountData.discount_value
    : 0;
  const total = Math.max(0, subtotal + SHIPPING_FEE - pointsDiscount - codeDiscount);

  const applyCode = async () => {
    if (!discountCode.trim()) return;
    const codes = await base44.entities.DiscountCode.filter({ code: discountCode.toUpperCase(), is_active: true });
    if (!codes.length) { toast.error('Mã không hợp lệ'); return; }
    const c = codes[0];
    if (c.expires_at && new Date(c.expires_at) < new Date()) { toast.error('Mã đã hết hạn'); return; }
    if (c.usage_limit > 0 && c.usage_count >= c.usage_limit) { toast.error('Mã đã hết lượt dùng'); return; }
    setDiscountData(c);
    toast.success('Áp dụng mã thành công!');
  };

  const handleSubmit = async () => {
    if (!shipping.name || !shipping.phone || !shipping.address) {
      toast.error('Vui lòng điền đầy đủ thông tin giao hàng');
      return;
    }
    setSubmitting(true);
    const code = genCode();

    await base44.entities.GiftOrder.create({
      order_code: code,
      sender_id: me.id,
      sender_name: me.full_name,
      recipient_name: shipping.name,
      recipient_phone: shipping.phone,
      recipient_address: shipping.address,
      items: orderItems.map(i => ({ product_id: i.product.id, product_name: i.product.name, price: i.product.price, quantity: i.qty })),
      subtotal,
      shipping_fee: SHIPPING_FEE,
      points_used: pointsUsed,
      points_discount: pointsDiscount,
      total,
      payment_method: paymentMethod,
      status: 'pending',
    });

    if (pointsUsed > 0) {
      const newPoints = Math.max(0, (me.points || 0) - pointsUsed);
      await base44.auth.updateMe({ points: newPoints });
      await base44.entities.Transaction.create({
        user_id: me.id, type: 'redeem', points: -pointsUsed,
        description: `Dùng ${pointsUsed} điểm cho đơn hàng #${code}`, balance_after: newPoints,
      });
    }
    if (discountData) {
      await base44.entities.DiscountCode.update(discountData.id, { usage_count: (discountData.usage_count || 0) + 1 });
    }

    await refetchMe();
    clearCart();
    setOrderCode(code);
    setStep(3);
    setSubmitting(false);
  };

  return (
    <div className="max-w-lg mx-auto px-4 pt-6 pb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-heading font-bold text-xl">
          {step === 1 && 'Thông tin giao hàng'}
          {step === 2 && 'Thanh toán'}
          {step === 3 && 'Đặt hàng thành công'}
        </h2>
        {step < 3 && <button onClick={onClose}><X className="w-5 h-5 text-muted-foreground" /></button>}
      </div>

      {step < 3 && (
        <div className="flex gap-1.5 mb-5">
          {[1, 2].map(s => (
            <div key={s} className={`h-1 flex-1 rounded-full ${s <= step ? 'bg-[#2E9E9A]' : 'bg-muted'}`} />
          ))}
        </div>
      )}

      {/* Step 1: Delivery info */}
      {step === 1 && (
        <div className="space-y-4">
          <AddressPicker
            userId={me?.id}
            value={shipping}
            onChange={setShipping}
            labelPrefix="Địa chỉ đã lưu"
          />

          <SelectedProductsSection orderItems={orderItems} setOrderItems={setOrderItems} />

          <Button
            onClick={() => {
              if (!shipping.name || !shipping.phone || !shipping.address) {
                toast.error('Vui lòng chọn hoặc nhập địa chỉ giao hàng');
                return;
              }
              setStep(2);
            }}
            className="w-full h-11 rounded-xl"
            style={{ background: '#2E9E9A', color: '#ffffff' }}
          >
            Tiếp tục →
          </Button>
        </div>
      )}

      {/* Step 2: Payment */}
      {step === 2 && (
        <div className="space-y-4">
          <OrderItemsSummary orderItems={orderItems} setOrderItems={setOrderItems} />

          <div className="bg-card rounded-xl border border-border p-3 text-sm space-y-0.5">
            <p className="font-semibold">{shipping.name} · {shipping.phone}</p>
            <p className="text-xs text-muted-foreground">{shipping.address}</p>
          </div>

          {/* Points */}
          <div className="bg-card rounded-xl border border-border p-3">
            <div className="flex items-center justify-between mb-2">
              <div>
                <span className="text-sm font-semibold">Dùng điểm tích lũy</span>
                <p className="text-xs text-muted-foreground mt-0.5">Bạn có {(me?.points || 0).toLocaleString()} điểm</p>
              </div>
              <button
                onClick={() => { if (maxPoints > 0) setUsePoints(!usePoints); if (usePoints) setPointsInput(''); }}
                disabled={maxPoints === 0}
                className={`w-10 h-6 rounded-full transition-colors relative disabled:opacity-40 ${usePoints ? 'bg-[#2E9E9A]' : 'bg-muted'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${usePoints ? 'left-5' : 'left-1'}`} />
              </button>
            </div>
            {maxPoints === 0 && <p className="text-xs text-muted-foreground italic">Không đủ điểm để áp dụng</p>}
            {usePoints && maxPoints > 0 && (
              <>
                <div className="flex gap-2 mt-2">
                  <Input
                    type="number"
                    placeholder={`Tối đa ${maxPoints.toLocaleString()} điểm`}
                    value={pointsInput}
                    onChange={e => {
                      let val = parseInt(e.target.value) || 0;
                      if (val > maxPoints) val = maxPoints;
                      setPointsInput(val === 0 ? '' : String(val));
                    }}
                    className="rounded-xl text-sm flex-1"
                  />
                  <button
                    onClick={() => setPointsInput(String(maxPoints))}
                    className="text-xs font-semibold px-3 rounded-xl border border-[#C47A2B] text-[#C47A2B] whitespace-nowrap"
                  >
                    Tối đa
                  </button>
                </div>
                {pointsDiscount > 0 && <p className="text-xs text-green-600 mt-1">Tiết kiệm: {pointsDiscount.toLocaleString()}đ</p>}
              </>
            )}
          </div>

          <div>
            <label className="text-xs font-semibold mb-1 block">Mã giảm giá</label>
            <div className="flex gap-2">
              <Input value={discountCode} onChange={e => setDiscountCode(e.target.value.toUpperCase())} placeholder="Nhập mã..." className="rounded-xl" />
              <Button onClick={applyCode} variant="outline" className="rounded-xl shrink-0">Áp dụng</Button>
            </div>
            {discountData && <p className="text-xs text-green-600 mt-1">Giảm {codeDiscount.toLocaleString()}đ</p>}
          </div>

          <div>
            <label className="text-xs font-semibold mb-2 block">Phương thức thanh toán</label>
            <div className="flex gap-2">
              {[['cod', '💵 COD'], ['bank_transfer', '🏦 Chuyển khoản']].map(([v, label]) => (
                <button
                  key={v}
                  onClick={() => setPaymentMethod(v)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${paymentMethod === v ? 'text-white border-transparent' : 'bg-white border-[#2E9E9A] text-[#2E9E9A]'}`}
                  style={paymentMethod === v ? { background: '#2E9E9A' } : {}}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Total summary */}
          <div className="bg-muted rounded-xl p-3 space-y-1 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Tạm tính</span><span>{subtotal.toLocaleString()}đ</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Phí ship</span><span>{SHIPPING_FEE.toLocaleString()}đ</span></div>
            {pointsDiscount > 0 && <div className="flex justify-between text-green-600"><span>Giảm điểm</span><span>-{pointsDiscount.toLocaleString()}đ</span></div>}
            {codeDiscount > 0 && <div className="flex justify-between text-green-600"><span>Mã giảm</span><span>-{codeDiscount.toLocaleString()}đ</span></div>}
            <div className="flex justify-between font-bold pt-1 border-t border-border text-base"><span>Tổng</span><span className="text-secondary">{total.toLocaleString()}đ</span></div>
          </div>

          {/* Upsell */}
          <UpsellSection orderItems={orderItems} setOrderItems={setOrderItems} allProducts={allProducts} />

          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setStep(1)} className="flex-1 rounded-xl">← Quay lại</Button>
            <Button onClick={handleSubmit} disabled={submitting} className="flex-1 rounded-xl" style={{ background: '#2E9E9A', color: '#ffffff' }}>
              {submitting ? 'Đang xử lý...' : 'Đặt hàng →'}
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Confirmation */}
      {step === 3 && (
        <div className="text-center py-8">
          <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-500" />
          </div>
          <h3 className="font-heading text-xl font-bold mb-1">Đặt hàng thành công!</h3>
          <p className="text-sm text-muted-foreground mb-3">Cảm ơn bạn đã mua hàng từ Saynama 🍫</p>
          <div className="bg-muted rounded-xl p-4 mb-6">
            <p className="text-xs text-muted-foreground">Mã đơn hàng</p>
            <p className="font-heading font-bold text-lg text-secondary">{orderCode}</p>
          </div>
          <Button onClick={() => { onClose(); navigate('/products'); }} className="w-full rounded-xl" style={{ background: '#2E9E9A', color: '#ffffff' }}>
            Tiếp tục mua sắm
          </Button>
        </div>
      )}
    </div>
  );
}