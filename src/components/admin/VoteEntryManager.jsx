import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Check, X } from 'lucide-react';
import { toast } from 'sonner';

const STATUS_LABELS = { pending: '⏳ Chờ duyệt', approved: '✅ Đã duyệt', rejected: '❌ Từ chối' };
const STATUS_COLORS = { pending: 'bg-yellow-50 text-yellow-700', approved: 'bg-green-50 text-green-700', rejected: 'bg-red-50 text-red-600' };

export default function VoteEntryManager({ eventId }) {
  const queryClient = useQueryClient();

  const { data: entries = [] } = useQuery({
    queryKey: ['vote-entries-admin', eventId],
    queryFn: () => base44.entities.VoteEntry.filter({ event_id: eventId }),
  });

  const { data: votes = [] } = useQuery({
    queryKey: ['votes-admin', eventId],
    queryFn: () => base44.entities.Vote.filter({ event_id: eventId }),
  });

  const updateStatus = async (id, status) => {
    await base44.entities.VoteEntry.update(id, { status });
    toast.success(status === 'approved' ? 'Đã duyệt bài' : 'Đã từ chối bài');
    queryClient.invalidateQueries(['vote-entries-admin', eventId]);
  };

  const approved = entries.filter(e => e.status === 'approved');
  const pending = entries.filter(e => e.status === 'pending');

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-2">
        {[
          ['Tổng bài', entries.length],
          ['Chờ duyệt', pending.length],
          ['Tổng vote', votes.length],
        ].map(([label, val]) => (
          <div key={label} className="bg-muted rounded-xl p-2.5 text-center">
            <p className="font-bold text-base text-secondary">{val}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {entries.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-6">Chưa có bài dự thi</p>
      )}

      {entries.map(entry => (
        <div key={entry.id} className="bg-card rounded-xl border border-border p-3">
          <div className="flex items-start gap-3">
            {entry.image_url ? (
              <img src={entry.image_url} alt={entry.title} className="w-14 h-14 rounded-lg object-cover shrink-0" />
            ) : (
              <div className="w-14 h-14 rounded-lg bg-muted flex items-center justify-center text-2xl shrink-0">⭐</div>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm">{entry.title}</p>
              <p className="text-xs text-muted-foreground">{entry.user_name}</p>
              {entry.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{entry.description}</p>}
              <span className={`inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[entry.status]}`}>
                {STATUS_LABELS[entry.status]}
              </span>
            </div>
          </div>
          {entry.status === 'pending' && (
            <div className="flex gap-2 mt-2">
              <Button size="sm" onClick={() => updateStatus(entry.id, 'approved')} className="flex-1 h-7 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs">
                <Check className="w-3 h-3 mr-1" /> Duyệt
              </Button>
              <Button size="sm" onClick={() => updateStatus(entry.id, 'rejected')} variant="outline" className="flex-1 h-7 rounded-lg text-red-600 border-red-200 text-xs">
                <X className="w-3 h-3 mr-1" /> Từ chối
              </Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}