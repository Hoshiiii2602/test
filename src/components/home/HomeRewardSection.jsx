import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Gift, Star } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { ensureArray } from '@/lib/ensureArray';

const T = {
  text: '#1E0F00', eyebrow: '#B08D6A', gold: '#C8832A',
  card: '#FFFFFF', border: '#EDE4D8', surface: '#F5EDE0', dark: '#3D2010',
};

export default function HomeRewardSection({ me, onPointsUpdated }) {
  const [confirmReward, setConfirmReward] = useState(null);
  const [isRedeeming, setIsRedeeming] = useState(false);

  const { data: rewardsRaw } = useQuery({
    queryKey: ['rewards'],
    queryFn: () => base44.entities.Reward.filter({ is_active: true }),
  });

  const rewards = ensureArray(rewardsRaw);
  const featured = rewards.slice(0, 4);
  if (featured.length === 0) return null;

  const handleRedeemClick = (reward) => {
    const userPoints = me?.points || 0;
    if (userPoints < reward.points_required) {
      toast.error(`Cần thêm ${(reward.points_required - userPoints).toLocaleString()} điểm`);
      return;
    }
    setConfirmReward(reward);
  };

  const handleRedeem = async () => {
    if (!confirmReward || !me) return;
    setIsRedeeming(true);
    const newPoints = me.points - confirmReward.points_required;
    await base44.entities.Redemption.create({
      user_id: me.id, reward_id: confirmReward.id,
      reward_name: confirmReward.name, points_spent: confirmReward.points_required, status: 'completed',
    });
    await base44.entities.Transaction.create({
      user_id: me.id, type: 'redeem', points: -confirmReward.points_required,
      description: `Đổi thưởng: ${confirmReward.name}`, balance_after: newPoints,
    });
    if (confirmReward.quantity != null) {
      await base44.entities.Reward.update(confirmReward.id, { quantity: confirmReward.quantity - 1 });
    }
    await base44.auth.updateMe({ points: newPoints });
    if (onPointsUpdated) onPointsUpdated();
    setConfirmReward(null);
    setIsRedeeming(false);
    toast.success(`Đã đổi "${confirmReward.name}"!`);
  };

  return (
    <>
      <div style={{ marginTop: 40 }}>
        <div style={{ paddingInline: 24, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <p style={{ margin: 0, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: T.eyebrow }}>ƯU ĐÃI</p>
            <p style={{ margin: '4px 0 0', fontSize: 22, fontWeight: 800, color: T.text, lineHeight: 1.0, fontFamily: 'var(--font-heading)' }}>Đổi thưởng</p>
          </div>
          <Link to="/rewards" style={{ fontSize: 12, fontWeight: 600, color: '#2E9E9A' , textDecoration: 'none', paddingBottom: 2 }}>Xem tất cả →</Link>
        </div>

        {/* horizontal grid for equal height */}
        <div style={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: 140, gap: 12, overflowX: 'auto', paddingInline: 24, paddingBottom: 4, alignItems: 'stretch' }} className="no-scrollbar">
          {featured.map(reward => {
            const canAfford = (me?.points || 0) >= reward.points_required;
            const outOfStock = reward.quantity !== undefined && reward.quantity !== null && reward.quantity <= 0;
            return (
              <div key={reward.id} style={{ background: '#FFFFFF', borderRadius: 16, border: '1px solid #2E9E9A', display: 'flex', flexDirection: 'column', overflow: 'hidden', height: 160 }}>
                {/* Icon area — fixed height */}
                <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: '#f0fdfb', overflow: 'hidden' }}>
                  {reward.image_url
                    ? <img src={reward.image_url} alt={reward.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    : <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#d0f0ee', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Gift style={{ width: 16, height: 16, color: '#2E9E9A' }} />
                      </div>
                  }
                </div>
                {/* Body — flex fills remaining height */}
                <div style={{ padding: '8px 10px', display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
                  <p style={{ fontSize: 12, fontWeight: 700, color: '#1E0F00', lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', margin: 0 }}>{reward.name}</p>
                  {reward.description && (
                    <p style={{ fontSize: 10, color: '#B08D6A', lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden', margin: '3px 0 0' }}>{reward.description}</p>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: 6, gap: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
                      <Star style={{ width: 10, height: 10, color: '#2E9E9A', fill: '#2E9E9A' }} />
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#2E9E9A' }}>{reward.points_required.toLocaleString()}</span>
                    </div>
                    <button
                      onClick={() => handleRedeemClick(reward)}
                      disabled={outOfStock}
                      style={{
                        padding: '4px 10px', borderRadius: 99, fontSize: 10, fontWeight: 700,
                        border: 'none', cursor: outOfStock ? 'not-allowed' : 'pointer',
                        background: (canAfford && !outOfStock) ? '#2E9E9A' : '#e0e0e0',
                        color: (canAfford && !outOfStock) ? '#ffffff' : '#888',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {outOfStock ? 'Hết' : 'Đổi'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Dialog open={!!confirmReward} onOpenChange={() => setConfirmReward(null)}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: 'var(--font-heading)', color: T.text }}>Xác nhận đổi thưởng</DialogTitle>
          </DialogHeader>
          {confirmReward && (
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: T.surface, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                <Gift style={{ width: 24, height: 24, color: T.gold }} />
              </div>
              <p style={{ fontWeight: 600, color: T.text, margin: 0 }}>{confirmReward.name}</p>
              <p style={{ fontSize: 13, color: T.eyebrow, marginTop: 4 }}>
                Dùng <span style={{ fontWeight: 700, color: T.gold }}>{confirmReward.points_required.toLocaleString()}</span> điểm
              </p>
            </div>
          )}
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setConfirmReward(null)} className="flex-1 rounded-xl">Hủy</Button>
            <Button onClick={handleRedeem} disabled={isRedeeming} className="flex-1 rounded-xl" style={{ background: '#2E9E9A', color: '#ffffff' }}>
              {isRedeeming ? 'Đang xử lý...' : 'Đổi ngay'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}