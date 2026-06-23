import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, ShoppingBag, QrCode, MapPin, User } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import QRPointSheet from '@/components/home/QRPointSheet';
import LoginPromptSheet from '@/components/shared/LoginPromptSheet';

const NAV = [
  { path: '/', icon: Home, label: 'Trang chủ' },
  { path: '/order', icon: ShoppingBag, label: 'Đặt hàng' },
  { path: '/tich-diem', icon: QrCode, label: 'QR Của Tôi', isQR: true },
  { path: '/store', icon: MapPin, label: 'Cửa hàng' },
  { path: '/profile', icon: User, label: 'Tôi' },
];

export default function MobileLayout() {
  const location = useLocation();
  const [qrOpen, setQrOpen] = useState(false);
  const [loginPrompt, setLoginPrompt] = useState(false);
  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: () => base44.auth.me(),
    retry: false,
  });

  const handleQRClick = () => {
    if (!me) { setLoginPrompt(true); return; }
    setQrOpen(true);
  };

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    if (path === '/tich-diem') return false;
    return location.pathname.startsWith(path);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--t-app-bg, #FDF8F3)' }}>
      <div style={{ paddingBottom: 72 }}>
        <Outlet />
      </div>

      <nav style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50,
        background: 'var(--t-nav-bg, #FFFFFF)',
        borderTop: '1px solid var(--t-border-color, #EDE4D8)',
      }}>
        <div style={{ maxWidth: 480, margin: '0 auto', display: 'flex', justifyContent: 'space-around', alignItems: 'center', height: 60, paddingInline: 4 }}>
          {NAV.map(({ path, icon: Icon, label, isQR }) => {
            const active = isActive(path);

            if (isQR) {
              return (
                <button key={path} onClick={handleQRClick}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, minWidth: 56, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                  className="active:scale-90 transition-transform"
                >
                  <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--t-btn-primary-bg,#3D2010)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: -24, boxShadow: '0 4px 16px rgba(61,32,16,0.25)' }}>
                    <Icon style={{ width: 22, height: 22, color: '#FFFFFF' }} />
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 600, color: '#2E9E9A', marginTop: -2 }}>{label}</span>
                </button>
              );
            }

            return (
              <Link key={path} to={path}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, minWidth: 52, textDecoration: 'none', position: 'relative', paddingBlock: 6 }}
                className="active:scale-90 transition-transform"
              >
                <div style={{ position: 'relative' }}>
                  <Icon style={{ width: 22, height: 22, color: active ? 'var(--t-nav-active-color,#3D2010)' : 'var(--t-text-secondary,#B08D6A)', strokeWidth: active ? 2.2 : 1.8, transition: 'color 0.15s' }} />
                  {active && (
                    <span style={{ position: 'absolute', bottom: -5, left: '50%', transform: 'translateX(-50%)', width: 3, height: 3, borderRadius: '50%', background: 'var(--t-nav-dot-color,#C8832A)', display: 'block' }} />
                  )}
                </div>
                <span style={{ fontSize: 10, fontWeight: active ? 700 : 500, color: active ? 'var(--t-nav-active-color,#3D2010)' : 'var(--t-text-secondary,#B08D6A)', transition: 'color 0.15s' }}>
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      <QRPointSheet open={qrOpen} onClose={() => setQrOpen(false)} user={me} />
      <LoginPromptSheet
        open={loginPrompt}
        onClose={() => setLoginPrompt(false)}
        message="Đăng nhập để xem mã QR tích điểm của bạn"
      />
    </div>
  );
}