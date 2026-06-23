import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Calendar, Star, Clock, CheckCircle, Trophy } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { format, differenceInSeconds } from 'date-fns';
import { toast } from 'sonner';
import VotingScreen from '@/components/voting/VotingScreen';
import ContestantForm from '@/components/voting/ContestantForm';
import VoteLeaderboard from '@/components/voting/VoteLeaderboard';

function FlipUnit({ value, label }) {
  const display = String(value).padStart(2, '0');
  return (
    <div className="flex flex-col items-center">
      <div className="bg-primary text-primary-foreground rounded-lg px-3 py-2 min-w-[48px] text-center shadow-md">
        <span className="font-heading text-xl font-bold flip-digit" key={value}>{display}</span>
      </div>
      <span className="text-[9px] text-muted-foreground mt-1 uppercase tracking-wide">{label}</span>
    </div>
  );
}

function Countdown({ targetDate, label }) {
  const [time, setTime] = useState({ d: 0, h: 0, m: 0, s: 0 });
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    const tick = () => {
      const secs = differenceInSeconds(new Date(targetDate), new Date());
      if (secs <= 0) { setEnded(true); return; }
      setTime({
        d: Math.floor(secs / 86400),
        h: Math.floor((secs % 86400) / 3600),
        m: Math.floor((secs % 3600) / 60),
        s: secs % 60,
      });
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [targetDate]);

  if (ended) return (
    <div className="bg-muted rounded-xl px-4 py-3 text-center mb-4">
      <p className="text-sm text-muted-foreground font-semibold">Đã kết thúc</p>
    </div>
  );

  return (
    <div className="rounded-xl px-4 py-4 mb-4 text-center border border-border bg-card/60">
      <p className="text-xs text-muted-foreground mb-3 font-medium">{label}</p>
      <div className="flex justify-center gap-3 items-end">
        {time.d > 0 && <FlipUnit value={time.d} label="ngày" />}
        <FlipUnit value={time.h} label="giờ" />
        <span className="font-bold text-xl text-muted-foreground mb-3">:</span>
        <FlipUnit value={time.m} label="phút" />
        <span className="font-bold text-xl text-muted-foreground mb-3">:</span>
        <FlipUnit value={time.s} label="giây" />
      </div>
    </div>
  );
}

export default function EventDetail() {
  const { id } = useParams();
  const [isJoining, setIsJoining] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);
  // voting: null | 'choose' | 'voting' | 'contestant'
  const [votingMode, setVotingMode] = useState(null);

  const { data: me, refetch: refetchMe } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  const { data: events = [] } = useQuery({
    queryKey: ['events'],
    queryFn: () => base44.entities.Event.list(),
  });
  const event = events.find(e => e.id === id);

  const now = new Date();
  const isOngoing = event && new Date(event.start_date) <= now && new Date(event.end_date) >= now;
  const isUpcoming = event && new Date(event.start_date) > now;
  const isEnded = event && new Date(event.end_date) < now;

  const handleJoin = async () => {
    if (!me || !event || !isOngoing) return;

    if (event.voting_enabled) {
      setVotingMode('choose');
      return;
    }

    setIsJoining(true);
    if (event.participation_reward_points > 0) {
      const newPoints = (me.points || 0) + event.participation_reward_points;
      const newTotalEarned = (me.total_points_earned || 0) + event.participation_reward_points;
      await base44.entities.Transaction.create({
        user_id: me.id, type: 'earn', points: event.participation_reward_points,
        description: `Tham gia sự kiện: ${event.name}`, balance_after: newPoints,
      });
      await base44.auth.updateMe({ points: newPoints, total_points_earned: newTotalEarned });
      await refetchMe();
    }
    setHasJoined(true);
    setIsJoining(false);
    toast.success(`Tham gia thành công!${event.participation_reward_points > 0 ? ` +${event.participation_reward_points} điểm` : ''}`);
  };

  if (!event) return (
    <div className="max-w-lg mx-auto px-4 pt-6">
      <div className="animate-pulse space-y-4">
        <div className="h-48 bg-muted rounded-2xl" />
        <div className="h-6 bg-muted rounded w-3/4" />
        <div className="h-4 bg-muted rounded w-1/2" />
      </div>
    </div>
  );

  // Voting choose bottom sheet
  if (votingMode === 'choose') {
    return (
      <div className="fixed inset-0 bg-black/60 z-[100] flex items-end">
        <div className="bg-background w-full max-w-lg mx-auto rounded-t-3xl p-5">
          <h3 className="font-heading font-bold text-center text-base mb-1">Bạn muốn làm gì?</h3>
          <p className="text-xs text-center text-muted-foreground mb-5">Sự kiện bình chọn · {event.name}</p>
          <div className="space-y-3">
            <button
              onClick={() => setVotingMode('voting')}
              className="w-full bg-card border-2 border-secondary rounded-2xl p-4 text-left flex items-center gap-3"
            >
              <span className="text-2xl">⭐</span>
              <div>
                <p className="font-semibold">Tôi muốn bình chọn</p>
                <p className="text-xs text-muted-foreground">Nhận +{event.vote_reward_points || 10} điểm mỗi lần bình chọn</p>
              </div>
            </button>
            <button
              onClick={() => setVotingMode('contestant')}
              className="w-full bg-card border-2 border-border rounded-2xl p-4 text-left flex items-center gap-3"
            >
              <span className="text-2xl">🙋</span>
              <div>
                <p className="font-semibold">Tôi muốn tham gia thi</p>
                <p className="text-xs text-muted-foreground">Nộp bài dự thi vào pool bình chọn</p>
              </div>
            </button>
            <p className="text-[10px] text-center text-muted-foreground">Người tham gia thi vẫn có thể bình chọn cho người khác</p>
          </div>
          <Button variant="outline" onClick={() => setVotingMode(null)} className="w-full rounded-xl mt-4">Hủy</Button>
        </div>
      </div>
    );
  }

  if (votingMode === 'voting') {
    return (
      <div className="max-w-lg mx-auto pt-6 pb-8">
        <div className="flex items-center gap-3 px-4 mb-4">
          <button onClick={() => setVotingMode(null)} className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="font-heading font-bold">Bình chọn</h2>
        </div>
        <VotingScreen event={event} me={me} onClose={() => setVotingMode(null)} />
      </div>
    );
  }

  if (votingMode === 'contestant') {
    return (
      <div className="max-w-lg mx-auto pt-6 pb-8">
        <div className="flex items-center gap-3 px-4 mb-4">
          <button onClick={() => setVotingMode(null)} className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="font-heading font-bold">Đăng ký dự thi</h2>
        </div>
        <ContestantForm event={event} me={me} onClose={() => setVotingMode(null)} />
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto pb-8">
      {/* Banner */}
      <div className="relative h-52 bg-gradient-to-br from-secondary/20 to-accent/20 overflow-hidden">
        {event.banner_image ? (
          <img src={event.banner_image} alt={event.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl">🎉</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <Link to="/events" className="absolute top-4 left-4 w-9 h-9 rounded-full bg-black/40 flex items-center justify-center">
          <ArrowLeft className="w-4 h-4 text-white" />
        </Link>
        {isOngoing && (
          <span className="absolute top-4 right-4 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">Đang diễn ra</span>
        )}
        {event.voting_enabled && (
          <span className="absolute bottom-4 right-4 bg-purple-600 text-white text-xs font-bold px-3 py-1 rounded-full">🗳️ Bình chọn</span>
        )}
      </div>

      <div className="px-4 pt-5">
        <h1 className="font-heading text-xl font-bold mb-2">{event.name}</h1>
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
          <Calendar className="w-4 h-4" />
          <span>{format(new Date(event.start_date), 'dd/MM/yyyy')} – {format(new Date(event.end_date), 'dd/MM/yyyy')}</span>
        </div>

        {isUpcoming && <Countdown targetDate={event.start_date} label="Bắt đầu sau" />}
        {isOngoing && <Countdown targetDate={event.end_date} label="Kết thúc sau" />}
        {isEnded && (
          <div className="bg-muted rounded-xl px-4 py-3 text-center text-sm text-muted-foreground mb-4">Sự kiện đã kết thúc</div>
        )}

        {/* Voting info */}
        {event.voting_enabled && (
          <div className="flex items-center gap-3 bg-purple-50 rounded-xl p-3 my-4 border border-purple-100">
            <span className="text-2xl">🗳️</span>
            <div>
              <p className="text-xs font-semibold text-purple-800">Sự kiện có bình chọn</p>
              <p className="text-xs text-purple-600">+{event.vote_reward_points || 10} điểm mỗi lần bình chọn</p>
            </div>
          </div>
        )}

        {event.participation_reward_points > 0 && !event.voting_enabled && (
          <div className="flex items-center gap-3 bg-accent/10 rounded-xl p-3 my-4 border border-accent/20">
            <Star className="w-5 h-5 text-accent-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Phần thưởng khi tham gia</p>
              <p className="font-bold text-secondary">+{event.participation_reward_points} điểm</p>
            </div>
          </div>
        )}

        {event.description && (
          <div className="mb-4">
            <h2 className="font-heading font-semibold mb-2">Mô tả sự kiện</h2>
            <div className="text-sm text-muted-foreground prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: event.description }} />
          </div>
        )}

        {event.how_to_participate && (
          <div className="mb-5">
            <h2 className="font-heading font-semibold mb-2">Cách tham gia</h2>
            <div className="text-sm text-muted-foreground prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: event.how_to_participate }} />
          </div>
        )}

        {/* Join button */}
        {isOngoing && (
          <Button
            onClick={handleJoin}
            disabled={isJoining || (!event.voting_enabled && hasJoined)}
            className="w-full h-12 rounded-xl bg-secondary hover:bg-secondary/90 font-semibold text-base"
          >
            {!event.voting_enabled && hasJoined ? (
              <><CheckCircle className="w-5 h-5 mr-2" /> Đã tham gia!</>
            ) : isJoining ? 'Đang xử lý...' : event.voting_enabled ? '🗳️ Tham gia / Bình chọn' : '🎉 Tham gia ngay'}
          </Button>
        )}
        {isUpcoming && (
          <Button disabled className="w-full h-12 rounded-xl font-semibold text-base">
            <Clock className="w-5 h-5 mr-2" /> Chưa bắt đầu
          </Button>
        )}

        {/* Leaderboard for voting events */}
        {event.voting_enabled && (
          <div className="mt-6">
            <div className="flex items-center gap-2 mb-3">
              <Trophy className="w-4 h-4 text-secondary" />
              <h2 className="font-heading font-semibold">Bảng xếp hạng</h2>
            </div>
            <VoteLeaderboard eventId={event.id} />
          </div>
        )}
      </div>
    </div>
  );
}