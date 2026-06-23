import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';

const GIFT_BASE = 'https://saynama-gift-message-y9cu.bolt.host';

export default function GiftCardsAdmin() {
  const { data: cards = [], isLoading, refetch } = useQuery({
    queryKey: ['admin-gift-cards'],
    queryFn: () => base44.entities.GiftCard.list('-created_date', 30),
  });

  if (isLoading) return <div className="text-center py-8 text-muted-foreground">Đang tải...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-bold text-lg">🎴 GiftCards ({cards.length})</h3>
        <button
          onClick={refetch}
          className="text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-muted transition-colors"
        >
          🔄 Refresh
        </button>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
        Kiểm tra các cột <b>song_video_id</b> và <b>voice_url</b> — nếu hiện <span className="text-red-600 font-bold">✗ NOT SAVED</span> thì dữ liệu chưa được lưu đúng.
      </div>

      {cards.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground text-sm">Chưa có gift card nào</div>
      ) : (
        <div className="space-y-3">
          {cards.map(card => (
            <div
              key={card.id}
              style={{ padding: 14, background: 'white', borderRadius: 10, border: '1px solid #E8D5C0', fontSize: 12 }}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="font-mono text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded">{card.id}</span>
                <span className="text-[10px] text-muted-foreground">
                  {card.created_date ? new Date(card.created_date).toLocaleString('vi-VN') : ''}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-1 mb-2">
                <div><b>Sender:</b> {card.sender_name || <span className="text-red-500">✗ trống</span>}</div>
                <div><b>Recipient:</b> {card.recipient_name || <span className="text-red-500">✗ trống</span>}</div>
                <div className="col-span-2"><b>Message:</b> {card.message || <span className="text-muted-foreground italic">trống</span>}</div>
              </div>

              <div className="space-y-1">
                <div>
                  <b>Song ID:</b>{' '}
                  {card.song_video_id
                    ? <span className="text-green-600">✓ {card.song_video_id}</span>
                    : <span className="text-muted-foreground">✗ không có</span>}
                </div>
                <div>
                  <b>Voice URL:</b>{' '}
                  {card.voice_url
                    ? <span className="text-green-600">✓ {card.voice_url.substring(0, 60)}...</span>
                    : <span className="text-red-600 font-bold">✗ NOT SAVED</span>}
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-[#F0E0CC] flex gap-3">
                <a
                  href={`${GIFT_BASE}/?id=${card.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#C47A2B] underline text-xs"
                >
                  🔗 Test link bolt.host
                </a>
                {card.song_video_id && (
                  <a
                    href={`https://www.youtube.com/watch?v=${card.song_video_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 underline text-xs"
                  >
                    ▶ YouTube
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}