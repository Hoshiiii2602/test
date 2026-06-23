import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { TIERS, getTierProgress } from '@/lib/tierUtils';
import { Crown } from 'lucide-react';
import VoucherSheet from '@/components/vouchers/VoucherSheet';
import { ensureArray } from '@/lib/ensureArray';
import { isPast, parseISO } from 'date-fns';

export default function MiniMemberCard({ user }) {
  const navigate = useNavigate();
  const [voucherOpen, setVoucherOpen] = useState(false);

  const tierKey = user?.tier || 'dong';
  const tier = TIERS[tierKey];
  const points = user?.points || 0;
  const totalEarned = user?.total_points_earned || points;
  const { progress, pointsNeeded, nextTierName } = getTierProgress(totalEarned, tierKey);

  const { data: myVouchersRaw } = useQuery({
    queryKey: ['user-vouchers', user?.id],
    queryFn: () => base44.entities.UserVoucher.filter({ user_id: user?.id }, '-created_date'),
    enabled: !!user?.id,
  });

  const myVouchers = ensureArray(myVouchersRaw);

  const activeVoucherCount = myVouchers.filter(v =>
    v.status === 'active' && (!v.expiry_date || !isPast(parseISO(v.expiry_date)))
  ).length;

  return (
    <>
      <button
        onClick={() => navigate('/member-card')}
        style={{
          display: 'block', width: '100%', background: '#F5EDE0',
          border: '1px solid #EDE4D8', borderRadius: 16,
          padding: '10px 14px', cursor: 'pointer', textAlign: 'left',
        }}
      >
        {/* Row 1: Tier label */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <Crown style={{ width: 15, height: 15, color: '#C8832A', flexShrink: 0 }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: '#E53E3E' }}>{tier?.name || 'Đồng'}</span>
        </div>

        {/* Row 2: Points + Voucher button (never wrap) */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
          {/* Points */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0, flexShrink: 1 }}>
            <span style={{ fontSize: 13 }}>⭐</span>
            <span style={{
              fontSize: 14, fontWeight: 700, color: '#1E0F00',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              {points.toLocaleString()} điểm
            </span>
          </div>

          {/* Voucher button — always right, no wrap */}
          <button
            onClick={e => { e.stopPropagation(); setVoucherOpen(true); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 4,
              background: activeVoucherCount > 0 ? '#2E9E9A' : '#ffffff',
              border: `1px solid #2E9E9A`,
              borderRadius: 20, padding: '5px 11px',
              fontSize: 12, fontWeight: 700,
              color: activeVoucherCount > 0 ? '#ffffff' : '#2E9E9A',
              whiteSpace: 'nowrap', flexShrink: 0, cursor: 'pointer',
            }}
          >
            <span>🎟️</span>
            <span>{activeVoucherCount > 0 ? `${activeVoucherCount} Voucher` : 'Voucher'}</span>
          </button>
        </div>

        {/* Row 3: Progress bar */}
        <div>
          <div style={{ height: 5, background: '#EDE4D8', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${progress}%`, background: '#C8832A', borderRadius: 99, transition: 'width 0.4s' }} />
          </div>
          {nextTierName && pointsNeeded > 0 && (
            <p style={{ fontSize: 10, color: '#9C7A5A', marginTop: 3 }}>
              Còn {pointsNeeded.toLocaleString()} điểm lên hạng {nextTierName}
            </p>
          )}
        </div>
      </button>

      <VoucherSheet open={voucherOpen} onClose={() => setVoucherOpen(false)} userId={user?.id} userPoints={points} />
    </>
  );
}