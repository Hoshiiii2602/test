import React, { useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Copy, Share2, Users, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import EmptyState from '@/components/shared/EmptyState';

export default function Referral() {
  const { data: me, refetch: refetchMe } = useQuery({
    queryKey: ['me'],
    queryFn: () => base44.auth.me(),
  });

  // Generate referral code if not exists
  useEffect(() => {
    if (me && !me.referral_code) {
      const code = 'SAY' + Math.random().toString(36).substring(2, 8).toUpperCase();
      base44.auth.updateMe({ referral_code: code }).then(() => refetchMe());
    }
  }, [me]);

  const { data: referrals = [] } = useQuery({
    queryKey: ['referrals', me?.id],
    queryFn: () => base44.entities.Referral.filter({ referrer_id: me?.id }),
    enabled: !!me?.id,
  });

  const copyCode = () => {
    navigator.clipboard.writeText(me?.referral_code || '');
    toast.success('Đã sao chép mã giới thiệu!');
  };

  const shareCode = () => {
    const text = `🍫 Tham gia Saynama và nhận 50 điểm khi mua đơn đầu tiên! Dùng mã: ${me?.referral_code}`;
    if (navigator.share) {
      navigator.share({ text });
    } else {
      navigator.clipboard.writeText(text);
      toast.success('Đã sao chép nội dung chia sẻ!');
    }
  };

  const successfulReferrals = referrals.filter((r) => r.bonus_given);

  return (
    <div className="max-w-lg mx-auto px-4 pt-6 pb-24">
      <h1 className="font-heading text-2xl font-bold mb-1">Giới thiệu bạn bè</h1>
      <p className="text-sm text-muted-foreground mb-6">
        Giới thiệu bạn bè và nhận thưởng cho cả hai!
      </p>

      {/* Referral Code Card */}
      <div className="bg-gradient-to-br from-secondary/10 to-accent/10 rounded-2xl p-6 border border-secondary/20 text-center mb-6">
        <p className="text-sm text-muted-foreground mb-2">Mã giới thiệu của bạn</p>
        <div className="bg-card rounded-xl px-6 py-3 inline-block mb-4 border border-border">
          <span className="font-heading text-2xl font-bold tracking-widest text-secondary">
            {me?.referral_code || '...'}
          </span>
        </div>
        <div className="flex gap-3 justify-center">
          <Button onClick={copyCode} variant="outline" className="rounded-xl">
            <Copy className="w-4 h-4 mr-2" /> Sao chép
          </Button>
          <Button onClick={shareCode} className="rounded-xl bg-secondary hover:bg-secondary/90">
            <Share2 className="w-4 h-4 mr-2" /> Chia sẻ
          </Button>
        </div>
      </div>

      {/* Rewards Info */}
      <div className="bg-card rounded-2xl border border-border p-4 mb-6">
        <h3 className="font-heading font-semibold text-sm mb-3">Phần thưởng</h3>
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center">
              <Gift className="w-4 h-4 text-secondary" />
            </div>
            <div>
              <p className="text-sm font-medium">Người giới thiệu</p>
              <p className="text-xs text-muted-foreground">+100 điểm khi bạn bè mua đơn đầu tiên</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
              <Gift className="w-4 h-4 text-accent" />
            </div>
            <div>
              <p className="text-sm font-medium">Người được giới thiệu</p>
              <p className="text-xs text-muted-foreground">+50 điểm khi mua đơn đầu tiên</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-card rounded-2xl border border-border p-4">
        <h3 className="font-heading font-semibold text-sm mb-3">Thống kê giới thiệu</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-muted rounded-xl">
            <p className="text-2xl font-heading font-bold text-secondary">{referrals.length}</p>
            <p className="text-xs text-muted-foreground">Tổng lời mời</p>
          </div>
          <div className="text-center p-3 bg-muted rounded-xl">
            <p className="text-2xl font-heading font-bold text-secondary">{successfulReferrals.length}</p>
            <p className="text-xs text-muted-foreground">Thành công</p>
          </div>
        </div>

        {referrals.length === 0 && (
          <div className="mt-4">
            <EmptyState icon={Users} title="Chưa có lời mời nào" description="Chia sẻ mã để bắt đầu" />
          </div>
        )}
      </div>
    </div>
  );
}