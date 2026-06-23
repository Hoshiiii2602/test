import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Check, Lock, Crown, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TIERS, TIER_ORDER, calculateTier, getTierProgress } from '@/lib/tierUtils';

const TIER_CROWN_ICONS = {
  dong: '🥉',
  bac: '🥈',
  vang: '🥇',
  kim_cuong: '💎',
};

export default function Benefits() {
  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: () => base44.auth.me(),
  });

  const currentTierKey = me?.tier || 'dong';
  const totalEarned = me?.total_points_earned || 0;
  const currentTierIndex = TIER_ORDER.indexOf(currentTierKey);
  const { pointsNeeded, nextTierName } = getTierProgress(totalEarned, currentTierKey);

  return (
    <div className="max-w-lg mx-auto px-4 pt-6 pb-8 min-h-screen" style={{ background: '#FDF6EC' }}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link
          to="/profile"
          className="w-9 h-9 rounded-full bg-muted flex items-center justify-center shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="font-heading text-xl font-bold">Quyền lợi thành viên</h1>
          <p className="text-xs text-muted-foreground">Hạng hiện tại của bạn: <span className="font-semibold" style={{ color: TIERS[currentTierKey].hex }}>{TIERS[currentTierKey].name}</span></p>
        </div>
      </div>

      {/* Current status banner */}
      <div
        className="rounded-2xl p-4 mb-6 flex items-center gap-4"
        style={{ backgroundColor: `${TIERS[currentTierKey].hex}18`, border: `1px solid ${TIERS[currentTierKey].hex}40` }}
      >
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center text-2xl shrink-0"
          style={{ backgroundColor: `${TIERS[currentTierKey].hex}30` }}
        >
          {TIER_CROWN_ICONS[currentTierKey]}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-heading font-bold text-base" style={{ color: TIERS[currentTierKey].hex }}>
            Hạng {TIERS[currentTierKey].name}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Tổng điểm tích luỹ: <span className="font-semibold text-foreground">{totalEarned.toLocaleString()}</span>
          </p>
          {nextTierName ? (
            <p className="text-xs mt-1" style={{ color: TIERS[currentTierKey].hex }}>
              Còn <span className="font-bold">{pointsNeeded}</span> điểm để lên hạng {nextTierName}
            </p>
          ) : (
            <p className="text-xs mt-1 text-foreground font-semibold">🎉 Bạn đang ở hạng cao nhất!</p>
          )}
        </div>
      </div>

      {/* Tier cards */}
      <div className="space-y-4">
        {TIER_ORDER.map((tierKey, index) => {
          const tier = TIERS[tierKey];
          const isCurrentTier = tierKey === currentTierKey;
          const isUnlocked = index <= currentTierIndex;
          const isLocked = index > currentTierIndex;

          return (
            <div
              key={tierKey}
              className={`rounded-2xl border overflow-hidden transition-all ${
                isLocked ? 'opacity-50' : ''
              }`}
              style={{
                borderColor: isCurrentTier ? tier.hex : isUnlocked ? `${tier.hex}50` : 'hsl(var(--border))',
                boxShadow: isCurrentTier ? `0 0 0 2px ${tier.hex}40` : 'none',
              }}
            >
              {/* Tier header */}
              <div
                className="px-4 py-3 flex items-center justify-between"
                style={{
                  backgroundColor: isCurrentTier ? `${tier.hex}22` : isUnlocked ? `${tier.hex}10` : 'hsl(var(--muted))',
                }}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xl">{tier.icon}</span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-heading font-bold text-sm" style={{ color: isLocked ? 'hsl(var(--muted-foreground))' : tier.hex }}>
                        {tier.name}
                      </span>
                      {isCurrentTier && (
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: tier.hex, color: tierKey === 'kim_cuong' ? '#0A3A5A' : '#fff' }}
                        >
                          Hạng của bạn
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      {tier.min === 0 ? `0 – ${tier.max}` : tier.max === Infinity ? `${tier.min.toLocaleString()}+` : `${tier.min.toLocaleString()} – ${tier.max.toLocaleString()}`} điểm tích luỹ
                    </p>
                  </div>
                </div>
                {isLocked ? (
                  <Lock className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <Crown className="w-4 h-4" style={{ color: tier.hex }} />
                )}
              </div>

              {/* Benefits list */}
              <div className="bg-card px-4 py-3 space-y-2">
                {tier.benefits.map((benefit, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <div
                      className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                      style={{ backgroundColor: isLocked ? 'hsl(var(--muted))' : `${tier.hex}25` }}
                    >
                      {isLocked ? (
                        <Lock className="w-2.5 h-2.5 text-muted-foreground" />
                      ) : (
                        <Check className="w-2.5 h-2.5" style={{ color: tier.hex }} />
                      )}
                    </div>
                    <p className={`text-xs leading-relaxed ${isLocked ? 'text-muted-foreground' : 'text-foreground'}`}>
                      {benefit}
                    </p>
                  </div>
                ))}
              </div>

              {/* Locked overlay message */}
              {isLocked && (
                <div
                  className="px-4 py-2 flex items-center gap-2"
                  style={{ backgroundColor: `${tier.hex}08` }}
                >
                  <Star className="w-3 h-3 text-muted-foreground" />
                  <p className="text-[11px] text-muted-foreground">
                    Cần <span className="font-semibold">{(tier.min - totalEarned).toLocaleString()}</span> điểm tích luỹ để mở khoá
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footnote */}
      <p className="text-center text-[11px] text-muted-foreground mt-6">
        Hạng thành viên được tính dựa trên tổng điểm tích luỹ (không bao gồm điểm đã đổi).
      </p>
    </div>
  );
}