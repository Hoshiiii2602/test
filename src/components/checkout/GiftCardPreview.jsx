import React from 'react';
import { Music } from 'lucide-react';
import { useTheme } from '@/lib/ThemeContext';

function buildGiftURL({ sender, recipient, message, songVideoId, songTitle, songArtist, voiceUrl }) {
  const base = "https://saynama-gift-message-y9cu.bolt.host";
  const params = new URLSearchParams();
  if (sender) params.set('sender', sender);
  if (recipient) params.set('recipient', recipient);
  // Truncate message in URL to keep QR scannable
  if (message) params.set('message', message.length > 80 ? message.slice(0, 80) + '…' : message);
  if (songVideoId) params.set('song', songVideoId);
  if (songTitle) params.set('songTitle', songTitle.length > 40 ? songTitle.slice(0, 40) : songTitle);
  // songArtist omitted from QR URL to reduce length
  // Read from all sources: explicit prop, global window variable, sessionStorage
  const resolvedVoice = voiceUrl || window.__GIFT_VOICE_URL__ || sessionStorage.getItem('giftVoiceUrl') || null;
  if (resolvedVoice) params.set('voice', resolvedVoice);
  return `${base}/?${params.toString()}`;
}

export default function GiftCardPreview({
  sender,
  recipient,
  message,
  songTitle,
  songVideoId,
  songArtist,
  voiceUrl,
  giftPageUrl,   // optional: pre-built short URL — used for QR if provided
  size = 'normal',
}) {
  const { theme } = useTheme();
  const giftCardBg = theme?.gift_card_bg || '';
  const displayRecipient = recipient?.trim() || 'Người nhận';
  const displaySender = sender?.trim() || 'Người gửi';
  const displayMessage = message?.trim() || 'Lời nhắn yêu thương của bạn sẽ hiện ở đây...';

  const qrSize = size === 'small' ? 56 : 64;
  const giftUrl = giftPageUrl || buildGiftURL({ sender: displaySender, recipient: displayRecipient, message: displayMessage, songVideoId, songTitle, songArtist, voiceUrl });
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=80x80&color=3D1C02&bgcolor=FFFFFF&qzone=1&data=${encodeURIComponent(giftUrl)}`;

  return (
    <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid #EDD9C0', boxShadow: '0 2px 8px rgba(61,28,2,0.08)', background: '#FDF6EC' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: giftCardBg ? `url(${giftCardBg}) center/cover no-repeat` : '#3D1C02' }}>
        <div style={{ flex: 1, minWidth: 0, marginRight: 12 }}>
          <p style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, color: '#FFFFFF', fontSize: 13, letterSpacing: '2px', margin: 0 }}>SAYNAMA</p>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 10, margin: '3px 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            Gửi đến: {displayRecipient}
          </p>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10, margin: '1px 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            Từ: {displaySender}
          </p>
        </div>
        <div style={{ background: '#FFFFFF', padding: 3, border: '2px solid #C8832A', display: 'inline-block', lineHeight: 0, flexShrink: 0 }}>
          <img key={qrUrl} src={qrUrl} alt="QR" width={qrSize} height={qrSize} style={{ width: qrSize, height: qrSize, display: 'block', borderRadius: 0 }} />
        </div>
      </div>

      <div style={{ padding: '12px 14px' }}>
        <p style={{ fontSize: 12, color: message?.trim() ? '#3D1C02' : '#9C7A5A', fontStyle: 'italic', lineHeight: 1.6, margin: 0, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          "{displayMessage}"
        </p>
        {voiceUrl && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, padding: '5px 8px', background: 'rgba(196,122,43,0.1)', borderRadius: 6, border: '1px solid rgba(196,122,43,0.25)' }}>
            <span style={{ fontSize: 11 }}>🎙️</span>
            <span style={{ fontSize: 10, color: '#C8832A', fontWeight: 600 }}>Có lời nhắn giọng nói</span>
          </div>
        )}
        {songTitle ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 6 }}>
            <Music style={{ width: 11, height: 11, color: '#C8832A', flexShrink: 0 }} />
            <span style={{ fontSize: 11, color: '#C8832A', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{songTitle}</span>
          </div>
        ) : (
          !voiceUrl && <p style={{ fontSize: 10, color: '#9C7A5A', marginTop: 8, margin: '8px 0 0' }}>💌 Quét QR để xem thiệp</p>
        )}
      </div>
    </div>
  );
}

export { buildGiftURL };