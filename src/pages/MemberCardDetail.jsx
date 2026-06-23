import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Gift, Lock, Check, ChevronDown } from 'lucide-react';
import VoucherSheet from '@/components/vouchers/VoucherSheet';
import LoginPromptSheet from '@/components/shared/LoginPromptSheet';
import { TIERS, TIER_ORDER, getTierProgress } from '@/lib/tierUtils';
import { format } from 'date-fns';
import { useTheme } from '@/lib/ThemeContext';

const TIER_GRADIENTS_FALLBACK = {
  dong: ['#1a0800', '#CD7F32'],
  bac: ['#1A1A2A', '#C0C0C0'],
  vang: ['#2A1800', '#C8A020'],
  kim_cuong: ['#0D0D1A', '#16213E'],
};
const TIER_ACCENT = { dong: '#CD7F32', bac: '#C0C0C0', vang: '#FFD700', kim_cuong: '#B9F2FF' };
const TIER_CARD_BG = { dong: '#FFF8F2', bac: '#F8F8FA', vang: '#FFFCF0', kim_cuong: '#F0F8FF' };

const TIER_FULL_BENEFITS = {
  dong: [
    'x1 điểm / đơn hàng',
    'Sinh nhật tặng voucher 30k',
    'Tham gia chương trình tích điểm',
  ],
  bac: [
    'x1.2 điểm / đơn hàng',
    'Sinh nhật voucher 50k + chocolate mini',
    'Freeship đơn từ 200k',
    'Mua sản phẩm limited trước 24h',
  ],
  vang: [
    'x1.5 điểm / đơn hàng',
    'Sinh nhật hộp 200g + voucher 100k',
    'Freeship tất cả đơn',
    'Mời tham gia tasting event',
    'Hoàn 5% điểm khi đổi thưởng',
  ],
  kim_cuong: [
    'x2 điểm / đơn hàng',
    'Sinh nhật hộp 500g + voucher 200k + gọi điện chúc mừng',
    'Freeship express 2h toàn quốc',
    'Khắc tên miễn phí trên hộp quà',
    'Sự kiện ra mắt sản phẩm độc quyền',
    'Hotline hỗ trợ riêng',
  ],
};

const TX_ICON = { earn: '⭐', redeem: '🎁', referral_bonus: '⭐', admin_adjust: '📦' };

export default function MemberCardDetail() {
  const navigate = useNavigate();
  const [tiersExpanded, setTiersExpanded] = useState(false);
  const [voucherOpen, setVoucherOpen] = useState(false);

  const { data: me, isLoading } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me(), retry: false });
  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions-member', me?.id],
    queryFn: () => base44.entities.Transaction.filter({ user_id: me?.id }, '-created_date', 10),
    enabled: !!me?.id,
  });

  const tierKey = me?.tier || 'dong';
  const tier = TIERS[tierKey];
  const points = me?.points || 0;
  const totalEarned = me?.total_points_earned || 0;
  const { progress, pointsNeeded, nextTierName } = getTierProgress(totalEarned, tierKey);
  const accent = TIER_ACCENT[tierKey];
  const [fb0, fb1] = TIER_GRADIENTS_FALLBACK[tierKey];
  const { theme } = useTheme();
  const cardBgImageKey = `member_card_bg_${tierKey}`;
  const cardBgImage = theme[cardBgImageKey];
  const cardStart = theme.member_card_start || fb0;
  const cardEnd = theme.member_card_end || fb1;
  const gradient = cardBgImage
    ? `url(${cardBgImage})`
    : `linear-gradient(135deg, ${cardStart}, ${cardEnd})`;
  const currentBenefits = TIER_FULL_BENEFITS[tierKey] || [];
  const currentTierIndex = TIER_ORDER.indexOf(tierKey);

  const BLUE = '#2E9E9A';
  const accentText = accent === '#FFD700' ? '#8A6800' : accent === '#C0C0C0' ? '#555' : accent === '#B9F2FF' ? '#1a6b8a' : accent;

  if (!isLoading && !me) {
    return (
      <div className="max-w-lg mx-auto px-4 pt-6" style={{ background: '#FDF6EC', minHeight: '100vh' }}>
        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-white border border-[#EDD9C0] flex items-center justify-center shadow-sm">
            <ArrowLeft className="w-4 h-4 text-[#3D1C02]" />
          </button>
          <h1 className="font-heading text-lg font-bold text-[#3D1C02]">Thẻ thành viên</h1>
        </div>
        <LoginPromptSheet
          open={true}
          onClose={() => navigate(-1)}
          message="Đăng nhập để xem thẻ thành viên và điểm tích lũy của bạn"
        />
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto pb-24" style={{ background: 'var(--t-app-bg,#FDF6EC)' }}>

      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-6 pb-4">
        <button
          onClick={() => navigate(-1)}
          className="w-9 h-9 rounded-full flex items-center justify-center shadow-sm"
          style={{ background: 'var(--t-card-bg,#FFFFFF)', border: '1px solid var(--t-border-color,#EDD9C0)' }}
        >
          <ArrowLeft className="w-4 h-4" style={{ color: 'var(--t-text-primary,#3D1C02)' }} />
        </button>
        <h1 className="font-heading text-lg font-bold" style={{ color: 'var(--t-text-primary,#3D1C02)' }}>Thẻ thành viên</h1>
      </div>

      {/* ── SECTION 1: Compact Membership Card (all-in-one) ── */}
      <div className="px-4">
        <div
          className="relative rounded-2xl p-5 text-white shadow-2xl overflow-hidden"
          style={{
            background: gradient,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            boxShadow: `0 8px 32px ${accent}40, 0 2px 8px rgba(0,0,0,0.3)`
          }}
        >
          {/* Decorative blobs — pointer-events none so they don't block content */}
          <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-white/5 pointer-events-none" />
          <div className="absolute -bottom-8 -left-8 w-24 h-24 rounded-full bg-white/5 pointer-events-none" />

          <div className="relative z-10" style={{color:'#000000'}}>
            {/* Logo + tier badge */}
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="font-heading text-base font-bold tracking-widest"><span style={{color:'#000000'}} >SAYNAMA</span></p>
                <p className="text-[10px] opacity-50"><span style={{color:'#000000'}}>Thẻ thành viên</span></p>
              </div>
              <div
                className="flex items-center gap-1 rounded-full px-2.5 py-1"
                style={{ background: 'rgba(255, 255, 255, 1)', border: `1px solid ${BLUE}50` }}
              >
                <span className="text-xs font-bold" style={{ color: '#D9AC18' }}>{tier?.icon} {tier?.name}</span>
              </div>
            </div>

            {/* Name + email */}
            <p className="font-heading text-sm font-semibold opacity-90 leading-tight" style={{color:'#000000'}} >{me?.full_name || 'Thành viên'}</p>
            <p className="text-[10px] opacity-40 mb-3">{me?.email}</p>

            {/* Points row */}
            <div className="flex items-end gap-4 mb-3">
              <div>
                <p className="text-[10px] opacity-50">Điểm hiện tại</p>
                <p className="text-3xl font-heading font-bold leading-none" style={{ color:'#000000' }}>{points.toLocaleString()}</p>
              </div>
              <div className="pb-0.5">
                <p className="text-[10px] opacity-50">Đã tích lũy</p>
                <p className="text-base font-bold opacity-75">{totalEarned.toLocaleString()}</p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mb-4">
              <div className="flex justify-between mb-1 text-[10px] opacity-60">
                <span style={{ color: '#000000' }}>{nextTierName ? `Đến hạng ${nextTierName}` : 'Hạng cao nhất ✨'}</span>
                {nextTierName && <span style={{ color: '#000000' }}>còn {pointsNeeded} điểm</span>}
              </div>
              <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${progress}%`, background: accent, transition: 'width 1s ease' }} />
              </div>
            </div>

            {/* QR Code — real scannable QR */}
            <div className="flex flex-col items-center py-3 border-t border-white/10 mb-4">
              <div style={{ background: '#FFFFFF', padding: 4, display: 'inline-block', lineHeight: 0 }}>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=3D1C02&bgcolor=FFFFFF&qzone=2&data=${encodeURIComponent(`SAYNAMA-USER-${me?.id || ''}`)}`}
                  alt="QR tích điểm"
                  width={120} height={120}
                  style={{ display: 'block', width: 120, height: 120, borderRadius: 0 }}
                />
              </div>
              <p className="text-[10px] opacity-60 mt-2 text-center">Đưa mã này cho nhân viên để tích điểm</p>
              <p className="text-[10px] opacity-40 mt-0.5 text-center">& xem đơn đặt trước tại quầy</p>
              <p className="text-[9px] opacity-30 font-mono mt-0.5">{me?.id?.slice(0, 16)?.toUpperCase()}</p>
            </div>

            {/* Action buttons — inside card */}
            <div className="flex gap-2">
              <button
                onClick={() => setVoucherOpen(true)}
                className="flex-1 flex items-center justify-center gap-1.5 h-10 rounded-xl font-semibold text-xs active:scale-95 transition-transform"
                style={{ background: 'rgba(255,255,255,0.8)', border: `1px solid $'#c6c5c5ff'50`, color: '#D9AC18' }}
              >
                🎟️ Voucher của tôi
              </button>
              <Link
                to="/rewards"
                className="flex-1 flex items-center justify-center gap-1.5 h-10 rounded-xl font-semibold text-xs active:scale-95 transition-transform"
                style={{ background: 'rgba(255,255,255,0.8)', border: `1px solid $'#c6c5c5ff'50`, color: '#D9AC18' }}
              >
                <Gift className="w-3.5 h-3.5" />
                Đổi thưởng 🎁
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── SECTION 2: Current Tier Benefits (always visible) ── */}
      <div className="px-4 mt-5">
        <p className="text-[11px] font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--t-text-primary,#3D1C02)' }}>
          Quyền lợi hạng {tier?.name} của bạn ✨
        </p>
        <div className="rounded-2xl overflow-hidden shadow-sm" style={{ background: 'var(--t-card-bg,#FFFFFF)', border: '1px solid var(--t-border-color,#EDD9C0)' }}>
          <div className="px-4 py-2.5 flex items-center gap-2 border-b border-[#F0E4D0]" style={{ background: `${accent}15` }}>
            <span className="text-lg">{tier?.icon}</span>
            <span className="font-bold text-sm" style={{ color: BLUE }}>{tier?.name}</span>
            <span className="ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(255,255,255,0.8)', border: `1px solid ${BLUE}50`, color: BLUE }}>Hạng của bạn</span>
          </div>
          {currentBenefits.map((b, i) => (
            <div key={i} className={`flex items-start gap-3 px-4 py-2.5 ${i < currentBenefits.length - 1 ? 'border-b border-[#F0E4D0]' : ''}`}>
              <div className="w-4.5 h-4.5 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ background: `${accent}20` }}>
                <Check className="w-3 h-3" style={{ color: accentText }} />
              </div>
              <p className="text-sm leading-snug" style={{ color: 'var(--t-text-primary,#3D1C02)' }}>{b}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── SECTION 3: All Tiers — collapsible ── */}
      <div className="px-4 mt-5">
        <button
          className="w-full flex items-center justify-between mb-3"
          onClick={() => setTiersExpanded(v => !v)}
        >
          <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--t-text-primary,#3D1C02)' }}>Các hạng thành viên</p>
          <ChevronDown
            className="w-4 h-4 transition-transform duration-300"
            style={{ color: 'var(--t-text-primary,#3D1C02)', transform: tiersExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
          />
        </button>

        <div
          className="overflow-hidden transition-all duration-300"
          style={{ maxHeight: tiersExpanded ? '2000px' : '0px', opacity: tiersExpanded ? 1 : 0 }}
        >
          <div className="space-y-3 pb-1">
            {TIER_ORDER.map((key, idx) => {
              const t = TIERS[key];
              const ac = TIER_ACCENT[key];
              const isCurrent = key === tierKey;
              const isLocked = idx > currentTierIndex;
              const pointsToReach = isLocked ? t.min - totalEarned : 0;
              const benefits2 = TIER_FULL_BENEFITS[key].slice(0, 2);
              const tc = ac === '#FFD700' ? '#8A6800' : ac === '#C0C0C0' ? '#555' : ac === '#B9F2FF' ? '#1a6b8a' : ac;

              return (
                <div
                  key={key}
                  className="rounded-2xl overflow-hidden border-2 shadow-sm"
                  style={{
                    borderColor: isCurrent ? '#E8B84B' : '#EDD9C0',
                    background: isLocked ? '#f5f5f5' : TIER_CARD_BG[key],
                  }}
                >
                  <div className="flex items-center gap-3 px-4 py-2.5" style={{ background: isLocked ? '#ececec' : `${ac}20` }}>
                    <span className="text-xl">{t.icon}</span>
                    <div className="flex-1">
                      <p className="font-bold text-sm" style={{ color: isLocked ? '#999' : BLUE }}>{t.name}</p>
                      <p className="text-[10px]" style={{ color: isLocked ? '#bbb' : '#9C7A5A' }}>
                        {t.min === 0 ? '0' : t.min.toLocaleString()}–{t.max === Infinity ? '∞' : t.max.toLocaleString()} điểm
                      </p>
                    </div>
                    {isCurrent && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0" style={{ background: 'rgba(255,255,255,0.8)', border: `1px solid ${BLUE}50`, color: BLUE }}>
                        Hạng của bạn
                      </span>
                    )}
                    {isLocked && <Lock className="w-3.5 h-3.5 text-[#bbb] shrink-0" />}
                  </div>
                  <div className="px-4 py-2.5 space-y-1">
                    {benefits2.map((b, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <span className="text-xs shrink-0 mt-0.5" style={{ color: isLocked ? '#ccc' : '#22c55e' }}>{isLocked ? '✗' : '✓'}</span>
                        <p className="text-xs" style={{ color: isLocked ? '#bbb' : '#5A3A1A' }}>{b}</p>
                      </div>
                    ))}
                    {isLocked && (
                      <p className="text-[11px] font-semibold pt-1" style={{ color: BLUE }}>
                        🔒 Cần thêm {pointsToReach.toLocaleString()} điểm để đạt
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── SECTION 4: Points History ── */}
      <div className="px-4 mt-5">
        <div className="flex items-center justify-between mb-3">
          <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--t-text-primary,#3D1C02)' }}>Lịch sử điểm</p>
          <Link to="/history" className="text-[11px] font-semibold" style={{ color: 'var(--t-gold-color,#C47A2B)' }}>Xem tất cả →</Link>
        </div>
        <div className="rounded-2xl overflow-hidden shadow-sm" style={{ background: 'var(--t-card-bg,#FFFFFF)', border: '1px solid var(--t-border-color,#EDD9C0)' }}>
          {transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
              <span className="text-4xl mb-3">🍫</span>
              <p className="text-sm font-semibold" style={{ color: 'var(--t-text-primary,#3D1C02)' }}>Chưa có giao dịch nào</p>
              <p className="text-xs mt-1" style={{ color: 'var(--t-text-secondary,#9C7A5A)' }}>Mua hàng để bắt đầu tích điểm!</p>
            </div>
          ) : (
            transactions.map((t, i) => (
              <div
                key={t.id}
                className={`flex items-center gap-3 px-4 py-3 ${i < transactions.length - 1 ? 'border-b border-[#F0E4D0]' : ''}`}
              >
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-lg shrink-0" style={{ background: t.points > 0 ? '#f0fdf4' : '#f5f5f5' }}>
                  {TX_ICON[t.type] || '⭐'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate" style={{ color: 'var(--t-text-primary,#3D1C02)' }}>{t.description || t.type}</p>
                  <p className="text-[10px]" style={{ color: 'var(--t-text-secondary,#9C7A5A)' }}>
                    {t.created_date ? format(new Date(t.created_date), 'dd/MM/yyyy HH:mm') : ''}
                  </p>
                </div>
                <span className="font-bold text-sm shrink-0" style={{ color: t.points > 0 ? '#22c55e' : '#9C7A5A' }}>
                  {t.points > 0 ? '+' : ''}{t.points}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      <VoucherSheet open={voucherOpen} onClose={() => setVoucherOpen(false)} userId={me?.id} userPoints={points} />
    </div>
  );
}