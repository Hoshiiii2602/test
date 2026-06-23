import React, { useState, useCallback, useEffect, useRef } from 'react';
import { createGiftCardRecord } from '@/lib/giftCard';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Heart, Music } from 'lucide-react';
import AddressPicker from '@/components/shared/AddressPicker';
import SongPicker from '@/components/gift/SongPicker';
import QRCodeDisplay from '@/components/gift/QRCodeDisplay';
import VoiceRecorder from '@/components/gift/VoiceRecorder';
import { useTheme } from '@/lib/ThemeContext';

export default function GiftRecipientForm({ recipient, setRecipient, selectedSong, setSelectedSong, voiceMessageUrl, setVoiceMessageUrl, onNext }) {
  const set = (key, val) => setRecipient(prev => ({ ...prev, [key]: val }));
  const { theme } = useTheme();
  const giftCardBg = theme?.gift_card_bg || '';

  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: () => base44.auth.me(),
  });

  const showCard = !!(recipient.message || selectedSong);

  const [liveGiftUrl, setLiveGiftUrl] = useState('');
  const [isGeneratingUrl, setIsGeneratingUrl] = useState(false);
  const debounceRef = useRef(null);

  const rebuildUrl = useCallback(async () => {
    if (!me) return;
    setIsGeneratingUrl(true);
    try {
      const url = await createGiftCardRecord({
        senderName: me.full_name,
        recipientName: recipient.name,
        message: recipient.message,
        selectedSong,
        voiceUrl: voiceMessageUrl,
      });
      setLiveGiftUrl(url);
    } finally {
      setIsGeneratingUrl(false);
    }
  }, [me, recipient.name, recipient.message, selectedSong, voiceMessageUrl]);

  useEffect(() => {
    if (!showCard) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(rebuildUrl, 1000);
    return () => clearTimeout(debounceRef.current);
  }, [rebuildUrl, showCard]);

  useEffect(() => {
    const handler = () => rebuildUrl();
    window.addEventListener('giftVoiceUpdated', handler);
    return () => window.removeEventListener('giftVoiceUpdated', handler);
  }, [rebuildUrl]);

  return (
    <div className="space-y-4">
      <h2 className="font-heading font-semibold mb-1">Thông tin người nhận</h2>

      <AddressPicker
        userId={me?.id}
        value={{ name: recipient.name, phone: recipient.phone, address: recipient.address }}
        onChange={(addr) => setRecipient(prev => ({ ...prev, name: addr.name, phone: addr.phone, address: addr.address }))}
        labelPrefix="Địa chỉ người nhận đã dùng trước đây"
      />

      <div>
        <label className="text-sm font-medium mb-1.5 block">
          Lời nhắn yêu thương <span className="text-muted-foreground font-normal">(tùy chọn)</span>
        </label>
        <Textarea
          value={recipient.message}
          onChange={e => set('message', e.target.value.slice(0, 100))}
          placeholder="Gửi đến bạn những viên chocolate ngọt ngào nhất... 🍫"
          className="rounded-xl h-20 resize-none"
          maxLength={100}
        />
        <p className="text-xs text-muted-foreground mt-1 text-right">{(recipient.message || '').length}/100</p>
      </div>

      <VoiceRecorder voiceUrl={voiceMessageUrl} onUpload={setVoiceMessageUrl || (() => {})} />

      <SongPicker selectedSong={selectedSong} onSelect={setSelectedSong} />

      {showCard && (
        <div
          className="relative overflow-hidden rounded-2xl p-5 text-white shadow-lg"
          style={{
            background: giftCardBg
              ? `url(${giftCardBg}) center/cover no-repeat`
              : 'linear-gradient(to bottom right, #3D1C02, #5C2E0A, #CD7F32)',
          }}
        >
          <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full bg-white/5" />
          <div className="absolute -bottom-4 -left-4 w-16 h-16 rounded-full bg-white/5" />

          <div className="absolute top-4 right-4 z-20">
            {isGeneratingUrl ? (
              <div style={{ width: 64, height: 64, background: 'rgba(255,255,255,0.15)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>⏳</div>
            ) : liveGiftUrl ? (
              <QRCodeDisplay value={liveGiftUrl} size={64} />
            ) : null}
          </div>

          <div className="relative z-10 pr-20">
            <div className="flex items-center gap-2 mb-3">
              <Heart className="w-4 h-4 text-[#CD7F32]" fill="#CD7F32" />
              <span className="text-xs font-semibold text-[#CD7F32] tracking-widest">SAYNAMA GIFT</span>
            </div>
            {recipient.message && (
              <p className="text-sm leading-relaxed font-light italic opacity-90">"{recipient.message}"</p>
            )}
            {selectedSong && (
              <div className="flex items-center gap-2 mt-3 bg-white/10 rounded-lg px-3 py-2">
                <Music className="w-3.5 h-3.5 opacity-70 shrink-0" />
                <p className="text-xs opacity-80 truncate">{selectedSong.title}{selectedSong.artist ? ` · ${selectedSong.artist}` : ''}</p>
              </div>
            )}
            {recipient.name && (
              <p className="text-xs text-right mt-3 opacity-60">— Gửi đến {recipient.name}</p>
            )}
            {voiceMessageUrl && (
              <p className="text-[9px] opacity-50 mt-2">🎙️ Có kèm lời nhắn giọng nói</p>
            )}
          </div>
        </div>
      )}

      <Button onClick={onNext} className="w-full h-11 rounded-xl font-semibold mt-2" style={{ background: '#2E9E9A', color: '#ffffff' }}>
        Tiếp theo →
      </Button>
    </div>
  );
}