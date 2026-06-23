import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ArrowLeft, Star, Gift, CheckCircle, Info } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useAuth } from '@/lib/AuthContext';

const T = { bg: '#DEF6F5', text: '#1E0F00', eyebrow: '#B08D6A', card: '#FFFFFF', border: '#5CC8C4', gold: '#2E9E9A', surface: '#f0fdfb' };

export default function RewardDetail() {
  const { id } = useParams();
  const { user: authUser } = useAuth();
  const [confirm, setConfirm] = useState(false);
  const [redeeming, setRedeeming] = useState(false);

  const { data: reward, isLoading } = useQuery({
    queryKey: ['reward', id],
    queryFn: () => base44.entities.Reward.filter({ id }),
    select: d => d?.[0],
  });

  const { data: me, refetch: refetchMe } = useQuery({
    queryKey: ['me'],
    queryFn: () => base44.auth.me(),
  });

  if (isLoading) return (
    <div style={{ background: T.bg, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="w-8 h-8 border-4 border-[#5CC8C4] border-t-[#2E9E9A] rounded-full animate-spin" />
    </div>
  );

  if (!reward) return (
    <div style={{ background: T.bg, minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
      <p style={{ color: T.eyebrow }}>Không tìm thấy phần thưởng</p>
      <Link to="/rewards" style={{ color: T.gold, fontSize: 14 }}>← Quay lại</Link>
    </div>
  );

  const userPoints = me?.points || 0;
  const canAfford = userPoints >= reward.points_required;
  const outOfStock = reward.quantity !== undefined && reward.quantity !== null && reward.quantity <= 0;
  const disabled = !canAfford || outOfStock;

  const handleRedeem = async () => {
    if (!me) return;
    setRedeeming(true);
    const newPoints = me.points - reward.points_required;
    await base44.entities.Redemption.create({ user_id: me.id, reward_id: reward.id, reward_name: reward.name, points_spent: reward.points_required, status: 'completed' });
    await base44.entities.Transaction.create({ user_id: me.id, type: 'redeem', points: -reward.points_required, description: `Đổi thưởng: ${reward.name}`, balance_after: newPoints });
    if (reward.quantity != null) await base44.entities.Reward.update(reward.id, { quantity: reward.quantity - 1 });
    await base44.auth.updateMe({ points: newPoints });
    await refetchMe();
    setConfirm(false);
    setRedeeming(false);
    toast.success(`Đã đổi "${reward.name}" thành công!`);
  };

  return (
    <div style={{ background: T.bg, minHeight: '100vh', maxWidth: 480, margin: '0 auto', paddingBottom: 100 }} className="page-enter">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '40px 24px 20px' }}>
        <Link to="/rewards" style={{ width: 40, height: 40, borderRadius: '50%', background: T.card, border: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', flexShrink: 0 }}>
          <ArrowLeft style={{ width: 16, height: 16, color: T.text }} />
        </Link>
        <div>
          <p style={{ margin: 0, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: T.eyebrow }}>ĐỔI THƯỞNG</p>
          <h1 style={{ margin: '4px 0 0', fontSize: 20, fontWeight: 800, color: T.text, fontFamily: 'var(--font-heading)', lineHeight: 1.1 }}>Chi tiết phần thưởng</h1>
        </div>
      </div>

      {/* Image */}
      <div style={{ marginInline: 24, borderRadius: 20, overflow: 'hidden', background: T.surface, border: `1px solid ${T.border}`, aspectRatio: '16/9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {reward.image_url
          ? <img src={reward.image_url} alt={reward.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          : <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, color: T.gold }}>
              <Gift style={{ width: 48, height: 48 }} />
              <span style={{ fontSize: 12, color: T.eyebrow }}>Chưa có hình ảnh</span>
            </div>
        }
      </div>

      {/* Info card */}
      <div style={{ marginInline: 24, marginTop: 16, background: T.card, borderRadius: 20, border: `1px solid ${T.border}`, padding: '20px' }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: T.text, fontFamily: 'var(--font-heading)', margin: '0 0 8px' }}>{reward.name}</h2>

        {/* Points */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
          <Star style={{ width: 16, height: 16, color: T.gold, fill: T.gold }} />
          <span style={{ fontSize: 18, fontWeight: 800, color: T.gold }}>{reward.points_required.toLocaleString()} điểm</span>
          {reward.quantity != null && (
            <span style={{ marginLeft: 8, fontSize: 12, color: T.eyebrow, background: '#f0fdfb', border: `1px solid ${T.border}`, borderRadius: 99, padding: '2px 10px' }}>
              Còn {reward.quantity} lượt
            </span>
          )}
        </div>

        {/* Description */}
        {reward.description && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <Info style={{ width: 14, height: 14, color: T.gold }} />
              <span style={{ fontSize: 13, fontWeight: 700, color: T.text }}>Mô tả</span>
            </div>
            <p style={{ fontSize: 14, color: '#555', lineHeight: 1.6, margin: 0 }}>{reward.description}</p>
          </div>
        )}

        {/* Applicable for */}
        {reward.applicable_for && (
          <div style={{ background: '#f0fdfb', border: `1px solid ${T.border}`, borderRadius: 12, padding: '12px 14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <CheckCircle style={{ width: 14, height: 14, color: T.gold }} />
              <span style={{ fontSize: 13, fontWeight: 700, color: T.text }}>Có thể áp dụng cho</span>
            </div>
            <p style={{ fontSize: 14, color: '#555', lineHeight: 1.6, margin: 0 }}>{reward.applicable_for}</p>
          </div>
        )}

        {/* User points status */}
        <div style={{ marginTop: 16, padding: '10px 14px', background: canAfford ? '#f0fdfb' : '#fff8f0', borderRadius: 10, border: `1px solid ${canAfford ? T.border : '#f0c9a0'}` }}>
          <p style={{ margin: 0, fontSize: 13, color: canAfford ? T.gold : '#C47A2B', fontWeight: 600 }}>
            {canAfford
              ? `✓ Bạn có ${userPoints.toLocaleString()} điểm — đủ để đổi`
              : `Bạn cần thêm ${(reward.points_required - userPoints).toLocaleString()} điểm nữa`
            }
          </p>
        </div>
      </div>

      {/* Redeem button */}
      <div style={{ paddingInline: 24, marginTop: 20 }}>
        <button
          disabled={disabled}
          onClick={() => !disabled && setConfirm(true)}
          style={{
            width: '100%', padding: '16px', borderRadius: 16, fontSize: 16, fontWeight: 800,
            border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
            background: outOfStock ? '#ccc' : disabled ? '#e0e0e0' : '#2E9E9A',
            color: disabled ? '#999' : '#ffffff',
            transition: 'background 0.15s',
          }}
        >
          {outOfStock ? 'Đã hết' : !canAfford ? `Chưa đủ điểm` : '🎁 Đổi ngay'}
        </button>
      </div>

      {/* Confirm dialog */}
      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: 'var(--font-heading)', color: T.text }}>Xác nhận đổi thưởng</DialogTitle>
          </DialogHeader>
          <div style={{ textAlign: 'center', padding: '12px 0' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: T.surface, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
              <Gift style={{ width: 24, height: 24, color: T.gold }} />
            </div>
            <p style={{ fontWeight: 600, color: T.text, margin: 0 }}>{reward.name}</p>
            <p style={{ fontSize: 13, color: T.eyebrow, marginTop: 4 }}>Dùng <span style={{ fontWeight: 700, color: T.gold }}>{reward.points_required.toLocaleString()}</span> điểm</p>
            <p style={{ fontSize: 12, color: T.eyebrow, marginTop: 2 }}>Số dư sau: {(userPoints - reward.points_required).toLocaleString()} điểm</p>
          </div>
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setConfirm(false)} className="flex-1 rounded-xl">Hủy</Button>
            <Button onClick={handleRedeem} disabled={redeeming} className="flex-1 rounded-xl" style={{ background: '#2E9E9A', color: '#ffffff' }}>
              {redeeming ? 'Đang xử lý...' : 'Xác nhận'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}