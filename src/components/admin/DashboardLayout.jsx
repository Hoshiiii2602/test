import React from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';

const ROLE_LABELS = {
  admin: 'Admin',
  manager: 'Quản lý',
  store_manager: 'Quản lý cửa hàng',
  staff: 'Nhân viên',
};

const ROLE_COLORS = {
  admin: '#C47A2B',
  manager: '#6B7280',
  store_manager: '#3B82F6',
  staff: '#10B981',
};

export default function DashboardLayout({ me, tabs, activeTab, onTabChange, children, title }) {
  const roleLabel = ROLE_LABELS[me?.role] || me?.role;
  const roleColor = ROLE_COLORS[me?.role] || '#9CA3AF';

  const handleLogout = () => {
    base44.auth.logout('/');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--t-app-bg,#F9F4EF)' }}>
      {/* Top Header */}
      <div style={{
        background: 'var(--t-btn-primary-bg,#3D1C02)',
        height: 52,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 20px',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        flexShrink: 0,
      }}>
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, color: 'var(--t-btn-primary-text,#E8B84B)', fontSize: 20, letterSpacing: 1 }}>
            🛡️ SAYNAMA
          </span>
          {title && (
            <span style={{ color: '#E8B84B99', fontSize: 12, marginLeft: 4 }}>{title}</span>
          )}
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {me && (
            <>
              <span style={{ color: 'var(--t-btn-primary-text,#E8B84B)', opacity: 0.8, fontSize: 12, maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {me.full_name}
              </span>
              <span style={{
                background: roleColor + '33',
                color: roleColor,
                border: `1px solid ${roleColor}66`,
                borderRadius: 20,
                padding: '2px 8px',
                fontSize: 10,
                fontWeight: 600,
              }}>
                {roleLabel}
              </span>
            </>
          )}
          <button
            onClick={handleLogout}
            style={{
              background: 'transparent',
              border: '1px solid var(--t-btn-primary-text,#E8B84B)',
              color: 'var(--t-btn-primary-text,#E8B84B)',
              borderRadius: 6,
              padding: '3px 10px',
              fontSize: 11,
              cursor: 'pointer',
            }}
          >
            Đăng xuất
          </button>
        </div>
      </div>

      {/* Tab Bar */}
      <div style={{
        background: 'var(--t-app-bg,#FDF6EC)',
        borderBottom: '2px solid var(--t-accent-color,#E8B84B)',
        display: 'flex',
        flexDirection: 'row',
        overflowX: 'auto',
        whiteSpace: 'nowrap',
        scrollbarWidth: 'none',
        WebkitOverflowScrolling: 'touch',
        position: 'sticky',
        top: 52,
        zIndex: 40,
      }}>
        {tabs.map(tab => (
          <button
            key={tab.value}
            onClick={() => onTabChange(tab.value)}
            style={{
              flexShrink: 0,
              padding: '12px 18px',
              fontSize: 13,
              cursor: 'pointer',
              border: 'none',
              borderBottom: activeTab === tab.value ? '3px solid var(--t-gold-color,#C47A2B)' : '3px solid transparent',
              background: activeTab === tab.value ? 'var(--t-app-bg,#FDF6EC)' : 'transparent',
              color: activeTab === tab.value ? 'var(--t-text-primary,#3D1C02)' : 'var(--t-text-secondary,#6B7280)',
              fontWeight: activeTab === tab.value ? 600 : 400,
              whiteSpace: 'nowrap',
              transition: 'all 0.15s',
              position: 'relative',
            }}
          >
            {tab.label}
            {tab.badge > 0 && (
              <span style={{
                position: 'absolute',
                top: 6,
                right: 4,
                width: 16,
                height: 16,
                background: '#EF4444',
                borderRadius: '50%',
                color: '#fff',
                fontSize: 9,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
              }}>
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding: 20, maxWidth: 1200, margin: '0 auto', background: 'var(--t-app-bg,#F9F4EF)' }}>
        {children}
      </div>
    </div>
  );
}