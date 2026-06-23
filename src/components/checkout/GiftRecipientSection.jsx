import React, { useState, useCallback, useEffect, useRef } from 'react';
import { createGiftCardRecord } from '@/lib/giftCard';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import SongPicker from '@/components/gift/SongPicker';
import GiftCardPreview from './GiftCardPreview';
import VoiceRecorder from '@/components/gift/VoiceRecorder';

export default function GiftRecipientSection({ userId, recipient, onRecipientChange, giftMessage, onMessageChange, selectedSong, onSongSelect, senderName, voiceMessageUrl, onVoiceUpload }) {
  const [useNewAddress, setUseNewAddress] = useState(false);
  const [liveGiftUrl, setLiveGiftUrl] = useState('');
  const debounceRef = useRef(null);

  const rebuildUrl = useCallback(async () => {
    try {
      const url = await createGiftCardRecord({
        senderName,
        recipientName: recipient.name,
        message: giftMessage,
        selectedSong,
        voiceUrl: voiceMessageUrl,
      });
      setLiveGiftUrl(url);
    } catch {}
  }, [senderName, recipient.name, giftMessage, selectedSong, voiceMessageUrl]);

  useEffect(() => {
    if (!recipient.name && !giftMessage) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(rebuildUrl, 1000);
    return () => clearTimeout(debounceRef.current);
  }, [rebuildUrl, recipient.name, giftMessage]);

  useEffect(() => {
    const handler = () => rebuildUrl();
    window.addEventListener('giftVoiceUpdated', handler);
    return () => window.removeEventListener('giftVoiceUpdated', handler);
  }, [rebuildUrl]);

  const { data: savedAddresses = [] } = useQuery({
    queryKey: ['saved-addresses', userId],
    queryFn: () => base44.entities.SavedAddress.filter({ user_id: userId }),
    enabled: !!userId,
  });

  const handleSelectSaved = (addr) => {
    onRecipientChange({
      name: addr.name,
      phone: addr.phone,
      address: addr.address,
    });
    setUseNewAddress(false);
  };

  return (
    <div className="space-y-4">
      {/* Recipient address */}
      <div className="rounded-2xl border border-[#EDD9C0] bg-white overflow-hidden">
        <div className="px-4 py-3 border-b border-[#EDD9C0]">
          <p className="text-sm font-semibold text-[#3D1C02]">📍 Địa chỉ người nhận</p>
        </div>
        <div className="p-4 space-y-3">
          {/* Saved addresses */}
          {savedAddresses.length > 0 && !useNewAddress && (
            <div className="space-y-2">
              {savedAddresses.map(addr => (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => handleSelectSaved(addr)}
                  className="w-full text-left p-3 rounded-xl border-2 transition-all"
                  style={{
                    borderColor: recipient.name === addr.name && recipient.phone === addr.phone ? '#3D1C02' : '#EDD9C0',
                    background: recipient.name === addr.name && recipient.phone === addr.phone ? '#FDF6EC' : '#fff',
                  }}
                >
                  <p className="text-xs font-bold text-[#3D1C02]">{addr.name} · {addr.phone}</p>
                  <p className="text-[11px] text-[#9C7A5A] mt-0.5">{addr.address}</p>
                </button>
              ))}
              <button
                type="button"
                onClick={() => { setUseNewAddress(true); onRecipientChange({ name: '', phone: '', address: '' }); }}
                className="text-xs font-semibold text-[#C47A2B] underline"
              >
                + Nhập địa chỉ mới
              </button>
            </div>
          )}

          {/* Manual input */}
          {(savedAddresses.length === 0 || useNewAddress) && (
            <div className="space-y-2">
              {useNewAddress && (
                <button type="button" onClick={() => setUseNewAddress(false)} className="text-xs text-[#9C7A5A] underline mb-1">
                  ← Chọn địa chỉ đã lưu
                </button>
              )}
              <Input
                placeholder="Tên người nhận *"
                value={recipient.name}
                onChange={e => onRecipientChange({ ...recipient, name: e.target.value })}
                className="rounded-xl text-sm"
              />
              <Input
                placeholder="Số điện thoại *"
                value={recipient.phone}
                onChange={e => onRecipientChange({ ...recipient, phone: e.target.value })}
                className="rounded-xl text-sm"
              />
              <Input
                placeholder="Địa chỉ giao hàng *"
                value={recipient.address}
                onChange={e => onRecipientChange({ ...recipient, address: e.target.value })}
                className="rounded-xl text-sm"
              />
            </div>
          )}
        </div>
      </div>

      {/* Gift card & song */}
      <div className="rounded-2xl border border-[#EDD9C0] bg-white overflow-hidden">
        <div className="px-4 py-3 border-b border-[#EDD9C0]">
          <p className="text-sm font-semibold text-[#3D1C02]">💌 Thiệp tặng kèm</p>
        </div>
        <div className="p-4 space-y-3">
          <div>
            <label className="text-xs font-semibold text-[#3D1C02] mb-1 block">Lời nhắn yêu thương</label>
            <Textarea
              placeholder="Nhập lời nhắn của bạn..."
              value={giftMessage}
              onChange={e => onMessageChange(e.target.value.slice(0, 200))}
              className="rounded-xl h-20 resize-none text-sm"
            />
            <p className="text-[10px] text-[#9C7A5A] mt-1 text-right">{giftMessage.length}/200</p>
          </div>

          <VoiceRecorder voiceUrl={voiceMessageUrl} onUpload={onVoiceUpload || (() => {})} />

          <SongPicker selectedSong={selectedSong} onSelect={onSongSelect} />

          {/* Card preview */}
          {(recipient.name || giftMessage) && (
            <div>
              <p className="text-xs font-semibold text-[#3D1C02] mb-2">Preview thiệp:</p>
              <GiftCardPreview
                sender={senderName}
                recipient={recipient.name}
                message={giftMessage}
                songTitle={selectedSong?.title}
                songVideoId={selectedSong?.videoId}
                songArtist={selectedSong?.artist}
                voiceUrl={voiceMessageUrl}
                giftPageUrl={liveGiftUrl || undefined}
                size="small"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}