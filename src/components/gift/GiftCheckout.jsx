import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Truck, CheckCircle2, XCircle } from 'lucide-react';
import PaymentMethodSelector from '@/components/payment/PaymentMethodSelector';

export default function GiftCheckout({
  cartItems, subtotal, shippingFee,
  usePoints, setUsePoints,
  pointsToUse, setPointsToUse,
  maxPoints, availablePoints,
  pointsDiscount, total,
  paymentMethod, setPaymentMethod,
  isSubmitting, onSubmit,
  // discount code props
  appliedCode, setAppliedCode,
  codeDiscount, setCodeDiscount,
}) {
  const [inputVal, setInputVal] = useState(String(pointsToUse || 0));
  const [pointsWarning, setPointsWarning] = useState('');

  const [codeInput, setCodeInput] = useState('');
  const [codeStatus, setCodeStatus] = useState(null); // null | 'valid' | 'invalid'
  const [codeMessage, setCodeMessage] = useState('');
  const [codeType, setCodeType] = useState(null); // null | 'discount' | 'affiliate'
  const [checkingCode, setCheckingCode] = useState(false);

  useEffect(() => {
    setInputVal(String(pointsToUse || 0));
  }, [pointsToUse]);

  // --- Points handlers ---
  const handlePointsInput = (e) => {
    const raw = e.target.value.replace(/[^0-9]/g, '');
    setInputVal(raw);
    const val = parseInt(raw) || 0;
    if (val > availablePoints) {
      setPointsWarning(`Bạn chỉ có ${availablePoints.toLocaleString()} điểm`);
      setPointsToUse(Math.min(availablePoints, maxPoints));
    } else if (val > maxPoints) {
      setPointsWarning('Tối đa 50% giá trị đơn hàng');
      setPointsToUse(maxPoints);
    } else {
      setPointsWarning('');
      setPointsToUse(Math.floor(val / 100) * 100);
    }
  };

  const handleUseMax = () => {
    setInputVal(String(maxPoints));
    setPointsToUse(maxPoints);
    setPointsWarning('');
  };

  // --- Discount / Affiliate code handler ---
  const handleApplyCode = async () => {
    if (!codeInput.trim()) return;
    setCheckingCode(true);
    setCodeStatus(null);
    setCodeMessage('');
    setCodeType(null);
    setAppliedCode(null);
    setCodeDiscount(0);

    const { base44 } = await import('@/api/base44Client');
    const upperCode = codeInput.trim().toUpperCase();

    // Check affiliate code first (starts with SAYNAMA-)
    if (upperCode.startsWith('SAYNAMA-')) {
      const affResults = await base44.entities.Affiliate.filter({ code: upperCode, status: 'approved' });
      const aff = affResults?.[0];
      if (!aff) {
        setCodeStatus('invalid');
        setCodeMessage('Mã CTV không hợp lệ hoặc chưa được kích hoạt');
        setCheckingCode(false);
        return;
      }
      // Get discount rate from settings
      const settingsResults = await base44.entities.AffiliateSettings.filter({ singleton_key: 'main' });
      const discountRate = settingsResults?.[0]?.customer_discount_rate ?? 10;
      const discount = Math.floor((subtotal + shippingFee) * discountRate / 100);
      setAppliedCode({ ...aff, _type: 'affiliate' });
      setCodeDiscount(discount);
      setCodeType('affiliate');
      setCodeStatus('valid');
      setCodeMessage(`Mã CTV — Giảm ${discountRate}% cho đơn hàng này`);
      setCheckingCode(false);
      return;
    }

    // Regular discount code
    const results = await base44.entities.DiscountCode.filter({ code: upperCode, is_active: true });
    const code = results?.[0];
    const now = new Date();

    if (!code) {
      setCodeStatus('invalid');
      setCodeMessage('Mã không hợp lệ hoặc đã hết hạn');
      setCheckingCode(false);
      return;
    }
    if (new Date(code.expires_at) < now) {
      setCodeStatus('invalid');
      setCodeMessage('Mã không hợp lệ hoặc đã hết hạn');
      setCheckingCode(false);
      return;
    }
    if (code.usage_limit > 0 && (code.usage_count || 0) >= code.usage_limit) {
      setCodeStatus('invalid');
      setCodeMessage('Mã đã đạt giới hạn sử dụng');
      setCheckingCode(false);
      return;
    }

    const discount = code.discount_type === 'percent'
      ? Math.floor((subtotal + shippingFee) * code.discount_value / 100)
      : Math.min(code.discount_value, subtotal + shippingFee);

    setAppliedCode({ ...code, _type: 'discount' });
    setCodeDiscount(discount);
    setCodeType('discount');
    setCodeStatus('valid');
    setCodeMessage(`Mã giảm giá — Giảm ${code.discount_type === 'percent' ? `${code.discount_value}%` : `${code.discount_value.toLocaleString()}đ`} (${discount.toLocaleString()}đ)`);
    setCheckingCode(false);
  };

  const handleRemoveCode = () => {
    setAppliedCode(null);
    setCodeDiscount(0);
    setCodeInput('');
    setCodeStatus(null);
    setCodeMessage('');
    setCodeType(null);
  };

  return (
    <div className="space-y-4">
      <h2 className="font-heading font-semibold mb-1">Thanh toán</h2>

      {/* Order summary */}
      <div className="bg-card rounded-2xl border border-border p-4 space-y-2">
        <h3 className="font-semibold text-sm mb-3">Đơn hàng</h3>
        {cartItems.map(item => (
          <div key={item.id} className="flex justify-between text-sm">
            <span className="text-muted-foreground">{item.name} x{item.quantity}</span>
            <span className="font-medium">{(item.price * item.quantity).toLocaleString()}đ</span>
          </div>
        ))}
        <div className="border-t border-border pt-2 mt-2 space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Tạm tính</span>
            <span>{subtotal.toLocaleString()}đ</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-1"><Truck className="w-3.5 h-3.5" /> Phí giao</span>
            <span>{shippingFee.toLocaleString()}đ</span>
          </div>
          {pointsDiscount > 0 && (
            <div className="flex justify-between text-sm text-green-600">
              <span>Giảm từ điểm</span>
              <span>-{pointsDiscount.toLocaleString()}đ</span>
            </div>
          )}
          {codeDiscount > 0 && (
            <div className="flex justify-between text-sm text-green-600">
              <span>Mã giảm giá</span>
              <span>-{codeDiscount.toLocaleString()}đ</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-base border-t border-border pt-2 mt-1">
            <span>Tổng cộng</span>
            <span className="text-secondary">{total.toLocaleString()}đ</span>
          </div>
        </div>
      </div>

      {/* Points toggle */}
      <div className="bg-card rounded-2xl border border-border p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-sm">Dùng điểm để giảm giá</p>
            <p className="text-xs text-muted-foreground">
              100 điểm = 10.000đ · Bạn có {availablePoints.toLocaleString()} điểm
            </p>
          </div>
          <Switch
            checked={usePoints}
            disabled={availablePoints === 0}
            onCheckedChange={val => {
              setUsePoints(val);
              if (!val) { setPointsToUse(0); setInputVal('0'); setPointsWarning(''); }
            }}
          />
        </div>

        {availablePoints === 0 && (
          <p className="text-xs text-muted-foreground mt-2 italic">Bạn chưa có điểm để sử dụng</p>
        )}

        {usePoints && availablePoints > 0 && maxPoints > 0 && (
          <div className="mt-3 space-y-2">
            <div className="flex items-center gap-2">
              <Input
                type="text"
                inputMode="numeric"
                value={inputVal}
                onChange={handlePointsInput}
                placeholder="Nhập số điểm muốn dùng"
                className="rounded-xl h-10 text-center font-bold flex-1"
                style={{ border: '1.5px solid #C47A2B', background: '#fff', color: '#3D1C02' }}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleUseMax}
                className="rounded-xl h-10 text-xs font-semibold whitespace-nowrap"
                style={{ borderColor: '#C47A2B', color: '#C47A2B' }}
              >
                Dùng tối đa
              </Button>
            </div>
            {pointsWarning ? (
              <p className="text-xs text-red-500 font-medium">{pointsWarning}</p>
            ) : (
              <div className="flex justify-between text-xs">
                <span className="text-green-600 font-semibold">Giảm: {(Math.floor(pointsToUse / 100) * 10000).toLocaleString()}đ</span>
                <span className="text-muted-foreground">Còn lại: <span className="font-bold text-secondary">{total.toLocaleString()}đ</span></span>
              </div>
            )}
          </div>
        )}

        {usePoints && availablePoints > 0 && maxPoints === 0 && (
          <p className="text-xs text-muted-foreground mt-2">Không đủ điểm để áp dụng (tối thiểu 100 điểm)</p>
        )}
      </div>

      {/* Discount code */}
      <div className="bg-card rounded-2xl border border-border p-4">
        <h3 className="font-semibold text-sm mb-3">Mã giảm giá</h3>
        {codeStatus === 'valid' ? (
          <div className={`flex items-center justify-between rounded-xl px-3 py-2.5 border ${codeType === 'affiliate' ? 'bg-amber-50 border-amber-200' : 'bg-green-50 border-green-200'}`}>
            <div className="flex items-center gap-2">
              <CheckCircle2 className={`w-4 h-4 shrink-0 ${codeType === 'affiliate' ? 'text-amber-600' : 'text-green-600'}`} />
              <div>
                <p className={`text-xs font-bold font-mono ${codeType === 'affiliate' ? 'text-amber-700' : 'text-green-700'}`}>
                  {appliedCode?.code} {codeType === 'affiliate' && <span className="ml-1 font-sans font-normal bg-amber-200 text-amber-800 text-[10px] px-1.5 py-0.5 rounded-full">Mã CTV</span>}
                </p>
                <p className={`text-xs ${codeType === 'affiliate' ? 'text-amber-600' : 'text-green-600'}`}>{codeMessage}</p>
              </div>
            </div>
            <button onClick={handleRemoveCode} className="text-xs text-muted-foreground hover:text-destructive ml-2">✕</button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex gap-2">
              <Input
                value={codeInput}
                onChange={e => setCodeInput(e.target.value.toUpperCase())}
                placeholder="Nhập mã giảm giá"
                className="rounded-xl flex-1 uppercase font-mono tracking-wider"
                onKeyDown={e => e.key === 'Enter' && handleApplyCode()}
              />
              <Button
                type="button"
                onClick={handleApplyCode}
                disabled={checkingCode || !codeInput.trim()}
                className="rounded-xl h-9 px-4 font-semibold text-sm"
                style={{ backgroundColor: '#2E9E9A', color: '#ffffff' }}
              >
                {checkingCode ? '...' : 'Áp dụng'}
              </Button>
            </div>
            {codeStatus === 'invalid' && (
              <div className="flex items-center gap-1.5">
                <XCircle className="w-3.5 h-3.5 text-red-500" />
                <p className="text-xs text-red-500">{codeMessage}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Payment method */}
      <div className="bg-card rounded-2xl border border-border p-4">
        <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} orderCode={null} amount={total} />
      </div>

      <Button
        onClick={onSubmit}
        disabled={isSubmitting}
        className="w-full h-12 rounded-xl font-bold text-base"
        style={{ background: '#2E9E9A', color: '#ffffff' }}
      >
        {isSubmitting ? 'Đang đặt hàng...' : '🎁 Đặt hàng ngay'}
      </Button>
    </div>
  );
}