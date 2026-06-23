import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Trophy } from 'lucide-react';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function VoteLeaderboard({ eventId }) {
  const { data: entries = [] } = useQuery({
    queryKey: ['vote-entries', eventId],
    queryFn: () => base44.entities.VoteEntry.filter({ event_id: eventId, status: 'approved' }),
  });

  const sorted = [...entries].sort((a, b) => (b.elo || 1000) - (a.elo || 1000));

  if (sorted.length === 0) {
    return <p className="text-sm text-muted-foreground text-center py-8">Chưa có bài dự thi được duyệt</p>;
  }

  return (
    <div className="space-y-2">
      {sorted.map((entry, idx) => (
        <div key={entry.id} className={`bg-card rounded-xl border p-3 flex items-center gap-3 transition-all
          ${idx === 0 ? 'border-yellow-400 shadow-[0_0_12px_rgba(255,215,0,0.25)]' : idx === 1 ? 'border-slate-400' : idx === 2 ? 'border-orange-400' : 'border-border'}`}>
          <span className={`text-xl w-7 shrink-0 ${idx < 3 ? 'crown-animate' : ''}`}>
            {MEDALS[idx] || `#${idx + 1}`}
          </span>
          {entry.image_url ? (
            <img src={entry.image_url} alt={entry.title} className="w-10 h-10 rounded-lg object-cover shrink-0" />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0 text-lg">⭐</div>
          )}
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm truncate">{entry.title}</p>
            <p className="text-xs text-muted-foreground">{entry.user_name}</p>
          </div>
          <div className="text-right shrink-0">
            <p className="font-bold text-sm text-secondary">{entry.elo || 1000}</p>
            <p className="text-[10px] text-muted-foreground">{entry.wins || 0}W · {entry.losses || 0}L</p>
          </div>
        </div>
      ))}
    </div>
  );
}