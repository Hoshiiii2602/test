import React, { useState, useRef, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import EmptyState from '@/components/shared/EmptyState';
import { useCart } from '@/lib/CartContext';
import { toast } from 'sonner';
import ProductCheckout from '@/components/product/ProductCheckout';

// Flying cart animation
function FlyToCart({ startPos, onDone }) {
  React.useEffect(() => {
    const t = setTimeout(onDone, 700);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <span
      style={{
        position: 'fixed',
        left: startPos.x,
        top: startPos.y,
        zIndex: 9999,
        fontSize: 22,
        animation: 'flyToCart 0.65s cubic-bezier(0.25,0.46,0.45,0.94) forwards',
        pointerEvents: 'none',
      }}
    >🍫</span>
  );
}

export default function Products() {
  const [activeCat, setActiveCat] = useState('Tất cả');
  const navigate = useNavigate();
  const { addToCart, totalItems } = useCart();
  const [flyAnim, setFlyAnim] = useState(null);
  const cartIconRef = useRef(null);

  const { data: products = [] } = useQuery({
    queryKey: ['products-active'],
    queryFn: () => base44.entities.Product.filter({ is_active: true }),
  });

  const { data: groups = [] } = useQuery({
    queryKey: ['product-groups'],
    queryFn: () => base44.entities.ProductGroup.list('sort_order'),
  });

  const cats = ['Tất cả', ...groups.map(g => g.name)];

  const filtered = activeCat === 'Tất cả'
    ? products
    : products.filter(p => p.category === activeCat);

  const [checkoutProduct, setCheckoutProduct] = useState(null);

  const handleAddToCart = (e, product) => {
    e.stopPropagation();
    if (product.status === 'out_of_stock') { toast.error('Sản phẩm đã hết hàng'); return; }
    // fly animation
    const rect = e.currentTarget.getBoundingClientRect();
    setFlyAnim({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    addToCart(product, 1);
    toast.success(`Đã thêm vào giỏ hàng!`);
  };

  const handleBuyNow = (e, product) => {
    e.stopPropagation();
    if (product.status === 'out_of_stock') return;
    setCheckoutProduct(product);
  };

  return (
    <div className="max-w-lg mx-auto px-4 pt-6 pb-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-1">
        <div>
          <h1 className="font-heading text-2xl font-bold">Sản phẩm 🍫</h1>
          <p className="text-sm text-muted-foreground">Chocolate thủ công Saynama</p>
        </div>
        <Link ref={cartIconRef} to="/cart" className="relative w-10 h-10 rounded-full bg-muted flex items-center justify-center transition-transform active:scale-90">
          <ShoppingCart className="w-5 h-5" />
          {totalItems > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-secondary text-white text-[10px] font-bold rounded-full flex items-center justify-center cart-badge-bounce">
              {totalItems > 9 ? '9+' : totalItems}
            </span>
          )}
        </Link>
      </div>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 my-4">
        {cats.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCat(cat)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              activeCat === cat ? 'text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
            style={activeCat === cat ? { background: '#2E9E9A', color: '#ffffff' } : { background: '#ffffff', color: '#2E9E9A', border: '1px solid #2E9E9A' }}
          >
            {cat}
          </button>
        ))}
      </div>

      {flyAnim && <FlyToCart startPos={flyAnim} onDone={() => setFlyAnim(null)} />}

      {checkoutProduct && (
        <ProductCheckout product={checkoutProduct} quantity={1} onClose={() => setCheckoutProduct(null)} />
      )}

      {filtered.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="Chưa có sản phẩm" description="Sản phẩm sẽ sớm được cập nhật" />
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {filtered.map((p, i) => (
            <div
              key={p.id}
              className="bg-card rounded-2xl border border-border overflow-hidden stagger-item shadow-sm hover:shadow-md transition-shadow"
              style={{ animationDelay: `${i * 55}ms` }}
            >
              <button onClick={() => navigate(`/products/${p.id}`)} className="w-full text-left block">
                <div style={{ width: '100%', aspectRatio: '4/3', background: '#fff', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {(p.thumbnail_url || p.image_url) ? (
                    <img
                      src={p.thumbnail_url || p.image_url}
                      alt={p.name}
                      style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
                    />
                  ) : (
                    <span style={{ fontSize: 36 }}>🍫</span>
                  )}
                </div>
                <div className="px-3 pt-2.5 pb-1">
                  {p.category && (
                    <span className="text-[9px] font-bold text-[#C47A2B] uppercase tracking-wide">{p.category}</span>
                  )}
                  <p className="font-semibold text-sm leading-tight mt-0.5 line-clamp-2">{p.name}</p>
                  <p className="text-secondary font-bold text-sm mt-1">{Number(p.price).toLocaleString()}đ</p>
                </div>
              </button>
              <div className="px-3 pb-3 flex gap-1.5">
                <button
                  onClick={(e) => handleAddToCart(e, p)}
                  disabled={p.status === 'out_of_stock'}
                  className="w-9 h-8 flex items-center justify-center rounded-lg border border-border hover:bg-muted disabled:opacity-40 shrink-0"
                  title="Thêm vào giỏ"
                >
                  <ShoppingCart className="w-4 h-4" />
                </button>
                <Button
                  onClick={(e) => handleBuyNow(e, p)}
                  disabled={p.status === 'out_of_stock'}
                  size="sm"
                  className="flex-1 h-8 rounded-lg text-xs"
                  style={p.status !== 'out_of_stock' ? { background: '#2E9E9A', color: '#ffffff' } : {}}
                >
                  {p.status === 'out_of_stock' ? 'Hết hàng' : 'Mua ngay'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}