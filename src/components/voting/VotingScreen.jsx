import React, { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { CheckCircle2, Trophy } from 'lucide-react';

function eloUpdate(winnerScore, loserScore, K = 32) {
  const expectedWinner = 1 / (1 + Math.pow(10, (loserScore - winnerScore) / 400));
  const expectedLoser = 1 - expectedWinner;
  return {
    newWinner: Math.round(winnerScore + K * (1 - expectedWinner)),
    newLoser: Math.round(loserScore + K * (0 - expectedLoser)),
  };
}

export default function VotingScreen({ event, me, onClose }) {
  const queryClient = useQueryClient();
  const [pair, setPair] = useState(null);
  const [votedPairs, setVotedPairs] = useState(new Set());
  const [roundsVoted, setRoundsVoted] = useState(0);
  const [voting, setVoting] = useState(false);
  const [done, setDone] = useState(false);
  const [voteResult, setVoteResult] = useState(null); // { winnerId, loserId }
  const [animKey, setAnimKey] = useState(0);

  const { data: entries = [] } = useQuery({
    queryKey: ['vote-entries', event.id],
    queryFn: () => base44.entities.VoteEntry.filter({ event_id: event.id, status: 'approved' }),
  });

  const { data: myVotes = [] } = useQuery({
    queryKey: ['my-votes', event.id, me.id],
    queryFn: () => base44.entities.Vote.filter({ event_id: event.id, voter_id: me.id }),
  });

  const pickPair = useCallback(() => {
    // entries I didn't submit
    const eligible = entries.filter(e => e.user_id !== me.id);
    if (eligible.length < 2) { setDone(true); return; }

    // build all possible pairs
    const pairs = [];
    for (let i = 0; i < eligible.length; i++) {
      for (let j = i + 1; j < eligible.length; j++) {
        const key = [eligible[i].id, eligible[j].id].sort().join('_');
        if (!votedPairs.has(key)) pairs.push([eligible[i], eligible[j], key]);
      }
    }
    if (pairs.length === 0) { setDone(true); return; }
    const chosen = pairs[Math.floor(Math.random() * pairs.length)];
    setPair(chosen);
  }, [entries, me.id, votedPairs]);

  useEffect(() => {
    if (entries.length >= 2) {
      const alreadyVotedKeys = new Set(myVotes.map(v => v.pair_key));
      setVotedPairs(alreadyVotedKeys);
    }
  }, [entries, myVotes]);

  useEffect(() => {
    if (entries.length >= 2 && pair === null && !done) {
      pickPair();
    }
  }, [entries, pair, done, pickPair]);

  const handleVote = async (winner, loser) => {
    if (voting || !pair) return;
    setVoting(true);
    const pairKey = pair[2];

    // Record vote
    await base44.entities.Vote.create({
      event_id: event.id,
      voter_id: me.id,
      winner_entry_id: winner.id,
      loser_entry_id: loser.id,
      pair_key: pairKey,
    });

    // Update Elo
    const { newWinner, newLoser } = eloUpdate(winner.elo || 1000, loser.elo || 1000);
    await Promise.all([
      base44.entities.VoteEntry.update(winner.id, { elo: newWinner, wins: (winner.wins || 0) + 1 }),
      base44.entities.VoteEntry.update(loser.id, { elo: newLoser, losses: (loser.losses || 0) + 1 }),
    ]);

    // Award points to voter
    if (event.vote_reward_points > 0) {
      const newPoints = (me.points || 0) + event.vote_reward_points;
      const newTotalEarned = (me.total_points_earned || 0) + event.vote_reward_points;
      await base44.entities.Transaction.create({
        user_id: me.id,
        type: 'earn',
        points: event.vote_reward_points,
        description: `Bình chọn sự kiện ${event.name}`,
        balance_after: newPoints,
      });
      await base44.auth.updateMe({ points: newPoints, total_points_earned: newTotalEarned });
    }

    const newVotedPairs = new Set(votedPairs).add(pairKey);
    setVotedPairs(newVotedPairs);
    setRoundsVoted(r => r + 1);
    toast.success(`+${event.vote_reward_points} điểm! Tiếp tục bình chọn 🎉`);

    // Show win/lose animation, then load next pair
    setVoteResult({ winnerId: winner.id, loserId: loser.id });
    setTimeout(() => {
      queryClient.invalidateQueries(['vote-entries', event.id]);
      setVoteResult(null);
      setPair(null);
      setAnimKey(k => k + 1);
      setVoting(false);
    }, 600);
  };

  if (done || entries.filter(e => e.user_id !== me.id).length < 2) {
    return (
      <div className="text-center py-12 px-4">
        <Trophy className="w-12 h-12 text-accent mx-auto mb-4" />
        <h3 className="font-heading text-xl font-bold mb-2">Bạn đã bình chọn hết!</h3>
        <p className="text-sm text-muted-foreground mb-2">Đã bình chọn: {roundsVoted} lần</p>
        <p className="text-xs text-muted-foreground mb-6">Cảm ơn bạn đã tham gia bình chọn sự kiện này</p>
        <Button onClick={onClose} className="rounded-xl w-full" style={{ background: '#3D1C02' }}>Đóng</Button>
      </div>
    );
  }

  if (!pair) {
    return (
      <div className="text-center py-12">
        <div className="w-8 h-8 border-4 border-secondary/30 border-t-secondary rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-muted-foreground">Đang tải...</p>
      </div>
    );
  }

  const [entryA, entryB] = pair;

  return (
    <div className="px-4 py-4">
      <div className="text-center mb-4">
        <p className="text-sm font-semibold">Chọn bài dự thi bạn thích hơn</p>
        <p className="text-xs text-muted-foreground">+{event.vote_reward_points} điểm mỗi lần bình chọn · Đã bình chọn: {roundsVoted}</p>
      </div>

      <div className="grid grid-cols-2 gap-3" key={animKey}>
        {[entryA, entryB].map((entry, idx) => {
          const isWinner = voteResult?.winnerId === entry.id;
          const isLoser  = voteResult?.loserId  === entry.id;
          return (
            <button
              key={entry.id}
              onClick={() => handleVote(entry, idx === 0 ? entryB : entryA)}
              disabled={voting}
              className={`bg-card border-2 rounded-2xl overflow-hidden text-left transition-all disabled:cursor-default
                ${idx === 0 ? 'vote-card-left' : 'vote-card-right'}
                ${isWinner ? 'vote-win border-yellow-400' : isLoser ? 'vote-lose border-border' : 'border-border active:scale-95'}
              `}
            >
              {entry.image_url ? (
                <img src={entry.image_url} alt={entry.title} className="w-full h-36 object-cover" />
              ) : (
                <div className="w-full h-36 bg-gradient-to-br from-secondary/10 to-accent/10 flex items-center justify-center text-4xl">⭐</div>
              )}
              <div className="p-3">
                <p className="font-semibold text-sm line-clamp-2 leading-tight">{entry.title}</p>
                {entry.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{entry.description}</p>}
                <p className="text-xs text-[#C47A2B] mt-1">{entry.user_name}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="text-center mt-4">
        <span className="text-2xl font-bold text-muted-foreground/30">VS</span>
      </div>

      <Button variant="outline" onClick={onClose} className="w-full rounded-xl mt-4">
        Dừng bình chọn
      </Button>
    </div>
  );
}