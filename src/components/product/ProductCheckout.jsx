import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { X, ChevronDown, ChevronUp, Plus, Pencil, Check } from 'lucide-react';
import PaymentMethodSelector from '@/components/payment/PaymentMethodSelector';
import OrderItemsSummary from '@/components/product/OrderItemsSummary';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import AddressPicker from '@/components/shared/AddressPicker';
import DeliveryTypeToggle from '@/components/checkout/DeliveryTypeToggle';
import PersonalCardSection from '@/components/checkout/PersonalCardSection';
import GiftRecipientSection from '@/components/checkout/GiftRecipientSection';
import OrderSuccessCard from '@/components/checkout/OrderSuccessCard';
import { buildGiftURL } from '@/components/checkout/GiftCardPreview';
import { createGiftCardRecord } from '@/lib/giftCard';
import GiftSummaryCard from '@/components/checkout/GiftSummaryCard';
import VoucherSelector from '@/components/checkout/VoucherSelector';
import { useNavigate, useLocation } from 'react-router-dom';
import VoiceRecorder from '@/components/gift/VoiceRecorder';
import SongPicker from '@/components/gift/SongPicker';

const SHIPPING_FEE = 30000;
const POINTS_PER_UNIT = 100;
const VND_PER_UNIT = 10000;

function genCode() { return 'SAY' + Date.now().toString(36).toUpperCase(); }
function pointsToVnd(pts) { return Math.floor(pts / POINTS_PER_UNIT) * VND_PER_UNIT; }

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
    setAddedQtys(prev => ({ ...prev, [product.id]: 1 }));
    setOrderItems(prev => [...prev, { product, qty: 1 }]);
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
                  <button onClick={() => handleAdd(product)} className="w-7 h-7 rounded-full flex items-center justify-center mx-auto" style={{ background: '#2E9E9A' }}>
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

export default function ProductCheckout({ product, quantity, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [step, setStep] = useState(1);
  const [orderType, setOrderType] = useState('personal');
  const handleOrderTypeChange = (type) => {
    setOrderType(type);
    // Clear add-on gift data when switching to gift order to avoid double orders
    if (type === 'gift') {
      setAddOnGiftData(null);
      setShowAddOnForm(false);
      sessionStorage.removeItem('pendingGiftData');
    }
  };

  // Personal order state
  const [shipping, setShipping] = useState({ name: '', phone: '', address: '' });
  const [includeCard, setIncludeCard] = useState(true);
  const [editingAddr, setEditingAddr] = useState(false);
  const [addrDraft, setAddrDraft] = useState('');

  // Gift order state
  const [recipient, setRecipient] = useState({ name: '', phone: '', address: '' });
  const [giftMessage, setGiftMessage] = useState('');
  const [selectedSong, setSelectedSong] = useState(null);
  const [giftVoiceUrl, setGiftVoiceUrl] = useState(null);

  // Add-on gift state
  const [addOnGiftData, setAddOnGiftData] = useState(null);
  const [showAddOnForm, setShowAddOnForm] = useState(false);
  const [addOnFormRecipient, setAddOnFormRecipient] = useState({ name: '', phone: '', address: '' });
  const [addOnFormMessage, setAddOnFormMessage] = useState('');
  const [addOnFormSong, setAddOnFormSong] = useState(null);
  const [addOnFormVoiceUrl, setAddOnFormVoiceUrl] = useState(null);
  const addOnGiftItems = addOnGiftData ? [{ product, qty: quantity }] : [];
  const addOnRecipient = addOnGiftData?.recipient || { name: '', phone: '', address: '' };
  const addOnMessage = addOnGiftData?.message || '';
  const addOnSong = addOnGiftData?.song || null;
  const hasAddOnGift = !!addOnGiftData?.recipient?.name;

  // Pick up gift data returned from /gift-add page (legacy support)
  useEffect(() => {
    // Read target step first
    const targetStep = sessionStorage.getItem('checkoutTargetStep');
    if (targetStep) {
      setStep(parseInt(targetStep));
      sessionStorage.removeItem('checkoutTargetStep');
    }

    // Read gift data
    if (location.state?.giftData) {
      setAddOnGiftData(location.state.giftData);
      window.history.replaceState({}, '');
    } else {
      const saved = sessionStorage.getItem('pendingGiftData');
      if (saved) {
        try {
          setAddOnGiftData(JSON.parse(saved));
        } catch (e) {}
        sessionStorage.removeItem('pendingGiftData');
      }
    }
  }, [location.state]);

  // Payment state
  const [pointsInput, setPointsInput] = useState('');
  const [usePoints, setUsePoints] = useState(false);
  const [discountCode, setDiscountCode] = useState('');
  const [discountData, setDiscountData] = useState(null);
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [orderCode, setOrderCode] = useState('');
  const [giftOrderCode, setGiftOrderCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // === GIFT QR state — holds the short bolt.host/?id= URL for success screen ===
  const [successGiftUrl, setSuccessGiftUrl] = useState('');

  const [orderItems, setOrderItems] = useState([{ product, qty: quantity }]);

  const { data: me, refetch: refetchMe } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  const { data: allProducts = [] } = useQuery({ queryKey: ['products-active'], queryFn: () => base44.entities.Product.filter({ is_active: true }) });
  const { data: defaultCardSettings = [] } = useQuery({
    queryKey: ['default-card-settings'],
    queryFn: () => base44.entities.DefaultCardSettings.filter({ singleton_key: 'main' }),
    select: data => data[0] || null,
  });

  const subtotal = orderItems.reduce((s, i) => s + i.product.price * i.qty, 0);
  const addOnSubtotal = hasAddOnGift ? subtotal : 0;
  const combinedSubtotal = subtotal + addOnSubtotal;
  const combinedShipping = SHIPPING_FEE + (addOnGiftItems.length > 0 ? SHIPPING_FEE : 0);
  const maxBySubtotal = Math.floor(((combinedSubtotal) * 0.5) / VND_PER_UNIT) * POINTS_PER_UNIT;
  const maxPoints = Math.min(me?.points || 0, maxBySubtotal);
  const pointsUsed = usePoints ? Math.min(parseInt(pointsInput) || 0, maxPoints) : 0;
  const pointsDiscount = pointsToVnd(pointsUsed);
  const activeDiscount = appliedVoucher || discountData;
  const codeDiscount = activeDiscount
    ? activeDiscount.discount_type === 'percent'
      ? Math.floor(combinedSubtotal * activeDiscount.discount_value / 100)
      : activeDiscount.discount_value
    : 0;
  const total = Math.max(0, combinedSubtotal + combinedShipping - pointsDiscount - codeDiscount);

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

  const handleVoucherApply = (v) => {
    setAppliedVoucher(v);
    setDiscountCode(v.code);
    setDiscountData(null);
    toast.success('Áp dụng voucher thành công!');
  };

  const handleVoucherRemove = () => {
    setAppliedVoucher(null);
    setDiscountCode('');
    setDiscountData(null);
  };

  const validateStep1 = () => {
    if (orderType === 'personal') {
      if (!shipping.name) { toast.error('⚠️ Vui lòng nhập họ tên người nhận'); return false; }
      if (!shipping.phone) { toast.error('⚠️ Vui lòng nhập số điện thoại người nhận'); return false; }
      if (!shipping.address) { toast.error('⚠️ Vui lòng nhập địa chỉ giao hàng'); return false; }
    } else {
      if (!recipient.name) { toast.error('⚠️ Vui lòng nhập tên người nhận quà'); return false; }
      if (!recipient.phone) { toast.error('⚠️ Vui lòng nhập số điện thoại người nhận quà'); return false; }
      if (!recipient.address) { toast.error('⚠️ Vui lòng nhập địa chỉ giao quà'); return false; }
    }
    return true;
  };

  const validateAddOn = () => {
    if (addOnGiftItems.length === 0) return false; // section not active
    if (!addOnRecipient.name || !addOnRecipient.phone || !addOnRecipient.address) {
      toast.error('Vui lòng điền đầy đủ thông tin người nhận quà');
      return false;
    }
    const vnPhone = /^(0|\+84)[0-9]{8,10}$/.test(addOnRecipient.phone.replace(/\s/g, ''));
    if (!vnPhone) { toast.error('Số điện thoại người nhận không hợp lệ'); return false; }
    return true;
  };

  const handleSubmit = async () => {
    // Validate add-on gift (already validated on gift-add page, but double-check)
    if (addOnGiftData && (!addOnGiftData.recipient?.name || !addOnGiftData.recipient?.phone || !addOnGiftData.recipient?.address)) {
      toast.error('Vui lòng điền đầy đủ thông tin người nhận quà tặng');
      return;
    }

    setSubmitting(true);
    const paymentRef = genCode(); // shared payment reference
    const code = paymentRef;

    const recipientName = orderType === 'gift' ? recipient.name : shipping.name;
    const recipientPhone = orderType === 'gift' ? recipient.phone : shipping.phone;
    const recipientAddress = orderType === 'gift' ? recipient.address : shipping.address;

    const personalGiftUrl = (includeCard && orderType === 'personal')
      ? buildGiftURL({ sender: 'Saynama', recipient: shipping.name, message: defaultCardSettings?.personal_message || '', songVideoId: defaultCardSettings?.default_song_id, songTitle: defaultCardSettings?.default_song_title, songArtist: defaultCardSettings?.default_song_artist })
      : orderType === 'gift'
        ? await createGiftCardRecord({ senderName: me?.full_name, recipientName, message: giftMessage, selectedSong, voiceUrl: giftVoiceUrl })
        : null;

    // Personal/main order
    const mainOrderData = {
      order_code: code,
      customer_id: me.id,
      customer_name: me.full_name,
      customer_email: me.email,
      customer_phone: orderType === 'personal' ? shipping.phone : me?.phone || '',
      order_type: orderType,
      recipient_name: orderType === 'gift' ? recipientName : null,
      recipient_phone: orderType === 'gift' ? recipientPhone : null,
      recipient_address: orderType === 'gift' ? recipientAddress : null,
      gift_message: orderType === 'gift' ? giftMessage : null,
      song_video_id: orderType === 'gift' ? selectedSong?.videoId : defaultCardSettings?.default_song_id,
      song_title: orderType === 'gift' ? selectedSong?.title : defaultCardSettings?.default_song_title,
      gift_page_url: personalGiftUrl,
      include_card: includeCard,
      shipping_address: `${recipientName} · ${recipientPhone} · ${recipientAddress}`,
      items: orderItems.map(i => ({ product_id: i.product.id, product_name: i.product.name, price: i.product.price, quantity: i.qty })),
      subtotal,
      shipping_fee: SHIPPING_FEE,
      points_used: hasAddOnGift ? 0 : pointsUsed,
      points_discount: hasAddOnGift ? 0 : pointsDiscount,
      discount_amount: hasAddOnGift ? 0 : codeDiscount,
      total: hasAddOnGift ? subtotal + SHIPPING_FEE : total,
      payment_method: paymentMethod,
      affiliate_code: '',
      status: 'pending',
    };

    const saveOps = [base44.entities.Order.create(mainOrderData)];

    // Add-on gift order
    let addOnCode = null;
    if (hasAddOnGift) {
      addOnCode = genCode();
      const aRecipient = addOnGiftData.recipient;
      const aMessage = addOnGiftData.message || '';
      const aSong = addOnGiftData.song;
      const addOnGiftUrl = buildGiftURL({ sender: me?.full_name, recipient: aRecipient.name, message: aMessage, songVideoId: aSong?.videoId, songTitle: aSong?.title, songArtist: aSong?.artist });
      const addOnSubtotalVal = subtotal; // same products as personal order
      const addOnOrderData = {
        order_code: addOnCode,
        customer_id: me.id,
        customer_name: me.full_name,
        customer_email: me.email,
        customer_phone: me?.phone || '',
        order_type: 'gift',
        recipient_name: aRecipient.name,
        recipient_phone: aRecipient.phone,
        recipient_address: aRecipient.address,
        gift_message: aMessage,
        song_video_id: aSong?.videoId,
        song_title: aSong?.title,
        gift_page_url: addOnGiftUrl,
        include_card: true,
        shipping_address: `${aRecipient.name} · ${aRecipient.phone} · ${aRecipient.address}`,
        items: orderItems.map(i => ({ product_id: i.product.id, product_name: i.product.name, price: i.product.price, quantity: i.qty })),
        subtotal: addOnSubtotalVal,
        shipping_fee: SHIPPING_FEE,
        points_used: pointsUsed,
        points_discount: pointsDiscount,
        discount_amount: codeDiscount,
        total: addOnSubtotalVal + SHIPPING_FEE,
        payment_method: paymentMethod,
        affiliate_code: paymentRef,
        status: 'pending',
      };
      saveOps.push(base44.entities.Order.create(addOnOrderData));
    }

    await Promise.all(saveOps);

    // Store the short gift URL for the success screen
    setSuccessGiftUrl(personalGiftUrl || '');

    if (pointsUsed > 0) {
      const newPoints = (me.points || 0) - pointsUsed;
      await base44.auth.updateMe({ points: newPoints });
      await base44.entities.Transaction.create({
        user_id: me.id, type: 'redeem', points: -pointsUsed,
        description: `Dùng ${pointsUsed} điểm cho đơn ${code}`, balance_after: newPoints,
      });
    }
    if (appliedVoucher?.voucherId) {
      await base44.entities.UserVoucher.update(appliedVoucher.voucherId, { status: 'used' });
    } else if (discountData) {
      await base44.entities.DiscountCode.update(discountData.id, { usage_count: (discountData.usage_count || 0) + 1 });
    }

    await refetchMe();
    setOrderCode(code);
    if (addOnCode) setGiftOrderCode(addOnCode);
    // === GIFT QR: persist short URL so success screen can display it ===
    setSuccessGiftUrl(personalGiftUrl || '');
    // Clear voice global after order placed
    window.__GIFT_VOICE_URL__ = null;
    sessionStorage.removeItem('giftVoiceUrl');
    setStep(3);
    setSubmitting(false);
  };

  const currentRecipientName = orderType === 'gift' ? recipient.name : shipping.name;

  return (
    <div className="fixed inset-0 bg-black/60 z-[100] flex items-end">
      <div className="bg-background w-full max-w-lg mx-auto rounded-t-3xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-border sticky top-0 bg-background z-10">
          <h2 className="font-heading font-bold text-base">
            {step === 1 && 'Thông tin giao hàng'}
            {step === 2 && 'Thanh toán'}
            {step === 3 && 'Đặt hàng thành công'}
          </h2>
          {step < 3 && <button onClick={onClose}><X className="w-5 h-5 text-muted-foreground" /></button>}
        </div>

        {step < 3 && (
          <div className="flex gap-1.5 px-5 py-3">
            {[1, 2].map(s => (
              <div key={s} className={`h-1 flex-1 rounded-full transition-colors ${s <= step ? 'bg-[#2E9E9A]' : 'bg-muted'}`} />
            ))}
          </div>
        )}

        <div className="px-5 pb-8">
          {/* Step 1: Delivery info */}
          {step === 1 && (
            <div className="space-y-4">
              {/* Order type toggle */}
              <DeliveryTypeToggle value={orderType} onChange={handleOrderTypeChange} />

              {/* Personal flow */}
              {orderType === 'personal' && (
                <>
                  <AddressPicker userId={me?.id} value={shipping} onChange={setShipping} labelPrefix="Địa chỉ đã lưu" />
                  <PersonalCardSection
                    me={me}
                    defaultSettings={defaultCardSettings}
                    includeCard={includeCard}
                    onToggle={() => setIncludeCard(v => !v)}
                  />
                </>
              )}

              {/* Gift flow */}
              {orderType === 'gift' && (
                <GiftRecipientSection
                  userId={me?.id}
                  recipient={recipient}
                  onRecipientChange={setRecipient}
                  giftMessage={giftMessage}
                  onMessageChange={setGiftMessage}
                  selectedSong={selectedSong}
                  onSongSelect={setSelectedSong}
                  senderName={me?.full_name || ''}
                  voiceMessageUrl={giftVoiceUrl}
                  onVoiceUpload={setGiftVoiceUrl}
                />
              )}

              <SelectedProductsSection orderItems={orderItems} setOrderItems={setOrderItems} />

              <Button
                onClick={() => { if (validateStep1()) setStep(2); }}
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

              {/* Personal address (inline editable) */}
              {orderType === 'personal' && (
                <div className="bg-card rounded-xl border border-border p-3 text-sm">
                  <p className="text-xs font-semibold text-muted-foreground mb-1.5">📍 Địa chỉ giao hàng của bạn</p>
                  {editingAddr ? (
                    <div className="space-y-2">
                      <Input
                        value={addrDraft}
                        onChange={e => setAddrDraft(e.target.value)}
                        className="rounded-xl text-sm h-9"
                        autoFocus
                      />
                      <div className="flex gap-2">
                        <button onClick={() => { setShipping(s => ({ ...s, address: addrDraft })); setEditingAddr(false); }}
                          className="flex items-center gap-1 text-xs font-semibold text-green-600 px-3 py-1.5 rounded-lg border border-green-200 bg-green-50">
                          <Check className="w-3 h-3" /> Lưu
                        </button>
                        <button onClick={() => setEditingAddr(false)}
                          className="text-xs font-semibold text-muted-foreground px-3 py-1.5 rounded-lg border border-border">
                          Hủy
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate">{shipping.name} · {shipping.phone}</p>
                        <p className="text-xs text-muted-foreground truncate">{shipping.address}</p>
                      </div>
                      <button onClick={() => { setAddrDraft(shipping.address); setEditingAddr(true); }}
                        className="shrink-0 p-1.5 rounded-lg border border-border hover:bg-muted">
                        <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Gift delivery address summary */}
              {orderType === 'gift' && (
                <div className="bg-card rounded-xl border border-border p-3 text-sm space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span>🎁 Gửi đến:</span>
                    <span className="font-semibold">{recipient.name} · {recipient.phone}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{recipient.address}</p>
                </div>
              )}

              {/* Add-on gift — inline form, no navigation away */}
              {orderType === 'personal' && !hasAddOnGift && !showAddOnForm && (
                <div style={{ border: '1px solid #EDE4D8', borderRadius: 14, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px' }}>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 700, color: '#3D1C02', margin: 0 }}>🎁 Tặng thêm cho người thân?</p>
                    <p style={{ fontSize: 12, color: '#9C7A5A', margin: '2px 0 0' }}>Giao quà kèm lời nhắn và nhạc</p>
                  </div>
                  <button
                    onClick={() => {
                      setAddOnFormRecipient({ name: '', phone: '', address: '' });
                      setAddOnFormMessage('');
                      setAddOnFormSong(null);
                      setAddOnFormVoiceUrl(null);
                      setShowAddOnForm(true);
                    }}
                    style={{ background: '#2E9E9A', color: '#ffffff', border: 'none', borderRadius: 10, padding: '8px 14px', fontSize: 13, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}
                  >
                    Thêm →
                  </button>
                </div>
              )}

              {/* Inline add-on gift form */}
              {orderType === 'personal' && showAddOnForm && (
                <div style={{ border: '1.5px solid #C47A2B', borderRadius: 14, background: '#FDF6EC', padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <p style={{ fontSize: 14, fontWeight: 700, color: '#3D1C02', margin: 0 }}>🎁 Thông tin quà tặng</p>
                    <button onClick={() => setShowAddOnForm(false)} style={{ background: 'none', border: 'none', color: '#9C7A5A', fontSize: 18, cursor: 'pointer', lineHeight: 1 }}>✕</button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <p style={{ fontSize: 12, fontWeight: 600, color: '#3D1C02', margin: 0 }}>📍 Người nhận:</p>
                    <input placeholder="Tên người nhận *" value={addOnFormRecipient.name} onChange={e => setAddOnFormRecipient(r => ({ ...r, name: e.target.value }))} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #EDD9C0', fontSize: 13, outline: 'none', background: 'white' }} />
                    <input placeholder="Số điện thoại *" value={addOnFormRecipient.phone} onChange={e => setAddOnFormRecipient(r => ({ ...r, phone: e.target.value }))} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #EDD9C0', fontSize: 13, outline: 'none', background: 'white' }} />
                    <input placeholder="Địa chỉ giao hàng *" value={addOnFormRecipient.address} onChange={e => setAddOnFormRecipient(r => ({ ...r, address: e.target.value }))} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #EDD9C0', fontSize: 13, outline: 'none', background: 'white' }} />
                    <p style={{ fontSize: 12, fontWeight: 600, color: '#3D1C02', margin: '4px 0 0' }}>💌 Lời nhắn (tuỳ chọn):</p>
                    <textarea placeholder="Lời nhắn yêu thương..." value={addOnFormMessage} onChange={e => setAddOnFormMessage(e.target.value.slice(0, 200))} rows={3} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #EDD9C0', fontSize: 13, outline: 'none', resize: 'none', background: 'white', fontFamily: 'inherit' }} />
                    <div style={{ marginTop: 4 }}>
                      <SongPicker selectedSong={addOnFormSong} onSelect={setAddOnFormSong} />
                    </div>
                    <VoiceRecorder voiceUrl={addOnFormVoiceUrl} onUpload={setAddOnFormVoiceUrl} />
                    <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                      <button
                        onClick={() => setShowAddOnForm(false)}
                        style={{ flex: 1, padding: '10px', borderRadius: 10, border: '1.5px solid #EDD9C0', background: 'white', color: '#9C7A5A', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                      >
                        Huỷ
                      </button>
                      <button
                        onClick={() => {
                          if (!addOnFormRecipient.name.trim() || !addOnFormRecipient.phone.trim() || !addOnFormRecipient.address.trim()) {
                            toast.error('Vui lòng điền đầy đủ thông tin người nhận');
                            return;
                          }
                          setAddOnGiftData({ recipient: { ...addOnFormRecipient }, message: addOnFormMessage, song: addOnFormSong, voiceUrl: addOnFormVoiceUrl });
                          setShowAddOnForm(false);
                        }}
                        style={{ flex: 1, padding: '10px', borderRadius: 10, border: 'none', background: '#2E9E9A', color: '#ffffff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
                      >
                        Xác nhận ✓
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {orderType === 'personal' && hasAddOnGift && (
                <GiftSummaryCard
                  giftData={addOnGiftData}
                  senderName={me?.full_name || ''}
                  subtotal={addOnGiftItems.reduce((s, i) => s + i.product.price * i.qty, 0)}
                  shippingFee={30000}
                  onRemove={() => setAddOnGiftData(null)}
                  onEdit={() => {
                    setAddOnFormRecipient(addOnGiftData?.recipient || { name: '', phone: '', address: '' });
                    setAddOnFormMessage(addOnGiftData?.message || '');
                    setAddOnFormSong(addOnGiftData?.song || null);
                    setAddOnFormVoiceUrl(addOnGiftData?.voiceUrl || null);
                    setAddOnGiftData(null);
                    setShowAddOnForm(true);
                  }}
                  onAddressChange={(newAddr) => setAddOnGiftData(d => ({ ...d, recipient: { ...d.recipient, address: newAddr } }))}
                />
              )}

              {/* Points */}
              <div className="bg-card rounded-xl border border-border p-3">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <span className="text-sm font-semibold">Dùng điểm tích lũy</span>
                    {maxPoints === 0 && <p className="text-xs text-muted-foreground mt-0.5">Bạn chưa có điểm tích lũy</p>}
                    {maxPoints > 0 && !usePoints && <p className="text-xs text-muted-foreground mt-0.5">Bạn có {(me?.points || 0).toLocaleString()} điểm</p>}
                  </div>
                  <button
                    onClick={() => { if (maxPoints > 0) { setUsePoints(!usePoints); setPointsInput(''); } }}
                    disabled={maxPoints === 0}
                    className={`w-10 h-6 rounded-full transition-colors relative disabled:opacity-40 ${usePoints ? 'bg-[#2E9E9A]' : 'bg-muted'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${usePoints ? 'left-5' : 'left-1'}`} />
                  </button>
                </div>
                {usePoints && (
                  <>
                    <Input
                      type="number"
                      placeholder={`Tối đa ${maxPoints} điểm`}
                      value={pointsInput}
                      onChange={e => {
                        let val = parseInt(e.target.value) || 0;
                        if (val > maxPoints) val = maxPoints;
                        setPointsInput(val === 0 ? '' : String(val));
                      }}
                      className="rounded-xl text-sm"
                    />
                    {pointsDiscount > 0 && <p className="text-xs text-green-600 mt-1">Tiết kiệm: {pointsDiscount.toLocaleString()}đ</p>}
                  </>
                )}
              </div>

              {/* Discount code / Voucher selector */}
              <VoucherSelector
                userId={me?.id}
                onApply={handleVoucherApply}
                appliedCode={appliedVoucher?.code || (discountData ? discountData.code : null)}
                appliedDiscount={codeDiscount}
                onRemove={handleVoucherRemove}
              />

              {/* Payment method */}
              <div className="bg-card rounded-xl border border-border p-3">
                <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} orderCode={orderCode || ''} amount={total} />
              </div>

              {/* Combined Total */}
              <div className="bg-muted rounded-xl p-3 space-y-1 text-sm">
                {/* Personal order line */}
                <div className="flex justify-between text-xs text-muted-foreground font-semibold mb-1">
                  <span>👤 Đơn của bạn</span>
                  <span>{(subtotal + SHIPPING_FEE).toLocaleString()}đ</span>
                </div>
                <div className="flex justify-between text-xs pl-2"><span className="text-muted-foreground">Tạm tính</span><span>{subtotal.toLocaleString()}đ</span></div>
                <div className="flex justify-between text-xs pl-2"><span className="text-muted-foreground">Phí ship</span><span>{SHIPPING_FEE.toLocaleString()}đ</span></div>

                {/* Add-on gift lines */}
                {addOnGiftItems.length > 0 && (
                  <>
                    <div className="border-t border-border mt-2 pt-2 flex justify-between text-xs text-muted-foreground font-semibold mb-1">
                      <span>🎁 Đơn quà tặng</span>
                      <span>{(addOnSubtotal + SHIPPING_FEE).toLocaleString()}đ</span>
                    </div>
                    <div className="flex justify-between text-xs pl-2"><span className="text-muted-foreground">Tạm tính</span><span>{addOnSubtotal.toLocaleString()}đ</span></div>
                    <div className="flex justify-between text-xs pl-2"><span className="text-muted-foreground">Phí ship</span><span>{SHIPPING_FEE.toLocaleString()}đ</span></div>
                  </>
                )}

                {/* Discounts */}
                {(pointsDiscount > 0 || codeDiscount > 0) && <div className="border-t border-border mt-1 pt-1" />}
                {pointsDiscount > 0 && <div className="flex justify-between text-green-600 text-xs"><span>Giảm từ điểm</span><span>−{pointsDiscount.toLocaleString()}đ</span></div>}
                {codeDiscount > 0 && <div className="flex justify-between text-green-600 text-xs"><span>Mã giảm</span><span>-{codeDiscount.toLocaleString()}đ</span></div>}

                <div className="flex justify-between font-bold pt-1 border-t border-border text-base"><span>TỔNG CỘNG</span><span className="text-secondary">{total.toLocaleString()}đ</span></div>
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

          {/* Step 3: Success */}
          {step === 3 && (
            <OrderSuccessCard
              orderCode={orderCode}
              orderType={orderType}
              recipientName={currentRecipientName}
              senderName={me?.full_name}
              giftMessage={giftMessage}
              songTitle={selectedSong?.title}
              songVideoId={selectedSong?.videoId}
              includeCard={includeCard}
              defaultSettings={defaultCardSettings}
              giftVoiceUrl={giftVoiceUrl}
              giftPageUrl={successGiftUrl}
              giftPageUrl={successGiftUrl}
              addOnGiftOrderCode={giftOrderCode}
              addOnRecipientName={addOnGiftData?.recipient?.name}
              addOnMessage={addOnGiftData?.message}
              addOnSongTitle={addOnGiftData?.song?.title}
              addOnSongVideoId={addOnGiftData?.song?.videoId}
              onClose={onClose}
            />
          )}
        </div>
      </div>
    </div>
  );
}