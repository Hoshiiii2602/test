import React, { useState, useRef, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, ChevronRight, Gift, ShoppingBag, ShoppingCart, Search, X } from 'lucide-react';
import { useCart } from '@/lib/CartContext';
import { format } from 'date-fns';
import MiniMemberCard from '@/components/home/MiniMemberCard';
import HomeRewardSection from '@/components/home/HomeRewardSection';
import { ensureArray } from '@/lib/ensureArray';

// ─── Design tokens (từ CSS variables do ThemeContext inject) ──
const T = {
  get bg()      { return getComputedStyle(document.documentElement).getPropertyValue('--t-app-bg').trim() || '#FDF8F3'; },
  get text()    { return getComputedStyle(document.documentElement).getPropertyValue('--t-text-primary').trim() || '#1E0F00'; },
  get eyebrow() { return getComputedStyle(document.documentElement).getPropertyValue('--t-text-eyebrow').trim() || '#B08D6A'; },
  get gold()    { return getComputedStyle(document.documentElement).getPropertyValue('--t-gold-color').trim() || '#C8832A'; },
  get card()    { return getComputedStyle(document.documentElement).getPropertyValue('--t-card-bg').trim() || '#FFFFFF'; },
  get border()  { return getComputedStyle(document.documentElement).getPropertyValue('--t-border-color').trim() || '#EDE4D8'; },
  get surface() { return getComputedStyle(document.documentElement).getPropertyValue('--t-surface-color').trim() || '#F5EDE0'; },
};

const CAT_STYLE = {
  dark:    { bg: '#2E9E9A', color: '#FFFFFF' },
  milk:    { bg: '#2E9E9A', color: '#FFFFFF' },
  gift:    { bg: '#2E9E9A', color: '#FFFFFF' },
  truffle: { bg: '#2E9E9A', color: '#FFFFFF' },
};
function getCatStyle(cat = '') {
  const c = cat.toLowerCase();
  if (c.includes('dark') || c.includes('đen')) return CAT_STYLE.dark;
  if (c.includes('milk') || c.includes('sữa')) return CAT_STYLE.milk;
  if (c.includes('gift') || c.includes('quà') || c.includes('hộp')) return CAT_STYLE.gift;
  if (c.includes('truffle')) return CAT_STYLE.truffle;
  return CAT_STYLE.dark;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 11) return 'Chào buổi sáng,';
  if (h < 17) return 'Chào buổi chiều,';
  return 'Chào buổi tối,';
}

function SectionHeader({ eyebrow, title, linkTo }) {
  return (
    <div style={{ paddingInline: 24, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 16 }}>
      <div>
        <p style={{ margin: 0, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: T.eyebrow }}>{eyebrow}</p>
        <p style={{ margin: '4px 0 0', fontSize: 22, fontWeight: 800, color: T.text, lineHeight: 1.0, fontFamily: 'var(--font-heading)' }}>{title}</p>
      </div>
      {linkTo && (
        <Link to={linkTo} style={{ fontSize: 12, fontWeight: 600, color: T.gold, textDecoration: 'none', paddingBottom: 2 }}>
          Xem tất cả →
        </Link>
      )}
    </div>
  );
}

function ProductCard({ p }) {
  const navigate = useNavigate();
  const cs = getCatStyle(p.category);
  return (
    <button
      onClick={() => navigate(`/products/${p.id}`)}
      className="active:scale-[0.97] transition-transform"
      style={{
        flexShrink: 0, width: 155, background: T.card, borderRadius: 16,
        border: `1px solid ${T.border}`, overflow: 'hidden', textAlign: 'left',
        boxShadow: '0 2px 16px rgba(61,32,16,0.06)', cursor: 'pointer',
      }}
    >
      <div style={{ width: '100%', height: 120, overflow: 'hidden', background: T.surface }}>
        {(p.thumbnail_url || p.image_url) ? (
          <img src={p.thumbnail_url || p.image_url} alt={p.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShoppingBag style={{ width: 28, height: 28, color: T.eyebrow, opacity: 0.4 }} />
          </div>
        )}
      </div>
      <div style={{ padding: 12 }}>
        {p.category && (
          <span style={{
            display: 'inline-block', fontSize: 9, fontWeight: 700, letterSpacing: '0.8px',
            textTransform: 'uppercase', padding: '2px 8px', borderRadius: 99,
            marginBottom: 6, background: cs.bg, color: cs.color,
          }}>{p.category}</span>
        )}
        <p style={{
          fontSize: 14, fontWeight: 600, color: T.text, lineHeight: 1.35, margin: 0,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
          minHeight: '2.7em',
        }}>{p.name}</p>
        <p style={{ fontSize: 14, fontWeight: 700, color: T.gold, margin: '6px 0 0' }}>
          {Number(p.price).toLocaleString()}đ
        </p>
      </div>
    </button>
  );
}

function NewsCard({ article, onClick }) {
  return (
    <button onClick={onClick} className="active:scale-[0.98] transition-transform"
      style={{
        display: 'flex', gap: 12, background: T.card, borderRadius: 12,
        padding: 12, border: `1px solid ${T.border}`,
        boxShadow: '0 2px 8px rgba(61,32,16,0.04)', textAlign: 'left', cursor: 'pointer', width: '100%',
      }}
    >
      <div style={{ width: 72, height: 72, borderRadius: 10, flexShrink: 0, overflow: 'hidden', background: T.surface, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {article.thumbnail_url
          ? <img src={article.thumbnail_url} alt={article.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <ShoppingBag style={{ width: 22, height: 22, color: T.gold, opacity: 0.6 }} />
        }
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 10, fontWeight: 700, color: T.gold, textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0 }}>{article.category}</p>
        <p style={{ fontSize: 14, fontWeight: 600, color: T.text, lineHeight: 1.35, margin: '4px 0 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{article.title}</p>
        <p style={{ fontSize: 11, color: T.eyebrow, margin: '6px 0 0' }}>{article.author}</p>
      </div>
    </button>
  );
}

function EventsBanner({ events, onEventClick, onViewAll }) {
  const [current, setCurrent] = useState(0);
  const timerRef = useRef(null);

  const startAutoSlide = () => {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrent(prev => (prev + 1) % events.length);
    }, 3500);
  };

  useEffect(() => {
    if (events.length > 1) startAutoSlide();
    return () => clearInterval(timerRef.current);
  }, [events.length]);

  const goTo = (index) => {
    setCurrent((index + events.length) % events.length);
    startAutoSlide();
  };

  if (!events.length) return null;

  const ev = events[current];
  const now = new Date();
  const isOngoing = new Date(ev.start_date) <= now && new Date(ev.end_date) >= now;

  return (
    <div style={{ paddingInline: 24, marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 10, fontWeight: 700, color: T.eyebrow, letterSpacing: '2px', textTransform: 'uppercase' }}>SỰ KIỆN ĐANG DIỄN RA</span>
        <span onClick={onViewAll} style={{ fontSize: 12, color: T.gold, cursor: 'pointer', fontWeight: 600 }}>Xem tất cả →</span>
      </div>
      <div style={{ position: 'relative' }}>
        <div
          onClick={() => onEventClick(ev)}
          style={{
            width: '100%', height: 200, borderRadius: 20, overflow: 'hidden', cursor: 'pointer',
            background: ev.banner_image
              ? 'transparent'
              : 'linear-gradient(135deg, #3D1C02 0%, #6B3A1F 60%, #C47A2B 100%)',
            position: 'relative',
          }}
        >
          {ev.banner_image && (
            <img src={ev.banner_image} alt={ev.name} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          )}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.65) 100%)' }} />
          <div style={{ position: 'absolute', inset: 0, padding: '14px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ background: 'rgba(0,0,0,0.45)', borderRadius: 20, padding: '4px 10px', fontSize: 10, color: isOngoing ? '#4ADE80' : '#FCD34D', fontWeight: 700 }}>
                {isOngoing ? '🟢 Đang diễn ra' : '🟡 Sắp diễn ra'}
              </div>
              {events.length > 1 && (
                <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                  {events.map((_, i) => (
                    <div key={i} onClick={(e) => { e.stopPropagation(); goTo(i); }} style={{
                      width: i === current ? 18 : 6, height: 6, borderRadius: 3,
                      background: i === current ? '#E8B84B' : 'rgba(255,255,255,0.5)',
                      cursor: 'pointer', transition: 'all 0.3s ease',
                    }} />
                  ))}
                </div>
              )}
            </div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#FFFFFF', fontFamily: 'var(--font-heading)', marginBottom: 6, textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}>
                {ev.name}
              </div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.85)', marginBottom: 6 }}>
                📅 {format(new Date(ev.start_date), 'dd/MM')} – {format(new Date(ev.end_date), 'dd/MM/yyyy')}
              </div>
              {ev.participation_reward_points > 0 && (
                <div style={{ fontSize: 13, color: '#E8B84B', marginBottom: 10, fontWeight: 600 }}>
                  ⭐ +{ev.participation_reward_points.toLocaleString()} điểm khi tham gia
                </div>
              )}
              <div style={{ display: 'inline-block', border: '1.5px solid #E8B84B', borderRadius: 20, padding: '6px 16px', fontSize: 12, color: '#E8B84B', fontWeight: 600 }}>
                Tham gia →
              </div>
            </div>
          </div>
        </div>
        {events.length > 1 && (
          <>
            <button onClick={(e) => { e.stopPropagation(); goTo(current - 1); }} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 32, height: 32, borderRadius: '50%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.3)', color: 'white', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>‹</button>
            <button onClick={(e) => { e.stopPropagation(); goTo(current + 1); }} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', width: 32, height: 32, borderRadius: '50%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.3)', color: 'white', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>›</button>
          </>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { data: me, refetch: refetchMe } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  const { data: notificationsRaw } = useQuery({ queryKey: ['notifications-unread'], queryFn: () => base44.entities.Notification.list('-created_date', 50) });
  const { data: productsRaw } = useQuery({ queryKey: ['products-active'], queryFn: () => base44.entities.Product.filter({ is_active: true }) });
  const { data: eventsRaw } = useQuery({ queryKey: ['events'], queryFn: () => base44.entities.Event.filter({ is_active: true }, 'start_date') });
  const { data: latestArticlesRaw } = useQuery({ queryKey: ['home-articles'], queryFn: () => base44.entities.Article.filter({ status: 'published' }, '-created_date', 3) });
  const { data: appSettings } = useQuery({ queryKey: ['app-settings'], queryFn: () => base44.entities.AppSettings.filter({ singleton_key: 'main' }) });

  const notifications = ensureArray(notificationsRaw);
  const products = ensureArray(productsRaw);
  const events = ensureArray(eventsRaw);
  const latestArticles = ensureArray(latestArticlesRaw);

  const logoUrl = appSettings?.[0]?.logo_url || null;

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);

  const searchResults = searchQuery.trim().length > 0
    ? products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 8)
    : [];

  useEffect(() => {
    if (searchOpen && searchInputRef.current) searchInputRef.current.focus();
  }, [searchOpen]);

  const { totalItems: cartCount = 0 } = useCart() || {};
  const unreadCount = notifications.filter(n => !n.is_read_by?.includes(me?.id)).length;
  const firstName = me?.full_name?.split(' ').pop() || 'bạn';
  const featured = products.slice(0, 8);
  const now = new Date();
  const activeEvents = events.filter(e => e.is_active && new Date(e.end_date) >= now).slice(0, 3);

  return (
    <div style={{ background: T.bg, minHeight: '100vh', maxWidth: 480, margin: '0 auto', paddingBottom: 100 }} className="page-enter">

      {/* HEADER */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '40px 24px 0' }}>
        {/* Left: Logo + Greeting */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link to="/profile" style={{ textDecoration: 'none', flexShrink: 0 }}>
            <div style={{ width: 42, height: 42, borderRadius: '50%', background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '2px solid #E8B84B' }}>
              {logoUrl
                ? <img src={logoUrl} alt="logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                : <span style={{ color: '#E8B84B', fontSize: 16, fontWeight: 700 }}>{firstName[0]?.toUpperCase()}</span>
              }
            </div>
          </Link>
          <div>
            <p style={{ margin: 0, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color:'#fc2121ff' }}>SAYNAMA</p>
            <p style={{ margin: '1px 0 0', fontSize: 13, color: T.text, fontWeight: 600, lineHeight: 1.3 }}>{getGreeting()} {firstName}</p>
          </div>
        </div>

        {/* Right: Cart + Bell */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Link to="/cart" style={{ width: 40, height: 40, borderRadius: '50%', background: T.card, border: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', textDecoration: 'none' }}>
            <ShoppingCart style={{ width: 18, height: 18, color: T.text, strokeWidth: 1.8 }} />
            {cartCount > 0 && (
              <span style={{ position: 'absolute', top: 6, right: 6, minWidth: 16, height: 16, background: '#E05252', borderRadius: 99, fontSize: 9, fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 3px', border: `1.5px solid ${T.bg}` }}>
                {cartCount}
              </span>
            )}
          </Link>
          <Link to="/notifications" style={{ width: 40, height: 40, borderRadius: '50%', background: T.card, border: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', textDecoration: 'none' }}>
            <Bell style={{ width: 18, height: 18, color: T.text, strokeWidth: 1.8 }} />
            {unreadCount > 0 && (
              <span style={{ position: 'absolute', top: 9, right: 9, width: 7, height: 7, background: '#E05252', borderRadius: '50%', border: `1.5px solid ${T.bg}` }} />
            )}
          </Link>
        </div>
      </div>

      {/* SEARCH */}
      <div style={{ margin: '12px 24px 0', position: 'relative' }}>
        {!searchOpen ? (
          <div onClick={() => setSearchOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#FFFFFF', borderRadius: 25, padding: '10px 16px', border: '1.5px solid #2E9E9A', cursor: 'pointer' }}>
            <Search style={{ width: 16, height: 16, color: '#AAA', flexShrink: 0 }} />
            <span style={{ fontSize: 14, color: '#AAA' }}>Tìm kiếm sản phẩm Saynama...</span>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#FFFFFF', borderRadius: 25, padding: '10px 16px', border: '1.5px solid #2E9E9A' }}>
              <Search style={{ width: 16, height: 16, color: '#2E9E9A', flexShrink: 0 }} />
              <input
                ref={searchInputRef}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm sản phẩm..."
                style={{ flex: 1, border: 'none', outline: 'none', fontSize: 14, color: '#1E0F00', background: 'transparent' }}
              />
              <button onClick={() => { setSearchOpen(false); setSearchQuery(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center' }}>
                <X style={{ width: 16, height: 16, color: '#9CA3AF' }} />
              </button>
            </div>
            {searchResults.length > 0 && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#fff', borderRadius: 16, border: '1.5px solid #2E9E9A', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', zIndex: 100, marginTop: 6, overflow: 'hidden' }}>
                {searchResults.map(p => (
                  <button
                    key={p.id}
                    onClick={() => { navigate(`/products/${p.id}`); setSearchOpen(false); setSearchQuery(''); }}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', background: 'none', border: 'none', cursor: 'pointer', borderBottom: '1px solid #F3F4F6', textAlign: 'left' }}
                  >
                    <div style={{ width: 36, height: 36, borderRadius: 8, overflow: 'hidden', background: '#FAF6F0', flexShrink: 0 }}>
                      {(p.thumbnail_url || p.image_url)
                        ? <img src={p.thumbnail_url || p.image_url} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🍫</div>
                      }
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 600, color: '#1E0F00', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</p>
                      <p style={{ fontSize: 11, color: '#C47A2B', fontWeight: 700, margin: '2px 0 0' }}>{Number(p.price).toLocaleString()}đ</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {searchQuery.trim().length > 0 && searchResults.length === 0 && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#fff', borderRadius: 16, border: '1.5px solid #E5E7EB', boxShadow: '0 8px 24px rgba(0,0,0,0.08)', zIndex: 100, marginTop: 6, padding: '16px', textAlign: 'center' }}>
                <p style={{ fontSize: 13, color: '#9CA3AF', margin: 0 }}>Không tìm thấy sản phẩm nào</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* LOYALTY CARD */}
      <div style={{ paddingInline: 24, marginTop: 16 }}>
        <MiniMemberCard user={me} />
      </div>

      {/* EVENTS BANNER */}
      {activeEvents.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <EventsBanner
            events={activeEvents}
            onEventClick={(ev) => navigate(`/events/${ev.id}`)}
            onViewAll={() => navigate('/events')}
          />
        </div>
      )}

      {/* FEATURED PRODUCTS */}
      {featured.length > 0 && (
        <div style={{ marginTop: 40 }}>
          <SectionHeader eyebrow="BỘ SƯU TẬP" title="Sản phẩm nổi bật" linkTo="/order" />
          <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingInline: 24, paddingBottom: 4 }} className="no-scrollbar">
            {featured.map(p => <ProductCard key={p.id} p={p} />)}
          </div>
        </div>
      )}

      {/* REWARDS */}
      <HomeRewardSection me={me} onPointsUpdated={refetchMe} />

      {/* GIFT CTA BANNER */}
      <div style={{ paddingInline: 24, marginTop: 40 }}>
        <Link to="/gift-order" className="active:scale-[0.98] transition-transform"
          style={{
            display: 'flex', alignItems: 'center', gap: 14,
            borderRadius: 16, padding: '16px 18px', textDecoration: 'none',
            background: T.surface, border: `1px solid ${T.border}`,
          }}
        >
          <Gift style={{ width: 28, height: 28, color: '#ff4f4fff', flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: T.text, margin: 0 }}>Tặng quà cho người thân</p>
            <p style={{ fontSize: 12, color: T.eyebrow, margin: '2px 0 0' }}>Gửi chocolate Saynama ngọt ngào</p>
          </div>
          <ChevronRight style={{ width: 18, height: 18, color: T.eyebrow, flexShrink: 0 }} />
        </Link>
      </div>

      {/* NEWS */}
      {latestArticles.length > 0 && (
        <div style={{ marginTop: 40 }}>
          <SectionHeader eyebrow="KHÁM PHÁ" title="Tin tức mới" linkTo="/news" />
          <div style={{ paddingInline: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {latestArticles.map(a => <NewsCard key={a.id} article={a} onClick={() => navigate(`/news/${a.id}`)} />)}
          </div>
        </div>
      )}

      <div style={{ height: 32 }} />
    </div>
  );
}