import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import SongPicker from '@/components/gift/SongPicker';
import GiftCardPreview from '@/components/checkout/GiftCardPreview';
import { Loader2 } from 'lucide-react';

const DEFAULT_MSG = 'Cảm ơn bạn đã tin tưởng và lựa chọn Saynama! Chúc bạn thật nhiều niềm vui với những viên chocolate thơm ngon của chúng tôi. Hẹn gặp lại bạn sớm nhé 🍫';

export default function DefaultCardSettingsManager({ me }) {
  const [message, setMessage] = useState('');
  const [selectedSong, setSelectedSong] = useState(null);
  const [saving, setSaving] = useState(false);
  const [existingId, setExistingId] = useState(null);

  const { data: settings = [], refetch } = useQuery({
    queryKey: ['default-card-settings'],
    queryFn: () => base44.entities.DefaultCardSettings.filter({ singleton_key: 'main' }),
  });

  useEffect(() => {
    if (settings.length > 0) {
      const s = settings[0];
      setExistingId(s.id);
      setMessage(s.personal_message || DEFAULT_MSG);
      if (s.default_song_id) {
        setSelectedSong({
          videoId: s.default_song_id,
          title: s.default_song_title || '',
          artist: s.default_song_artist || '',
          thumbnailUrl: `https://img.youtube.com/vi/${s.default_song_id}/mqdefault.jpg`,
        });
      }
    } else {
      setMessage(DEFAULT_MSG);
    }
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    const data = {
      singleton_key: 'main',
      personal_message: message,
      default_song_id: selectedSong?.videoId || '',
      default_song_title: selectedSong?.title || '',
      default_song_artist: selectedSong?.artist || '',
      default_song_thumbnail: selectedSong?.thumbnailUrl || '',
      updated_by: me?.email || me?.id || 'admin',
    };
    if (existingId) {
      await base44.entities.DefaultCardSettings.update(existingId, data);
    } else {
      await base44.entities.DefaultCardSettings.create(data);
    }
    await refetch();
    setSaving(false);
    toast.success('Đã lưu cài đặt thiệp mặc định!');
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[#EDD9C0] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#EDD9C0]" style={{ background: 'linear-gradient(135deg,#3D1C02,#7B3F15)' }}>
          <p className="font-heading font-bold text-white">💌 Thiệp chào mừng cho khách cá nhân</p>
          <p className="text-white/60 text-xs mt-0.5">Thiệp này được kèm theo mọi đơn "Cho tôi"</p>
        </div>

        <div className="p-4 space-y-4">
          {/* Message */}
          <div>
            <label className="text-xs font-semibold text-[#3D1C02] mb-1.5 block">Lời nhắn mặc định</label>
            <Textarea
              value={message}
              onChange={e => setMessage(e.target.value.slice(0, 300))}
              className="rounded-xl h-28 resize-none text-sm"
              placeholder="Nhập lời nhắn mặc định từ Saynama..."
            />
            <p className="text-[10px] text-[#9C7A5A] mt-1 text-right">{message.length}/300</p>
          </div>

          {/* Song */}
          <div>
            <label className="text-xs font-semibold text-[#3D1C02] mb-1.5 block">Bài hát mặc định</label>
            <SongPicker selectedSong={selectedSong} onSelect={setSelectedSong} />
          </div>

          {/* Preview */}
          <div>
            <label className="text-xs font-semibold text-[#3D1C02] mb-2 block">Preview thiệp:</label>
            <GiftCardPreview
              sender="Saynama"
              recipient="[Tên khách hàng]"
              message={message}
              songTitle={selectedSong?.title}
              songVideoId={selectedSong?.videoId}
            />
          </div>

          <Button
            onClick={handleSave}
            disabled={saving}
            className="w-full rounded-xl"
            style={{ background: '#3D1C02', color: '#E8B84B' }}
          >
            {saving ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Đang lưu...</> : '💾 Lưu cài đặt'}
          </Button>
        </div>
      </div>
    </div>
  );
}