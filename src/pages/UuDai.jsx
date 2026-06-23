import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Gift, Calendar, Newspaper, History } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import RewardCard from '@/components/rewards/RewardCard';
import EmptyState from '@/components/shared/EmptyState';
import ArticleCard from '@/components/news/ArticleCard.jsx';
import { calculateTier } from '@/lib/tierUtils';
import { format } from 'date-fns';
import { Star } from 'lucide-react';

const TABS = [
  { id: 'rewards', label: 'Đổi thưởng', emoji: '🎁' },
  { id: 'events', label: 'Sự kiện', emoji: '🎉' },
  { id: 'news', label: 'Tin tức', emoji: '📰' },
];

function EventCard({ event }) {
  const navigate = useNavigate();
  const now = new Date();
  const ongoing = new Date(event.start_date) <= now && new Date(event.end_date) >= now;
  return (
    <button
      onClick={() => navigate(`/events/${event.id}`)}
      className="w-full text-left bg-white rounded-2xl border border-[#EDD9C0] overflow-hidden shadow-sm active:scale-[0.98] transition-transform"
    >
      <div className="h-36 relative overflow-hidden" style={{ background: 'linear-gradient(135deg,#3D1C02,#C47A2B)' }}>
        {event.banner_image ? (
          <img src={event.banner_image} alt={event.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">🎉</div>
        )}
        {ongoing && (
          <span className="absolute top-2 left-2 bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            Đang diễn ra
          </span>
        )}
      </div>
      <div className="p-3">
        <p className="font-heading font-bold text-sm text-[#3D1C02]">{event.name}</p>
        <p className="text-[10px] text-[#9C7A5A] mt-1">
          {format(new Date(event.start_date), 'dd/MM/yyyy')} – {format(new Date(event.end_date), 'dd/MM/yyyy')}
        </p>
        {event.participation_reward_points > 0 && (
          <div className="flex items-center gap-1 mt-1.5">
            <Star className="w-3 h-3 text-[#C47A2B]" />
            <span className="text-[10px] font-bold text-[#C47A2B]">+{event.participation_reward_points} điểm khi tham gia</span>
          </div>
        )}
      </div>
    </button>
  );
}

export default function UuDai() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('rewards');
  const [confirmReward, setConfirmReward] = useState(null);
  const [isRedeeming, setIsRedeeming] = useState(false);

  const { data: me, refetch: refetchMe } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  const { data: rewards = [] } = useQuery({ queryKey: ['rewards'], queryFn: () => base44.entities.Reward.filter({ is_active: true }) });
  const { data: redemptions = [], refetch: refetchRedemptions } = useQuery({
    queryKey: ['redemptions', me?.id],
    queryFn: () => base44.entities.Redemption.filter({ user_id: me?.id }, '-created_date'),
    enabled: !!me?.id,
  });
  const { data: events = [] } = useQuery({
    queryKey: ['events'],
    queryFn: () => base44.entities.Event.filter({ is_active: true }, 'start_date'),
  });
  const { data: articles = [] } = useQuery({
    queryKey: ['articles-published'],
    queryFn: () => base44.entities.Article.filter({ status: 'published' }, '-created_date'),
  });

  const now = new Date();
  const ongoing = events.filter(e => new Date(e.start_date) <= now && new Date(e.end_date) >= now);
  const upcoming = events.filter(e => new Date(e.start_date) > now);
  const ended = events.filter(e => new Date(e.end_date) < now);

  const handleRedeem = async () => {
    if (!confirmReward || !me) return;
    setIsRedeeming(true);
    const newPoints = me.points - confirmReward.points_required;
    await base44.entities.Redemption.create({ user_id: me.id, reward_id: confirmReward.id, reward_name: confirmReward.name, points_spent: confirmReward.points_required, status: 'completed' });
    await base44.entities.Transaction.create({ user_id: me.id, type: 'redeem', points: -confirmReward.points_required, description: `Đổi thưởng: ${confirmReward.name}`, balance_after: newPoints });
    if (confirmReward.quantity !== undefined && confirmReward.quantity !== null) {
      await base44.entities.Reward.update(confirmReward.id, { quantity: confirmReward.quantity - 1 });
    }
    await base44.auth.updateMe({ points: newPoints });
    await refetchMe();
    await refetchRedemptions();
    setConfirmReward(null);
    setIsRedeeming(false);
    toast.success(`Đổi thành công "${confirmReward.name}"!`);
  };

  return (
    <div className="max-w-lg mx-auto pb-24" style={{ background: '#FDF6EC', minHeight: '100vh' }}>
      {/* Header */}
      <div className="px-4 pt-6 pb-4">
        <h1 className="font-heading text-xl font-bold text-[#3D1C02]">Ưu đãi</h1>
        <p className="text-xs text-[#9C7A5A] mt-0.5">
          Điểm: <span className="font-bold text-[#C47A2B]">{(me?.points || 0).toLocaleString()}</span>
        </p>
      </div>

      {/* Sub-tabs */}
      <div className="px-4 mb-4">
        <div className="flex gap-1 p-1 rounded-2xl" style={{ background: '#EDD9C0' }}>
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className="flex-1 py-2 rounded-xl text-xs font-bold transition-all duration-200"
              style={activeTab === t.id ? { background: '#3D1C02', color: '#E8B84B' } : { color: '#9C7A5A' }}
            >
              {t.emoji} {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Đổi thưởng ── */}
      {activeTab === 'rewards' && (
        <div className="px-4">
          {/* Gift order shortcut */}
          <Link
            to="/gift-order"
            className="flex items-center gap-3 rounded-2xl p-4 mb-4 text-white"
            style={{ background: 'linear-gradient(135deg,#3D1C02,#7B3F15)' }}
          >
            <span className="text-2xl">🎁</span>
            <div className="flex-1">
              <p className="font-semibold text-sm">Tặng quà cho người thân</p>
              <p className="text-xs opacity-70">Gửi chocolate Saynama ngọt ngào</p>
            </div>
            <span className="text-white/50">›</span>
          </Link>

          {rewards.length === 0 ? (
            <EmptyState icon={Gift} title="Chưa có phần thưởng" description="Phần thưởng sẽ sớm được cập nhật" />
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {rewards.map((reward, i) => (
                <div key={reward.id} className="stagger-item" style={{ animationDelay: `${i * 60}ms` }}>
                  <RewardCard reward={reward} userPoints={me?.points || 0} onRedeem={setConfirmReward} />
                </div>
              ))}
            </div>
          )}

          {/* History shortcut */}
          {redemptions.length > 0 && (
            <div className="mt-5">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#3D1C02] mb-3">Đã đổi gần đây</p>
              <div className="space-y-2">
                {redemptions.slice(0, 3).map(r => (
                  <div key={r.id} className="bg-white rounded-xl border border-[#EDD9C0] p-3 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm text-[#3D1C02]">{r.reward_name}</p>
                      <p className="text-[10px] text-[#9C7A5A] mt-0.5">{format(new Date(r.created_date), 'dd/MM/yyyy')}</p>
                    </div>
                    <span className="text-sm font-bold text-red-500">-{r.points_spent} đ</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Sự kiện ── */}
      {activeTab === 'events' && (
        <div className="px-4 space-y-4">
          {ongoing.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-green-700 mb-2">🟢 Đang diễn ra</p>
              <div className="space-y-3">{ongoing.map(e => <EventCard key={e.id} event={e} />)}</div>
            </div>
          )}
          {upcoming.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#9C7A5A] mb-2">📅 Sắp diễn ra</p>
              <div className="space-y-3">{upcoming.map(e => <EventCard key={e.id} event={e} />)}</div>
            </div>
          )}
          {ended.length > 0 && (
            <div className="opacity-60">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#9C7A5A] mb-2">⏹ Đã kết thúc</p>
              <div className="space-y-3">{ended.map(e => <EventCard key={e.id} event={e} />)}</div>
            </div>
          )}
          {events.length === 0 && <EmptyState icon={Calendar} title="Chưa có sự kiện" description="Sự kiện sắp tới sẽ xuất hiện ở đây" />}
        </div>
      )}

      {/* ── Tin tức ── */}
      {activeTab === 'news' && (
        <div className="px-4">
          {articles.length === 0 ? (
            <EmptyState icon={Newspaper} title="Chưa có bài viết" description="Bài viết sẽ sớm được cập nhật" />
          ) : (
            <div className="space-y-4">
              {articles.map(a => (
                <ArticleCard key={a.id} article={a} onClick={() => navigate(`/news/${a.id}`)} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Confirm Redeem Dialog */}
      <Dialog open={!!confirmReward} onOpenChange={() => setConfirmReward(null)}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading">Xác nhận đổi thưởng</DialogTitle>
          </DialogHeader>
          {confirmReward && (
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: '#f5e6d0' }}>
                <Gift className="w-7 h-7 text-[#C47A2B]" />
              </div>
              <p className="font-semibold text-[#3D1C02]">{confirmReward.name}</p>
              <p className="text-sm text-[#9C7A5A] mt-1">Dùng <span className="font-bold text-[#C47A2B]">{confirmReward.points_required}</span> điểm</p>
              <p className="text-xs text-[#9C7A5A] mt-1">Số dư sau: {((me?.points || 0) - confirmReward.points_required).toLocaleString()} điểm</p>
            </div>
          )}
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setConfirmReward(null)} className="flex-1 rounded-xl">Hủy</Button>
            <Button onClick={handleRedeem} disabled={isRedeeming} className="flex-1 rounded-xl" style={{ background: '#3D1C02', color: '#E8B84B' }}>
              {isRedeeming ? 'Đang xử lý...' : 'Đổi ngay'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}