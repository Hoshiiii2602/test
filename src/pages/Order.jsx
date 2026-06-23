import React, { useState, useRef, useMemo, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, ShoppingBag } from 'lucide-react';
import EmptyState from '@/components/shared/EmptyState';
import { useCart } from '@/lib/CartContext';
import { toast } from 'sonner';
import ProductCheckout from '@/components/product/ProductCheckout';
import PickupOrderTab from '@/components/order/PickupOrderTab';
import LoginPromptSheet from '@/components/shared/LoginPromptSheet';

function FlyToCart({ startPos, onDone }) {
  React.useEffect(() => {
    const t = setTimeout(onDone, 700);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <span style={{ position: 'fixed', left: startPos.x, top: startPos.y, zIndex: 9999, fontSize: 22, animation: 'flyToCart 0.65s cubic-bezier(0.25,0.46,0.45,0.94) forwards', pointerEvents: 'none' }}>
      🍫
    </span>
  );
}

export default function Order() {
  const [activeTab, setActiveTab] = useState('shop');
  const [activeCat, setActiveCat] = useState('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);
  const navigate = useNavigate();
  const { addToCart, totalItems } = useCart();
  const [flyAnim, setFlyAnim] = useState(null);
  const [checkoutProduct, setCheckoutProduct] = useState(null);
  const [loginPrompt, setLoginPrompt] = useState(false);
  const [loginMessage, setLoginMessage] = useState('');
  const { data: me } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me(), retry: false });

  const requireAuth = (message, action) => {
    if (!me) { setLoginMessage(message); setLoginPrompt(true); return; }
    action();
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('focus') === 'search') {
      setTimeout(() => searchInputRef.current?.focus(), 300);
    }
  }, []);

  const { data: products = [] } = useQuery({
    queryKey: ['products-active'],
    queryFn: () => base44.entities.Product.filter({ is_active: true }),
  });

  const { data: groups = [] } = useQuery({
    queryKey: ['product-groups'],
    queryFn: () => base44.entities.ProductGroup.list('sort_order'),
  });

  const cats = ['Tất cả', ...groups.map(g => g.name)];
  const catFiltered = activeCat === 'Tất cả' ? products : products.filter(p => p.category === activeCat);
  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return catFiltered;
    const q = searchQuery.toLowerCase();
    return products.filter(p =>
      p.name?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.ingredients?.toLowerCase().includes(q)
    );
  }, [searchQuery, catFiltered, products]);

  const handleAddToCart = (e, product) => {
    e.stopPropagation();
    if (product.status === 'out_of_stock') { toast.error('Sản phẩm đã hết hàng'); return; }
    const rect = e.currentTarget.getBoundingClientRect();
    setFlyAnim({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    addToCart(product, 1);
    toast.success('Đã thêm vào giỏ hàng!');
  };

  return (
    <div className="max-w-lg mx-auto pb-6" style={{ background: 'var(--t-app-bg, #FDF6EC)', minHeight: '100vh' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-6 pb-1">
        <div>
          <h1 className="font-heading text-xl font-bold" style={{ color: 'var(--t-text-primary,#3D1C02)' }}>Đặt hàng 🍫</h1>
          <p className="text-xs" style={{ color: 'var(--t-text-secondary,#9C7A5A)' }}>Chocolate thủ công Saynama</p>
        </div>
        <Link to="/cart" className="relative w-10 h-10 rounded-full bg-white border border-[#EDD9C0] shadow-sm flex items-center justify-center">
          <ShoppingCart className="w-5 h-5 text-[#3D1C02]" />
          {totalItems > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white cart-badge-bounce"
              style={{ background: '#3D1C02' }}>
              {totalItems > 9 ? '9+' : totalItems}
            </span>
          )}
        </Link>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-2 px-4 pt-2 pb-0">
        <button
          onClick={() => setActiveTab('shop')}
          className="flex-1 py-2 rounded-xl text-xs font-bold transition-all"
          style={activeTab === 'shop' ? { background: '#2E9E9A', color: '#ffffff' } : { background: '#ffffff', color: '#2E9E9A' }}
        >
           Mua ngay
        </button>
        <button
          onClick={() => requireAuth('Đăng nhập để đặt trước tại quầy', () => setActiveTab('pickup'))}
          className="flex-1 py-2 rounded-xl text-xs font-bold transition-all"
          style={activeTab === 'pickup' ? { background: '#2E9E9A', color: '#ffffff' } : { background: '#ffffff', color: '#2E9E9A' }}
        >
           Đặt trước tại quầy
        </button>
      </div>

      {activeTab === 'pickup' && (
        <div className="px-4 pt-4">
          <PickupOrderTab />
        </div>
      )}

      <LoginPromptSheet open={loginPrompt} onClose={() => setLoginPrompt(false)} message={loginMessage} />

      {activeTab === 'shop' && (
        <>
          {/* Search bar */}
          <div style={{ padding: '8px 16px', position: 'sticky', top: 0, zIndex: 10, background: 'var(--t-app-bg,#FDF6EC)' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              background: 'var(--t-card-bg,#FFFFFF)', borderRadius: 25, padding: '10px 16px',
              border: `1.5px solid ${searchQuery ? 'var(--t-gold-color,#C47A2B)' : 'var(--t-border-color,#E8D5C0)'}`,
              boxShadow: searchQuery ? '0 2px 8px rgba(196,122,43,0.15)' : 'none',
              transition: 'all 0.2s',
            }}>
              <span style={{ fontSize: 15, color: searchQuery ? 'var(--t-gold-color,#C47A2B)' : '#AAA', flexShrink: 0 }}>🔍</span>
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm sản phẩm..."
                style={{ flex: 1, border: 'none', outline: 'none', fontSize: 14, color: 'var(--t-text-primary,#3D1C02)', background: 'transparent', fontFamily: 'inherit' }}
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} style={{ background: 'var(--t-border-color,#E8D5C0)', border: 'none', borderRadius: '50%', width: 20, height: 20, cursor: 'pointer', fontSize: 11, color: 'var(--t-text-primary,#3D1C02)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>✕</button>
              )}
            </div>
            {searchQuery && (
              <div style={{ fontSize: 11, color: 'var(--t-text-secondary,#9C7A5A)', marginTop: 6, paddingLeft: 4 }}>
                {filtered.length > 0 ? `Tìm thấy ${filtered.length} sản phẩm cho "${searchQuery}"` : `Không tìm thấy sản phẩm nào cho "${searchQuery}"`}
              </div>
            )}
          </div>

          {/* Category filter — hide when searching */}
          {!searchQuery && (
            <div className="flex gap-2 overflow-x-auto px-4 pb-2 my-1 no-scrollbar">
              {cats.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCat(cat)}
                  className="shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all"
                  style={activeCat === cat
                    ? { background: '#2E9E9A', color: '#ffffff' }
                    : { background: '#ffffff', color: '#2E9E9A' }}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {flyAnim && <FlyToCart startPos={flyAnim} onDone={() => setFlyAnim(null)} />}
          {checkoutProduct && <ProductCheckout product={checkoutProduct} quantity={1} onClose={() => setCheckoutProduct(null)} />}

          {searchQuery && filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 20px' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#3D1C02', marginBottom: 8 }}>Không tìm thấy "{searchQuery}"</div>
              <div style={{ fontSize: 13, color: '#9C7A5A', marginBottom: 20 }}>Thử tìm với từ khóa khác nhé</div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                {['Chocolate', 'Dark', 'Gift Box', 'Mochi'].map(s => (
                  <button key={s} onClick={() => setSearchQuery(s)} style={{ background: '#FDF6EC', border: '1px solid #C47A2B', borderRadius: 20, padding: '6px 14px', fontSize: 12, color: '#C47A2B', cursor: 'pointer' }}>{s}</button>
                ))}
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-4"><EmptyState icon={ShoppingBag} title="Chưa có sản phẩm" description="Sản phẩm sẽ sớm được cập nhật" /></div>
          ) : (
            <div className="px-4 grid grid-cols-2 gap-3 mt-2">
              {filtered.map((p, i) => (
                <div
                   key={p.id}
                   className="rounded-2xl overflow-hidden shadow-sm stagger-item"
                   style={{ background: 'var(--t-card-bg,#FFFFFF)', border: '1px solid var(--t-product-border,#EDD9C0)', animationDelay: `${i * 55}ms` }}
                 >
                  <button onClick={() => navigate(`/products/${p.id}`)} className="w-full text-left block">
                    {p.image_url ? (
                      <img src={p.image_url} alt={p.name} className="w-full h-36 object-cover" />
                    ) : (
                      <div className="w-full h-36 flex items-center justify-center text-4xl" style={{ background: 'linear-gradient(135deg,#f5e6d0,#edd9c0)' }}>🍫</div>
                    )}
                    <div className="px-3 pt-2.5 pb-1">
                      {p.category && <span className="text-[9px] font-bold text-[#C47A2B] uppercase tracking-wide">{p.category}</span>}
                      <p className="font-semibold text-sm text-[#3D1C02] leading-tight mt-0.5 line-clamp-2">{p.name}</p>
                      <p className="font-bold text-sm mt-1" style={{ color: 'var(--t-product-price,#C47A2B)' }}>{Number(p.price).toLocaleString()}đ</p>
                    </div>
                  </button>
                  <div className="px-3 pb-3 flex gap-1.5">
                    <button
                      onClick={(e) => handleAddToCart(e, p)}
                      disabled={p.status === 'out_of_stock'}
                      className="w-9 h-8 flex items-center justify-center rounded-lg border border-[#EDD9C0] hover:bg-[#F5E6D0] disabled:opacity-40 shrink-0"
                    >
                      <ShoppingCart className="w-4 h-4 text-[#3D1C02]" />
                    </button>
                    {p.status === 'out_of_stock' || p.stock === 0 ? (
                      <a
                        href="https://zalo.me/0000000000"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 h-8 rounded-lg text-xs font-semibold flex items-center justify-center"
                        style={{ background: '#F59E0B', color: '#ffffff' }}
                        onClick={e => e.stopPropagation()}
                      >
                        📞 Liên hệ
                      </a>
                    ) : (
                      <button
                        onClick={(e) => { e.stopPropagation(); requireAuth('Đăng nhập để mua sản phẩm', () => setCheckoutProduct(p)); }}
                        className="flex-1 h-8 rounded-lg text-xs font-semibold"
                        style={{ background: '#2E9E9A', color: '#ffffff' }}
                      >
                        Mua ngay
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}