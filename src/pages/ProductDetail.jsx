import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ProductCheckout from '@/components/product/ProductCheckout';
import { useCart } from '@/lib/CartContext';
import { toast } from 'sonner';
import SaynamaLogo from '@/components/shared/SaynamaLogo';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, totalItems } = useCart();
  const [qty, setQty] = useState(1);
  // Auto-reopen checkout if returning from /gift-add with pending gift data
  const [checkoutOpen, setCheckoutOpen] = useState(() => !!sessionStorage.getItem('pendingGiftData'));
  const [imgIndex, setImgIndex] = useState(0);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products-active'],
    queryFn: () => base44.entities.Product.filter({ is_active: true }),
  });

  const product = products.find(p => p.id === id);
  const allImages = product ? [product.image_url, ...(product.extra_images || [])].filter(Boolean) : [];
  const related = products.filter(p => p.id !== id && p.category === product?.category).slice(0, 3);
  const [lightboxImg, setLightboxImg] = useState(null);

  if (isLoading) {
    return (
      <div className="max-w-lg mx-auto px-4 pt-6">
        <div className="aspect-square skeleton-warm rounded-2xl mb-4" />
        <div className="h-6 skeleton-warm rounded mb-2 w-3/4" />
        <div className="h-4 skeleton-warm rounded w-1/2" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-lg mx-auto px-4 pt-20 text-center">
        <p className="text-muted-foreground">Sản phẩm không tồn tại.</p>
        <button onClick={() => navigate('/products')} className="mt-4 text-secondary font-semibold text-sm">← Quay lại sản phẩm</button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto min-h-screen" style={{ background: 'var(--t-app-bg,#FDF6EC)', paddingBottom: checkoutOpen ? 0 : '100px' }}>
      {/* Header */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 999,
        backgroundColor: 'var(--t-app-bg,#FDF6EC)', borderBottom: '1px solid var(--t-border-color,#E8D5C0)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 16px', height: 52, width: '100%',
      }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#3D1C02', padding: 8, display: 'flex', alignItems: 'center' }}>←</button>

        <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <SaynamaLogo size={28} />
          <span style={{ fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 16, color: '#3D1C02', letterSpacing: 2 }}>SAYNAMA</span>
        </div>

        <button onClick={() => navigate('/cart')} className="relative w-10 h-10 rounded-full bg-white border border-[#EDD9C0] shadow-sm flex items-center justify-center" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <div className="relative w-10 h-10 rounded-full bg-white border border-[#EDD9C0] shadow-sm flex items-center justify-center">
            <ShoppingCart className="w-5 h-5 text-[#3D1C02]" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white cart-badge-bounce"
                style={{ background: '#3D1C02' }}>
                {totalItems > 9 ? '9+' : totalItems}
              </span>
            )}
          </div>
        </button>
      </div>

      {/* Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center"
          onClick={() => setLightboxImg(null)}
        >
          <button className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
            <X className="w-5 h-5 text-white" />
          </button>
          <img
            src={lightboxImg}
            alt=""
            className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl"
            style={{ animation: 'pageEnter 0.25s ease' }}
          />
        </div>
      )}

      {/* Image gallery — 1:1 square */}
      {allImages.length > 0 ? (
        <div>
          <div className="w-full aspect-square overflow-hidden cursor-zoom-in bg-white" onClick={() => setLightboxImg(allImages[imgIndex])}>
            <img
              src={allImages[imgIndex]}
              alt={product.name}
              className="w-full h-full object-contain transition-transform duration-300 active:scale-105"
            />
          </div>
          {allImages.length > 1 && (
            <div className="flex gap-2 px-4 mt-2">
              {allImages.map((img, i) => (
                <button key={i} onClick={() => setImgIndex(i)} className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all shrink-0 ${imgIndex === i ? 'border-[#C47A2B] scale-105' : 'border-transparent opacity-70'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="w-full aspect-square bg-gradient-to-br from-[#3D1C02]/10 to-[#C47A2B]/20 flex items-center justify-center text-6xl">🍫</div>
      )}

      <div className="px-4 pt-5 space-y-5">
        {/* Name & price */}
        <div>
          {product.category && (
            <span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--t-gold-color,#C47A2B)' }}>{product.category}</span>
          )}
          <h1 className="font-heading text-2xl font-bold mt-1" style={{ color: 'var(--t-text-primary,#1E0F00)' }}>{product.name}</h1>
          <p className="text-2xl font-bold mt-1" style={{ color: 'var(--t-product-price,#C47A2B)' }}>{Number(product.price).toLocaleString()}đ</p>
          {product.status === 'out_of_stock' ? (
            <span className="inline-block mt-1 text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">Hết hàng</span>
          ) : (
            <span className="inline-block mt-1 text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">Còn hàng ✓</span>
          )}
        </div>

        {/* Description */}
        {product.description && (
          <div>
            <h3 className="font-heading font-bold text-sm mb-2">Mô tả sản phẩm</h3>
            <div className="text-sm text-muted-foreground leading-relaxed prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: product.description }} />
          </div>
        )}

        {/* Ingredients */}
        {product.ingredients && (
          <div>
            <h3 className="font-heading font-bold text-sm mb-2">Thành phần</h3>
            <div className="text-sm text-muted-foreground prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: product.ingredients }} />
          </div>
        )}

        {/* Specs */}
        {(product.weight || product.dimensions || product.shelf_life || product.storage) && (
          <div>
            <h3 className="font-heading font-bold text-sm mb-2">Thông số</h3>
            <div className="bg-muted rounded-xl overflow-hidden">
              {[
                ['Khối lượng', product.weight],
                ['Kích thước hộp', product.dimensions],
                ['Hạn sử dụng', product.shelf_life],
                ['Bảo quản', product.storage],
              ].filter(([, v]) => v).map(([label, value]) => (
                <div key={label} className="flex gap-3 px-4 py-2.5 border-b border-border last:border-0">
                  <span className="text-xs text-muted-foreground w-28 shrink-0">{label}</span>
                  <span className="text-xs font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Related */}
        {related.length > 0 && (
          <div>
            <h3 className="font-heading font-bold text-sm mb-3">Có thể bạn thích</h3>
            <div className="grid grid-cols-3 gap-2">
              {related.map(p => (
                <button key={p.id} onClick={() => { navigate(`/products/${p.id}`); setImgIndex(0); }} className="bg-card rounded-xl border border-border overflow-hidden text-left">
                  <div className="w-full aspect-square overflow-hidden">
                    {p.image_url ? (
                      <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center text-2xl">🍫</div>
                    )}
                  </div>
                  <div className="p-2">
                    <p className="text-[10px] font-semibold leading-tight line-clamp-2">{p.name}</p>
                    <p className="text-[10px] text-secondary font-bold mt-0.5">{Number(p.price).toLocaleString()}đ</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky bottom bar — only when NOT in checkout */}
      {!checkoutOpen && (
        <div className="fixed bottom-0 left-0 right-0 px-4 py-3" style={{ zIndex: 999, background: 'var(--t-card-bg,#FFFFFF)', borderTop: '1px solid var(--t-border-color,#EDD9C0)' }}>
          <div className="max-w-lg mx-auto flex items-center gap-3">
            <div className="flex items-center border border-[#EDD9C0] rounded-xl overflow-hidden shrink-0"style={{ borderColor: '#2E9E9A', borderWidth: '1px', borderStyle: 'solid' }}>
              <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-9 h-9 flex items-center justify-center text-lg font-bold text-[#2E9E9A] hover:bg-[#2E9E9A]">−</button>
              <span className="w-8 text-center text-sm font-bold text-[#3D1C02]">{qty}</span>
              <button onClick={() => setQty(q => q + 1)} className="w-9 h-9 flex items-center justify-center text-lg font-bold text-[#2E9E9A] hover:bg-[#2E9E9A]">+</button>
            </div>
            <button
              disabled={product.status === 'out_of_stock'}
              onClick={() => { addToCart(product, qty); toast.success('Đã thêm vào giỏ hàng ✓'); }}
              className="w-10 h-10 flex items-center justify-center rounded-xl border border-[#DEF6F5] hover:bg-[#2E9E9A] disabled:opacity-40 shrink-0"
            >
              <ShoppingCart className="w-4 h-4 text-[#3D1C02]" />
            </button>
            <button
              disabled={product.status === 'out_of_stock'}
              onClick={() => setCheckoutOpen(true)}
              className="flex-1 h-10 rounded-xl text-sm font-semibold disabled:opacity-40"
              style={product.status !== 'out_of_stock' ? { background: 'var(--t-btn-primary-bg,#3D1C02)', color: 'var(--t-btn-primary-text,#E8B84B)' } : { background: '#EDD9C0', color: '#9C7A5A' }}
            >
              {product.status === 'out_of_stock' ? 'Hết hàng' : 'Mua ngay'}
            </button>
          </div>
        </div>
      )}

      {checkoutOpen && (
        <ProductCheckout
          product={product}
          quantity={qty}
          onClose={() => setCheckoutOpen(false)}
        />
      )}
    </div>
  );
}