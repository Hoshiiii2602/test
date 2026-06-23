import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export default function OrderItemsSummary({ orderItems, setOrderItems }) {
  const [open, setOpen] = useState(true);
  const subtotal = orderItems.reduce((s, i) => s + i.product.price * i.qty, 0);

  const updateQty = (productId, delta) => {
    setOrderItems(prev => prev.map(i =>
      i.product.id === productId ? { ...i, qty: Math.max(1, i.qty + delta) } : i
    ));
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-4" style={{ border: '1px solid hsl(var(--border))' }}>
      {/* Header */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3.5"
        style={{ color: '#3D1C02' }}
      >
        <span className="font-medium text-sm">
          🛍️ Sản phẩm đã đặt
          {!open && (
            <span className="text-muted-foreground font-normal ml-1">
              ({orderItems.length} món) · {subtotal.toLocaleString()}đ
            </span>
          )}
        </span>
        <span className="transition-transform duration-200" style={{ transform: open ? 'rotate(0deg)' : 'rotate(0deg)' }}>
          {open
            ? <ChevronUp className="w-4 h-4 text-muted-foreground" />
            : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </span>
      </button>

      {open && (
        <>
          {orderItems.map(({ product, qty }, idx) => (
            <div
              key={product.id}
              className="flex items-center gap-3 px-4 py-3"
              style={{
                borderTop: '0.5px solid hsl(var(--border))',
              }}
            >
              {/* Thumbnail */}
              <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0">
                {product.image_url
                  ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full bg-muted flex items-center justify-center text-xl">🍫</div>}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[13px] leading-tight line-clamp-2" style={{ color: '#3D1C02' }}>{product.name}</p>
                <p className="text-[12px] text-muted-foreground mt-0.5">{Number(product.price).toLocaleString()}đ / cái</p>
              </div>

              {/* Quantity selector + line total */}
              <div className="flex flex-col items-end gap-1 shrink-0">
                <p className="text-[12px] font-semibold" style={{ color: '#C47A2B' }}>
                  {(product.price * qty).toLocaleString()}đ
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQty(product.id, -1)}
                    disabled={qty <= 1}
                    className="w-7 h-7 rounded-full border-2 flex items-center justify-center font-bold text-sm transition-opacity"
                    style={{
                      borderColor: '#3D1C02',
                      color: '#3D1C02',
                      opacity: qty <= 1 ? 0.3 : 1,
                      pointerEvents: qty <= 1 ? 'none' : 'auto',
                    }}
                  >
                    −
                  </button>
                  <span className="font-bold text-[14px] min-w-[28px] text-center">{qty}</span>
                  <button
                    onClick={() => updateQty(product.id, 1)}
                    className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-sm active:scale-90 transition-transform"
                    style={{ background: '#3D1C02', color: '#E8B84B' }}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Subtotal row */}
          <div
            className="flex items-center justify-between px-4 py-3"
            style={{ borderTop: '0.5px solid hsl(var(--border))', background: '#FDF6EC' }}
          >
            <span className="text-sm text-muted-foreground">Tạm tính:</span>
            <span className="text-sm font-bold" style={{ color: '#3D1C02' }}>{subtotal.toLocaleString()}đ</span>
          </div>
        </>
      )}
    </div>
  );
}