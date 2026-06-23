import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, PackageCheck, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import GiftProductPicker from '@/components/gift/GiftProductPicker';
import { createGiftCardRecord } from '@/lib/giftCard';
import GiftRecipientForm from '@/components/gift/GiftRecipientForm';
import GiftCheckout from '@/components/gift/GiftCheckout';
import GiftConfirmation from '@/components/gift/GiftConfirmation';

const STEPS = ['Chọn sản phẩm', 'Người nhận', 'Thanh toán', 'Xác nhận'];
const SHIPPING_FEE = 30000;

function generateOrderCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const rand = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `SN-${rand}`;
}

export default function GiftOrder() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [cartItems, setCartItems] = useState([]);
  const [recipient, setRecipient] = useState({ name: '', phone: '', address: '', message: '' });
  const [usePoints, setUsePoints] = useState(false);
  const [pointsToUse, setPointsToUse] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  // selectedSong: { videoId, title, artist, thumbnailUrl } | null
  const [selectedSong, setSelectedSong] = useState(null);
  const [voiceMessageUrl, setVoiceMessageUrl] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [appliedCode, setAppliedCode] = useState(null);
  const [codeDiscount, setCodeDiscount] = useState(0);

  const { data: me, refetch: refetchMe } = useQuery({
    queryKey: ['me'],
    queryFn: () => base44.auth.me(),
  });

  const { data: products = [] } = useQuery({
    queryKey: ['products-active'],
    queryFn: () => base44.entities.Product.filter({ is_active: true }),
  });

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  // 100 points = 10,000 VND; cap at 50% of subtotal
  const maxPointsDiscount = Math.floor((subtotal * 0.5) / 10000) * 100;
  const availablePoints = me?.points || 0;
  const maxPoints = Math.min(maxPointsDiscount, availablePoints);
  const pointsDiscount = usePoints ? Math.floor(pointsToUse / 100) * 10000 : 0;
  const total = Math.max(0, subtotal + SHIPPING_FEE - pointsDiscount - codeDiscount);



  const handleSubmitOrder = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    const orderCode = generateOrderCode();
    const giftPageUrl = await createGiftCardRecord({
      senderName: me?.full_name,
      recipientName: recipient.name,
      message: recipient.message,
      selectedSong,
      voiceUrl: voiceMessageUrl,
    });

    const order = await base44.entities.GiftOrder.create({
      order_code: orderCode,
      sender_id: me.id,
      sender_name: me.full_name,
      recipient_name: recipient.name,
      recipient_phone: recipient.phone,
      recipient_address: recipient.address,
      message: recipient.message,
      voice_message_url: voiceMessageUrl || null,
      items: cartItems.map(i => ({ product_id: i.id, product_name: i.name, price: i.price, quantity: i.quantity })),
      subtotal,
      shipping_fee: SHIPPING_FEE,
      points_used: usePoints ? pointsToUse : 0,
      points_discount: pointsDiscount,
      total,
      payment_method: paymentMethod,
      status: 'pending',
      gift_page_url: giftPageUrl,
    });

    // Handle applied code
    if (appliedCode?._type === 'discount') {
      await base44.entities.DiscountCode.update(appliedCode.id, { usage_count: (appliedCode.usage_count || 0) + 1 });
    } else if (appliedCode?._type === 'affiliate') {
      // Get commission rate from settings
      const settingsResults = await base44.entities.AffiliateSettings.filter({ singleton_key: 'main' });
      const commissionRate = settingsResults?.[0]?.commission_rate ?? 5;
      const commissionAmount = Math.floor(total * commissionRate / 100);
      // Record affiliate order
      await base44.entities.AffiliateOrder.create({
        affiliate_id: appliedCode.id,
        affiliate_code: appliedCode.code,
        order_id: order.id,
        order_code: orderCode,
        customer_id: me.id,
        customer_name: me.full_name,
        order_value: total,
        commission_amount: commissionAmount,
        commission_rate: commissionRate,
        status: 'pending',
      });
      // Update affiliate totals
      await base44.entities.Affiliate.update(appliedCode.id, {
        total_orders: (appliedCode.total_orders || 0) + 1,
        total_commission: (appliedCode.total_commission || 0) + commissionAmount,
      });
    }

    if (usePoints && pointsToUse > 0) {
      const newPoints = availablePoints - pointsToUse;
      await base44.entities.Transaction.create({
        user_id: me.id,
        type: 'redeem',
        points: -pointsToUse,
        description: `Dùng ${pointsToUse} điểm cho đơn quà tặng ${orderCode}`,
        balance_after: newPoints,
      });
      await base44.auth.updateMe({ points: newPoints });
      await refetchMe();
    }

    setConfirmedOrder({ ...order, orderCode, giftPageUrl });
    setStep(4);
    setIsSubmitting(false);
    toast.success('Đặt hàng thành công!');
  };

  return (
    <div className="max-w-lg mx-auto px-4 pt-6 pb-8" style={{ background: '#DEF6F5', minHeight: '100vh' }}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        {step < 4 && (
          <button
            onClick={() => step > 1 ? setStep(step - 1) : navigate(-1)}
            className="w-9 h-9 rounded-full bg-muted flex items-center justify-center"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        <div>
          <h1 className="font-heading text-xl font-bold">Tặng quà cho người thân 🎁</h1>
        </div>
      </div>

      {/* Step indicator */}
      {step < 4 && (
        <div className="flex items-center gap-1 mb-6">
          {STEPS.slice(0, 3).map((label, i) => {
            const s = i + 1;
            const active = s === step;
            const done = s < step;
            return (
              <React.Fragment key={s}>
                <div className="flex flex-col items-center">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors"
                    style={done ? { background: '#2E9E9A', color: '#fff' } : active ? { background: '#2E9E9A', color: '#fff' } : { background: '#e5e7eb', color: '#9ca3af' }}
                  >
                    {done ? <Check className="w-3.5 h-3.5" /> : s}
                  </div>
                  <span className="text-[9px] mt-1 font-medium" style={active ? { color: '#2E9E9A' } : { color: '#9ca3af' }}>{label}</span>
                </div>
                {i < 2 && <div className="flex-1 h-0.5 mb-4" style={s < step ? { background: '#2E9E9A' } : { background: '#e5e7eb' }} />}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* Steps */}
      {step === 1 && (
        <GiftProductPicker
          products={products}
          cartItems={cartItems}
          setCartItems={setCartItems}
          onNext={() => {
            if (cartItems.length === 0) { toast.error('Vui lòng chọn ít nhất 1 sản phẩm'); return; }
            setStep(2);
          }}
        />
      )}

      {step === 2 && (
        <GiftRecipientForm
          recipient={recipient}
          setRecipient={setRecipient}
          selectedSong={selectedSong}
          setSelectedSong={setSelectedSong}
          voiceMessageUrl={voiceMessageUrl}
          setVoiceMessageUrl={setVoiceMessageUrl}
          onNext={() => {
            if (!recipient.name || !recipient.phone || !recipient.address) {
              toast.error('Vui lòng điền đầy đủ thông tin người nhận');
              return;
            }
            setStep(3);
          }}
        />
      )}

      {step === 3 && (
        <GiftCheckout
          cartItems={cartItems}
          subtotal={subtotal}
          shippingFee={SHIPPING_FEE}
          usePoints={usePoints}
          setUsePoints={setUsePoints}
          pointsToUse={pointsToUse}
          setPointsToUse={setPointsToUse}
          maxPoints={maxPoints}
          availablePoints={availablePoints}
          pointsDiscount={pointsDiscount}
          total={total}
          paymentMethod={paymentMethod}
          setPaymentMethod={setPaymentMethod}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmitOrder}
          appliedCode={appliedCode}
          setAppliedCode={setAppliedCode}
          codeDiscount={codeDiscount}
          setCodeDiscount={setCodeDiscount}
        />
      )}

      {step === 4 && confirmedOrder && (
        <GiftConfirmation
          order={confirmedOrder}
          recipient={recipient}
          selectedSong={selectedSong}
          senderName={me?.full_name}
          onDone={() => navigate('/uu-dai')}
        />
      )}
    </div>
  );
}