import React, { useRef } from 'react';
import html2canvas from 'html2canvas';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { useTheme } from '@/lib/ThemeContext';

export default function GiftCardPrint({ order, onClose }) {
  const cardRef = useRef(null);
  const { theme } = useTheme();
  const giftCardBg = theme?.gift_card_bg || '';

  // Normalize fields — Order uses gift_message, GiftOrder uses message
  const message = order.gift_message || order.message || '';
  const senderName = order.sender_name || order.customer_name || '';
  const songVideoId = order.song_video_id || '';
  const songTitle = order.song_title || '';
  const songArtist = order.song_artist || '';
  const voiceUrl = order.voice_message_url || '';

  // Use stored gift_page_url (built at checkout with ALL params: voice, song, message)
  // Fall back to building one if not stored
  const giftPageURL = order.gift_page_url || (() => {
    const base = 'https://saynama-gift-message-y9cu.bolt.host';
    const p = new URLSearchParams();
    if (senderName) p.set('sender', senderName);
    if (order.recipient_name) p.set('recipient', order.recipient_name);
    if (message) p.set('message', message.length > 80 ? message.slice(0, 80) + '...' : message);
    if (songVideoId) p.set('song', songVideoId);
    if (songTitle) p.set('songTitle', songTitle.slice(0, 40));
    if (voiceUrl) p.set('voice', voiceUrl);
    return `${base}/?${p.toString()}`;
  })();
  const qrURL = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&color=3D1C02&bgcolor=FFFFFF&qzone=2&data=${encodeURIComponent(giftPageURL)}`;

  const handleDownload = async () => {
    const element = cardRef.current;
    const canvas = await html2canvas(element, {
      scale: 2,
      backgroundColor: '#3D1C02',
      useCORS: true,
    });
    const link = document.createElement('a');
    link.download = `Thiep-Saynama-${order.order_code}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      {/* Print styles injected */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #gift-card-print, #gift-card-print * { visibility: visible; }
          #gift-card-print {
            position: fixed !important;
            top: 0; left: 0;
            width: 10cm; height: 15cm;
            margin: 0; padding: 1cm;
          }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="bg-white rounded-2xl overflow-hidden shadow-2xl max-w-sm w-full">
        {/* Card preview */}
        <div
          id="gift-card-print"
          ref={cardRef}
          style={{
            width: '100%',
            background: giftCardBg
              ? `url(${giftCardBg}) center/cover no-repeat`
              : 'linear-gradient(160deg, #3D1C02 0%, #6B3A1F 60%, #3D1C02 100%)',
            padding: '28px 24px',
            color: '#FDF6EC',
            fontFamily: "'Playfair Display', serif",
            position: 'relative',
            minHeight: 320,
          }}
        >
          {/* Header row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
            <div>
              <p style={{ letterSpacing: '3px', fontWeight: 700, color: '#E8B84B', fontSize: 18, margin: 0 }}>SAYNAMA</p>
              <p style={{ fontSize: 10, color: '#FDF6EC99', margin: 0, marginTop: 2 }}>Mỗi miếng chocolate, một điểm yêu thương</p>
            </div>
            <div style={{ background: '#FFFFFF', padding: 3, border: '2px solid #E8B84B', display: 'inline-block', lineHeight: 0 }}>
              <img src={qrURL} alt="QR" style={{ width: 70, height: 70, display: 'block', borderRadius: 0 }} crossOrigin="anonymous" />
            </div>
          </div>

          {/* Gold divider */}
          <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, #E8B84B, transparent)', marginBottom: 16 }} />

          {/* Chocolate emoji */}
          <p style={{ textAlign: 'center', fontSize: 28, margin: '8px 0' }}>🍫</p>

          {/* Heading */}
          <p style={{ textAlign: 'center', fontSize: 12, color: '#E8B84B', letterSpacing: 2, margin: '0 0 12px', fontFamily: 'Inter, sans-serif', fontWeight: 600 }}>
            💌 MỘT MÓN QUÀ ĐẶC BIỆT
          </p>

          {/* To/From */}
          <div style={{ fontSize: 12, color: '#FDF6ECcc', marginBottom: 12, fontFamily: 'Inter, sans-serif' }}>
            <p style={{ margin: '2px 0' }}>Gửi đến: <strong style={{ color: '#FDF6EC' }}>{order.recipient_name}</strong></p>
            <p style={{ margin: '2px 0' }}>Từ: <strong style={{ color: '#FDF6EC' }}>{senderName}</strong></p>
          </div>

          {/* Gold divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <div style={{ flex: 1, height: 1, background: '#E8B84B66' }} />
            <span style={{ color: '#E8B84B', fontSize: 14 }}>💌</span>
            <div style={{ flex: 1, height: 1, background: '#E8B84B66' }} />
          </div>

          {/* Message */}
          {message && (
            <p style={{
              textAlign: 'center',
              fontStyle: 'italic',
              fontSize: 14,
              lineHeight: 1.8,
              color: '#FDF6EC',
              margin: '0 0 14px',
              fontFamily: "'Playfair Display', serif",
            }}>
              "{message}"
            </p>
          )}

          {/* Divider */}
          <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, #E8B84B66, transparent)', marginBottom: 12 }} />

          {/* Footer */}
          <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 10, color: '#FDF6EC88' }}>
            <p style={{ margin: '2px 0' }}>Mã đơn: {order.order_code}</p>
            <p style={{ margin: '2px 0' }}>Ngày: {order.created_date ? format(new Date(order.created_date), 'dd/MM/yyyy') : ''}</p>
            {songTitle && (
              <p style={{ margin: '6px 0 0', color: '#E8B84B99' }}>Nhac: {songTitle}{songArtist ? ' - ' + songArtist : ''}</p>
            )}
            {voiceUrl && (
              <p style={{ margin: '4px 0 0', color: '#E8B84B99' }}>Co loi nhan giong noi</p>
            )}
            <p style={{ margin: '4px 0 0', color: '#E8B84B66', fontSize: 9 }}>Quet QR de xem day du thiep</p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="no-print p-4 flex gap-2 bg-gray-50">
          <Button variant="outline" className="flex-1 text-xs rounded-xl" onClick={handleDownload}>⬇️ Tải về PNG</Button>
          <Button className="flex-1 text-xs rounded-xl" style={{ background: '#3D1C02', color: '#E8B84B' }} onClick={handlePrint}>🖨️ In ngay</Button>
          <Button variant="ghost" className="text-xs rounded-xl px-3" onClick={onClose}>Đóng</Button>
        </div>
      </div>
    </div>
  );
}