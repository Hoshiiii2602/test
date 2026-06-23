import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { TIERS, getTierProgress } from '@/lib/tierUtils';
import { Crown, ChevronRight } from 'lucide-react';
import { useTheme } from '@/lib/ThemeContext';

const TIER_GRADIENT_FALLBACK = {
  dong:      ['#3D1C02', '#CD7F32'],
  bac:       ['#2A2A3A', '#C0C0C0'],
  vang:      ['#3D1C02', '#FFD700'],
  kim_cuong: ['#0D0D1A', '#16213E'],
};

const TIER_ACCENT = {
  dong:      '#CD7F32',
  bac:       '#C0C0C0',
  vang:      '#FFD700',
  kim_cuong: '#B9F2FF',
};

const TIER_GLOW = {
  dong:      'rgba(205,127,50,0.4)',
  bac:       'rgba(192,192,192,0.35)',
  vang:      'rgba(255,215,0,0.45)',
  kim_cuong: 'rgba(185,242,255,0.35)',
};

// Animated number counter
function AnimatedPoints({ value }) {
  const [displayed, setDisplayed] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    if (prevRef.current === value) return;
    const start = prevRef.current;
    const end = value;
    const duration = 600;
    const startTime = performance.now();
    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      setDisplayed(Math.round(start + (end - start) * eased));
      if (t < 1) requestAnimationFrame(tick);
      else prevRef.current = end;
    };
    requestAnimationFrame(tick);
  }, [value]);

  return <span>{displayed.toLocaleString()}</span>;
}

// Animated progress bar
function AnimatedProgressBar({ progress, color }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth(progress), 100);
    return () => clearTimeout(t);
  }, [progress]);
  return (
    <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
      <div
        className="h-full rounded-full"
        style={{ width: `${width}%`, backgroundColor: color, transition: 'width 1s cubic-bezier(0.4,0,0.2,1)' }}
      />
    </div>
  );
}

export default function MembershipCard({ user }) {
  const tierKey = user?.tier || 'dong';
  const tier = TIERS[tierKey];
  const points = user?.points || 0;
  const totalEarned = user?.total_points_earned || 0;
  const name = user?.full_name || 'Thành viên';
  const { progress, pointsNeeded, nextTierName } = getTierProgress(totalEarned, tierKey);
  const accentColor = TIER_ACCENT[tierKey];
  const [fb0, fb1] = TIER_GRADIENT_FALLBACK[tierKey];
  const glowColor = TIER_GLOW[tierKey];
  const isDiamond = tierKey === 'kim_cuong';
  const { theme } = useTheme();

  const cardStart = theme.member_card_start || fb0;
  const cardEnd = theme.member_card_end || fb1;

  return (
    <div
      className="relative overflow-hidden rounded-2xl p-6 text-white shadow-2xl"
      style={{
        background: `linear-gradient(135deg, ${cardStart}, ${cardEnd})`,
        boxShadow: `0 8px 32px ${glowColor}, 0 2px 8px rgba(0,0,0,0.3)`
      }}
    >
      {/* Shimmer sweep */}
      <div className="card-shimmer absolute inset-0 pointer-events-none" />

      {/* Diamond prismatic border */}
      {isDiamond && (
        <div className="absolute inset-0 rounded-2xl pointer-events-none diamond-border" />
      )}

      {/* Decorative circles */}
      <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/5" />
      <div className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full bg-white/5" />

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(5)].map((_, i) => (
          <span
            key={i}
            className="absolute text-sm select-none"
            style={{
              left: `${15 + i * 18}%`,
              bottom: '-10%',
              opacity: 0.12,
              animation: `floatUp ${3 + i * 0.7}s ease-in-out ${i * 0.8}s infinite`,
            }}
          >
            🍫
          </span>
        ))}
      </div>

      <div className="relative z-10">
        {/* Header row */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-heading text-xl font-bold tracking-widest">SAYNAMA</h2>
            <p className="text-[11px] opacity-60 mt-0.5">Thẻ thành viên</p>
          </div>
          <div
            className="flex items-center gap-1.5 rounded-full px-3 py-1 border tier-badge-pulse"
            style={{
              borderColor: `${accentColor}60`,
              backgroundColor: `${accentColor}20`,
              '--glow': glowColor,
            }}
          >
            <Crown className="w-3.5 h-3.5" style={{ color: accentColor }} />
            <span className="text-xs font-bold" style={{ color: accentColor }}>
              {tier.icon} {tier.name}
            </span>
          </div>
        </div>

        {/* Member name */}
        <p className="text-base font-heading font-semibold opacity-90 mb-4">{name}</p>

        {/* Points */}
        <div className="mb-4">
          <p className="text-[11px] opacity-60">Điểm hiện tại</p>
          <p className="text-4xl font-heading font-bold leading-none mt-0.5">
            <AnimatedPoints value={points} />
          </p>
        </div>

        {/* Progress bar */}
        <div className="mb-1">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] opacity-60">
              {nextTierName ? `Đến ${nextTierName}` : 'Hạng cao nhất'}
            </span>
            {nextTierName && (
              <span className="text-[11px] font-semibold" style={{ color: accentColor }}>
                còn {pointsNeeded} điểm
              </span>
            )}
          </div>
          <AnimatedProgressBar progress={progress} color={accentColor} />
        </div>

        {/* Benefits button */}
        <Link
          to="/benefits"
          className="mt-4 flex items-center justify-between w-full rounded-xl px-3 py-2.5 text-xs font-semibold transition-all active:scale-95"
          style={{ backgroundColor: `${accentColor}25`, color: accentColor }}
        >
          <span>Quyền lợi của tôi</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}