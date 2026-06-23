import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/lib/CartContext';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import CartCheckout from '@/components/product/CartCheckout';
import EmptyState from '@/components/shared/EmptyState';
import LoginPromptSheet from '@/components/shared/LoginPromptSheet';

const SHIPPING_FEE = 30000;

export default function Cart() {
  const navigate = useNavigate();
  const { items, removeFromCart, updateQuantity } = useCart();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [loginPrompt, setLoginPrompt] = useState(false);
  const { data: me } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me(), retry: false });

  const handleCheckout = () => {
    if (!me) { setLoginPrompt(true); return; }
    setCheckoutOpen(true);
  };
  const [checkedIds, setCheckedIds] = useState(() => new Set(items.map(i => i.product.id)));

  // Keep checkedIds in sync when items change (new item added → auto-check it)
  React.useEffect(() => {
    setCheckedIds(prev => {
      const next = new Set(prev);
      items.forEach(i => { if (!next.has(i.product.id)) next.add(i.product.id); });
      return next;
    });
  }, [items]);

  const allChecked = items.length > 0 && items.every(i => checkedIds.has(i.product.id));

  const toggleAll = () => {
    if (allChecked) setCheckedIds(new Set());
    else setCheckedIds(new Set(items.map(i => i.product.id)));
  };

  const toggleItem = (id) => {
    setCheckedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const checkedItems = items.filter(i => checkedIds.has(i.product.id));
  const checkedSubtotal = checkedItems.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const checkedCount = checkedItems.reduce((s, i) => s + i.quantity, 0);

  if (checkoutOpen) {
    return <CartCheckout onClose={() => setCheckoutOpen(false)} selectedItems={checkedItems} />;
  }

  return (
    <div className="max-w-lg mx-auto px-4 pt-6 pb-32 min-h-screen" style={{ background: '#DEF6F5' }}>
      <div className="flex items-center gap-3 mb-5">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="font-heading text-xl font-bold">Giỏ hàng</h1>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="Giỏ hàng trống"
          description="Hãy thêm sản phẩm vào giỏ hàng để tiếp tục"
        />
      ) : (
        <>
          {/* Select all toggle */}
          <div className="flex items-center gap-2 mb-3 px-1">
            <button
              onClick={toggleAll}
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors shrink-0 ${allChecked ? 'bg-[#2E9E9A] border-[#2E9E9A]' : 'border-[#2E9E9A] bg-white'}`}
            >
              {allChecked && <div className="w-2 h-2 rounded-full bg-white" />}
            </button>
            <span className="text-sm font-medium text-[#3D1C02]">Chọn tất cả ({items.length})</span>
          </div>

          <div className="space-y-3 mb-5">
            {items.map(({ product, quantity }) => {
              const checked = checkedIds.has(product.id);
              return (
                <div
                  key={product.id}
                  className={`bg-card rounded-2xl border border-border p-3 flex items-center gap-3 transition-opacity ${!checked ? 'opacity-50' : ''}`}
                >
                  {/* Checkbox */}
                  <button
                    onClick={() => toggleItem(product.id)}
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors shrink-0 ${checked ? 'bg-[#2E9E9A] border-[#2E9E9A]' : 'border-[#2E9E9A] bg-white'}`}
                  >
                    {checked && <div className="w-2 h-2 rounded-full bg-white" />}
                  </button>

                  {/* Image — 1:1 square */}
                  <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                    {product.image_url ? (
                      <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center text-2xl">🍫</div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm line-clamp-2 leading-tight">{product.name}</p>
                    <p className="text-secondary font-bold text-sm mt-0.5">{Number(product.price).toLocaleString()}đ</p>
                    <p className="text-xs text-muted-foreground">{(product.price * quantity).toLocaleString()}đ</p>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <button onClick={() => removeFromCart(product.id)} className="text-muted-foreground hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-1 border border-border rounded-lg overflow-hidden">
                      <button onClick={() => updateQuantity(product.id, quantity - 1)} className="w-7 h-7 flex items-center justify-center text-lg font-bold text-muted-foreground hover:bg-muted">−</button>
                      <span className="w-7 text-center text-sm font-bold">{quantity}</span>
                      <button onClick={() => updateQuantity(product.id, quantity + 1)} className="w-7 h-7 flex items-center justify-center text-lg font-bold text-muted-foreground hover:bg-muted">+</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="bg-card rounded-2xl border border-border p-4 space-y-2 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Tạm tính ({checkedCount} sản phẩm được chọn)</span>
              <span>{checkedSubtotal.toLocaleString()}đ</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Phí giao hàng</span>
              <span>{SHIPPING_FEE.toLocaleString()}đ</span>
            </div>
            <div className="flex justify-between font-bold text-base border-t border-border pt-2">
              <span>Tổng cộng</span>
              <span className="text-secondary">{(checkedSubtotal + SHIPPING_FEE).toLocaleString()}đ</span>
            </div>
          </div>
        </>
      )}

      {items.length > 0 && (
        <div className="fixed left-0 right-0 bg-white border-t z-50" style={{ bottom: 60, borderColor: '#E8D5C0', boxShadow: '0 -4px 20px rgba(61,28,2,0.1)', padding: '12px 16px' }}>
          <div className="max-w-lg mx-auto flex items-center justify-between gap-3">
            <div>
              <div style={{ fontSize: 12, color: '#9C7A5A', marginBottom: 2 }}>Đã chọn {checkedCount} sản phẩm</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#3D1C02' }}>{(checkedSubtotal + SHIPPING_FEE).toLocaleString()}đ</div>
            </div>
            <button
              onClick={handleCheckout}
              disabled={checkedItems.length === 0}
              style={{
                background: checkedItems.length === 0 ? '#CCC' : '#2E9E9A',
                color: '#ffffff', border: 'none', borderRadius: 25,
                padding: '12px 24px', fontSize: 14, fontWeight: 700,
                cursor: checkedItems.length === 0 ? 'not-allowed' : 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Thanh toán →
            </button>
          </div>
        </div>
      )}
      <LoginPromptSheet
        open={loginPrompt}
        onClose={() => setLoginPrompt(false)}
        message="Đăng nhập để thanh toán đơn hàng của bạn"
      />
    </div>
  );
}