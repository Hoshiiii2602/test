import React from 'react';
import GiftCardPreview from './GiftCardPreview';

export default function PersonalCardSection({ me, defaultSettings, includeCard, onToggle }) {
  const msg = defaultSettings?.personal_message || 'Cảm ơn bạn đã tin tưởng và lựa chọn Saynama! Chúc bạn thật nhiều niềm vui với những viên chocolate thơm ngon của chúng tôi. Hẹn gặp lại bạn sớm nhé 🍫';
  const songTitle = defaultSettings?.default_song_title || null;
  const songId = defaultSettings?.default_song_id || null;

  // Build minimal QR URL — only sender + recipient to keep QR scannable
  const minimalQRUrl = (() => {
    const base = 'https://saynama-gift-message-y9cu.bolt.host';
    const p = new URLSearchParams();
    p.set('sender', 'Saynama');
    if (me?.full_name) p.set('recipient', me.full_name);
    if (songId) p.set('song', songId);
    return `${base}/?${p.toString()}`;
  })();

  return (
    <div className="rounded-2xl border border-[#EDD9C0] overflow-hidden bg-white">
      <div className="px-4 py-3 flex items-center justify-between border-b border-[#EDD9C0]">
        <div className="flex items-center gap-2">
          <span className="text-base">💌</span>
          <p className="text-sm font-semibold text-[#3D1C02]">Thiệp chào mừng từ Saynama</p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          className="text-[11px] font-semibold"
          style={{ color: '#9C7A5A' }}
        >
          {includeCard ? 'Ẩn thiệp' : 'Hiện thiệp'}
        </button>
      </div>

      {includeCard && (
        <div className="p-3 space-y-2">
          <GiftCardPreview
            sender="Saynama"
            recipient={me?.full_name}
            message={msg}
            songTitle={songTitle}
            songVideoId={songId}
            giftPageUrl={minimalQRUrl}
            size="small"
          />
          <p className="text-[11px] text-[#9C7A5A] text-center">✨ Kèm theo đơn hàng của bạn</p>
        </div>
      )}
    </div>
  );
}