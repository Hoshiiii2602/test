import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { Plus, Minus, ShoppingBag, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import EmptyState from '@/components/shared/EmptyState';

function ProductDetailModal({ product, onClose, onAdd }) {
  const modal = (
    <div
      className="fixed inset-0 flex items-end justify-center"
      style={{ background: 'rgba(0,0,0,0.55)', zIndex: 9999 }}
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-lg rounded-t-3xl overflow-y-auto"
        style={{ maxHeight: '85vh' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Image */}
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="w-full h-56 object-cover" />
        ) : (
          <div className="w-full h-48 bg-gray-100 flex items-center justify-center text-6xl">🍫</div>
        )}

        {/* Content */}
        <div className="px-5 pt-4 pb-8">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 pr-3">
              <h3 className="font-heading font-bold text-lg leading-tight">{product.name}</h3>
              <p className="font-bold text-base mt-1" style={{ color: '#2E9E9A' }}>
                {product.price.toLocaleString()}đ
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0 mt-1"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>

          {product.description && (
            <div
              className="text-sm text-gray-500 mt-2 mb-3 leading-relaxed prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: product.description }}
            />
          )}
          {product.weight && <p className="text-xs text-gray-400 mb-1">Khối lượng: {product.weight}</p>}
          {product.shelf_life && <p className="text-xs text-gray-400 mb-1">Hạn sử dụng: {product.shelf_life}</p>}
          {product.storage && <p className="text-xs text-gray-400 mb-3">Bảo quản: {product.storage}</p>}

          <Button
            onClick={() => { onAdd(product); onClose(); }}
            className="w-full h-11 rounded-xl font-bold text-base mt-3"
            style={{ background: '#2E9E9A', color: '#ffffff' }}
          >
            + Thêm vào giỏ
          </Button>
        </div>
      </div>
    </div>
  );

  return ReactDOM.createPortal(modal, document.body);
}

export default function GiftProductPicker({ products, cartItems, setCartItems, onNext }) {
  const [detailProduct, setDetailProduct] = useState(null);

  const getQty = (id) => cartItems.find(i => i.id === id)?.quantity || 0;

  const updateCart = (product, delta) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (!existing) {
        if (delta > 0) return [...prev, { ...product, quantity: 1 }];
        return prev;
      }
      const newQty = existing.quantity + delta;
      if (newQty <= 0) return prev.filter(i => i.id !== product.id);
      return prev.map(i => i.id === product.id ? { ...i, quantity: newQty } : i);
    });
  };

  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <div>
      <h2 className="font-heading font-semibold mb-3">Chọn sản phẩm</h2>

      {products.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="Chưa có sản phẩm" description="Danh mục sản phẩm sẽ sớm được cập nhật" />
      ) : (
        <div className="grid grid-cols-2 gap-3 mb-5">
          {products.map(product => {
            const qty = getQty(product.id);
            return (
              <div key={product.id} className="bg-card rounded-xl border border-border overflow-hidden">
                {/* Thumbnail — click to open detail */}
                <div className="cursor-pointer" onClick={() => setDetailProduct(product)}>
                  {product.image_url ? (
                    <img
                      src={product.thumbnail_url || product.image_url}
                      alt={product.name}
                      className="w-full h-32 object-cover"
                    />
                  ) : (
                    <div className="w-full h-32 bg-muted flex items-center justify-center text-3xl">🍫</div>
                  )}
                </div>

                <div className="p-3">
                  <p
                    className="font-semibold text-sm leading-tight mb-1 cursor-pointer"
                    onClick={() => setDetailProduct(product)}
                  >
                    {product.name}
                  </p>
                  <p className="font-bold text-sm" style={{ color: '#2E9E9A' }}>
                    {product.price.toLocaleString()}đ
                  </p>

                  {qty === 0 ? (
                    <Button
                      size="sm"
                      onClick={() => updateCart(product, 1)}
                      className="w-full mt-2 h-8 rounded-lg text-xs font-bold"
                      style={{ background: '#2E9E9A', color: '#ffffff' }}
                    >
                      Thêm
                    </Button>
                  ) : (
                    <div className="flex items-center justify-between mt-2">
                      <button
                        onClick={() => updateCart(product, -1)}
                        className="w-7 h-7 rounded-full bg-muted flex items-center justify-center"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-bold text-sm" style={{ color: '#2E9E9A' }}>{qty}</span>
                      <button
                        onClick={() => updateCart(product, 1)}
                        className="w-7 h-7 rounded-full flex items-center justify-center"
                        style={{ background: '#2E9E9A' }}
                      >
                        <Plus className="w-3.5 h-3.5 text-white" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {cartItems.length > 0 && (
        <div className="sticky bottom-4 bg-card border border-border rounded-2xl p-4 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">
              {cartItems.reduce((s, i) => s + i.quantity, 0)} sản phẩm
            </span>
            <span className="font-bold" style={{ color: '#2E9E9A' }}>{subtotal.toLocaleString()}đ</span>
          </div>
          <Button
            onClick={onNext}
            className="w-full h-11 rounded-xl font-semibold"
            style={{ background: '#2E9E9A', color: '#ffffff' }}
          >
            Tiếp theo →
          </Button>
        </div>
      )}

      {detailProduct && (
        <ProductDetailModal
          product={detailProduct}
          onClose={() => setDetailProduct(null)}
          onAdd={(p) => updateCart(p, 1)}
        />
      )}
    </div>
  );
}