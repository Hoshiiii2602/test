import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Music, Copy, Share2, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/lib/ThemeContext';

// ── Confetti ───────────────────────────────────────────────────
function Confetti({ active }) {
  const colors = ['#E8B84B', '#3D1C02', '#CD7F32', '#FDF6EC', '#8B4513'];
  const particles = useRef(
    Array.from({ length: 45 }, (_, i) => ({
      id: i,
      color: colors[i % colors.length],
      x: 10 + Math.random() * 80,
      delay: Math.random() * 0.9,
      duration: 1.2 + Math.random() * 0.8,
      size: 6 + Math.random() * 8,
      rotate: Math.random() * 360,
      shape: Math.random() > 0.5 ? '50%' : '2px',
    }))
  ).current;

  if (!active) return null;
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      <style>{`
        @keyframes confettiFall {
          0%   { opacity: 1; transform: translateY(-10px) rotate(0deg); }
          100% { opacity: 0; transform: translateY(100vh) rotate(900deg); }
        }
      `}</style>
      {particles.map(p => (
        <div key={p.id} style={{
          position: 'absolute', top: 0, left: `${p.x}%`,
          width: p.size, height: p.size,
          background: p.color, borderRadius: p.shape,
          animation: `confettiFall ${p.duration}s ease-in ${p.delay}s forwards`,
          opacity: 0,
        }} />
      ))}
    </div>
  );
}

// ── Animated gold checkmark ────────────────────────────────────
function AnimatedCheck() {
  return (
    <svg width="80" height="80" viewBox="0 0 80 80">
      <style>{`
        @keyframes drawCircle { to { stroke-dashoffset: 0; } }
        @keyframes drawCheck  { to { stroke-dashoffset: 0; } }
      `}</style>
      <circle cx="40" cy="40" r="36" fill="rgba(232,184,75,0.12)" stroke="#E8B84B" strokeWidth="2.5"
        strokeDasharray="226" strokeDashoffset="226"
        style={{ animation: 'drawCircle 0.65s ease forwards' }} />
      <polyline points="24,42 36,54 58,28" fill="none"
        stroke="#E8B84B" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray="60" strokeDashoffset="60"
        style={{ animation: 'drawCheck 0.5s ease 0.55s forwards' }} />
    </svg>
  );
}

// ── QR code via public API ─────────────────────────────────────
function QRCode({ url, size = 80 }) {
  if (!url) return null;
  const src = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(url)}&bgcolor=FFFFFF&color=3D1C02&margin=4`;
  return <img src={src} alt="QR" width={size} height={size} className="rounded-lg" style={{ imageRendering: 'pixelated' }} />;
}

// ── Main component ─────────────────────────────────────────────
export default function GiftConfirmation({ order, recipient, selectedSong, senderName }) {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const giftCardBg = theme?.gift_card_bg || '';
  const [confetti, setConfetti] = useState(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 80);
    setTimeout(() => setConfetti(false), 2600);
  }, []);

  const giftUrl = order.giftPageUrl || '';
  const hasSong = !!selectedSong?.videoId;
  const paymentLabel = order.payment_method === 'cod' ? 'COD (thanh toán khi nhận)' : 'Chuyển khoản ngân hàng';

  const handleCopy = () => {
    if (giftUrl) navigator.clipboard.writeText(giftUrl).then(() => toast.success('Đã copy! ✓'));
  };

  const handleShare = async () => {
    if (navigator.share && giftUrl) {
      try { await navigator.share({ title: 'Món quà từ Saynama 🍫', text: `${senderName} gửi tặng bạn chocolate Saynama 🍫`, url: giftUrl }); }
      catch {}
    } else handleCopy();
  };

  return (
    <div style={{ opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(18px)', transition: 'opacity 0.5s ease, transform 0.5s ease' }}>
      <Confetti active={confetti} />

      {/* ── Success header ── */}
      <div className="text-center mb-5">
        <div className="flex justify-center mb-2"><AnimatedCheck /></div>
        <h2 className="font-heading text-2xl font-bold mb-1" style={{ color: '#3D1C02' }}>Đặt hàng thành công! 🎉</h2>
        <p className="text-sm text-muted-foreground">Món quà đang được chuẩn bị 🍫</p>
      </div>

      {/* ── Gift Card ── */}
      <div className="relative rounded-[20px] overflow-hidden mb-4 shadow-2xl"
        style={{
          background: giftCardBg ? `url(${giftCardBg}) center/cover no-repeat` : 'linear-gradient(155deg, #3D1C02 0%, #5C2A0E 50%, #6B3A1F 100%)',
          border: '2px solid #E8B84B',
          boxShadow: '0 0 24px rgba(232,184,75,0.22)'
        }}>

        {/* Top row */}
        <div className="flex items-start justify-between px-5 pt-5 pb-2">
          <div>
            <p className="font-heading font-bold text-xl" style={{ color: '#E8B84B', letterSpacing: '0.04em' }}>SAYNAMA</p>
            <p className="text-[9px] tracking-widest mt-0.5" style={{ color: 'rgba(232,184,75,0.45)' }}>CHOCOLATE GIFT CARD</p>
          </div>
          {giftUrl && (
            <div className="flex flex-col items-center gap-1">
              <div className="rounded-xl p-1.5" style={{ background: 'white', border: '2px solid #E8B84B' }}>
                <QRCode url={giftUrl} size={80} />
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="mx-5 h-px mb-4" style={{ background: 'rgba(232,184,75,0.18)' }} />

        {/* Gift intro */}
        <div className="text-center mb-3">
          <span className="text-2xl">💌</span>
          <p className="text-xs tracking-wide mt-1" style={{ color: 'rgba(253,246,236,0.55)' }}>Một món quà đặc biệt</p>
        </div>

        {/* Sender / recipient */}
        <div className="px-5 text-center mb-3 space-y-1">
          <p className="text-sm" style={{ color: '#FDF6EC' }}>
            Gửi đến <span className="font-semibold">{recipient.name || '—'}</span>
          </p>
          <p className="text-xs" style={{ color: 'rgba(253,246,236,0.55)' }}>
            từ <span style={{ color: 'rgba(253,246,236,0.8)' }}>{senderName || 'Người gửi'}</span>
          </p>
        </div>

        {/* Message */}
        {recipient.message && (
          <>
            <div className="flex items-center gap-3 mx-5 mb-3">
              <div className="flex-1 h-px" style={{ background: 'rgba(232,184,75,0.25)' }} />
            </div>
            <p className="px-6 pb-3 text-base text-center leading-relaxed italic"
              style={{ color: '#FDF6EC', fontFamily: "'Playfair Display', serif" }}>
              "{recipient.message}"
            </p>
          </>
        )}

        {/* Song row */}
        {hasSong && (
          <div className="mx-5 mb-2 flex items-center gap-2 rounded-xl px-3 py-2"
            style={{ background: 'rgba(232,184,75,0.1)', border: '1px solid rgba(232,184,75,0.2)' }}>
            <Music className="w-3.5 h-3.5 shrink-0" style={{ color: '#E8B84B' }} />
            <p className="text-xs truncate" style={{ color: 'rgba(253,246,236,0.8)' }}>
              {selectedSong.title}{selectedSong.artist ? ` · ${selectedSong.artist}` : ''}
            </p>
          </div>
        )}

        {/* QR label */}
        <p className="text-center text-[9px] pb-4 px-5" style={{ color: 'rgba(232,184,75,0.4)' }}>
          {hasSong ? '🎵 Quét QR để nghe nhạc' : '💌 Quét QR để xem thiệp'}
        </p>
      </div>

      {/* ── Order info ── */}
      <div className="bg-card rounded-2xl border border-border p-4 mb-4 space-y-2.5 text-sm">
        <Row e="📦" l="Mã đơn" v={<span className="font-bold text-secondary">{order.order_code}</span>} />
        <Row e="👤" l="Người nhận" v={`${recipient.name} · ${recipient.phone}`} />
        <Row e="📍" l="Giao đến" v={recipient.address} truncate />
        <Row e="💳" l="Thanh toán" v={paymentLabel} />
        <div className="pt-2 border-t border-border">
          <Row e="⏱️" l="Dự kiến" v="2–3 ngày làm việc" />
        </div>
      </div>

      {/* ── Action buttons ── */}
      <div className="space-y-2.5 mb-4">
        {giftUrl && (
          <a href={giftUrl} target="_blank" rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full h-11 rounded-xl font-semibold text-sm"
            style={{ background: '#3D1C02', color: '#E8B84B' }}>
            <ExternalLink className="w-4 h-4" />
            {hasSong ? '👁️ Xem thiệp & nghe nhạc' : '👁️ Xem thiệp online'}
          </a>
        )}
        {giftUrl && (
          <button onClick={handleCopy}
            className="flex items-center justify-center gap-2 w-full h-11 rounded-xl font-semibold text-sm border border-border hover:bg-muted transition-colors">
            <Copy className="w-4 h-4" /> 📋 Copy link thiệp
          </button>
        )}
        {giftUrl && (
          <button onClick={handleShare}
            className="flex items-center justify-center gap-2 w-full h-11 rounded-xl font-semibold text-sm border border-border hover:bg-muted transition-colors">
            <Share2 className="w-4 h-4" /> 📤 Chia sẻ thiệp
          </button>
        )}
      </div>

      {/* Bottom note */}
      <p className="text-xs text-muted-foreground italic text-center mb-2">
        💡 QR này sẽ được in trên thiệp gửi kèm hộp quà
      </p>

      {/* Home */}
      <div className="text-center mb-6">
        <button onClick={() => navigate('/')} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
          🏠 Về trang chủ
        </button>
      </div>
    </div>
  );
}

function Row({ e, l, v, truncate }) {
  return (
    <div className="flex items-start gap-2">
      <span className="shrink-0">{e}</span>
      <span className="text-muted-foreground shrink-0 text-xs mt-0.5">{l}:</span>
      <span className={`text-xs font-medium flex-1 text-right ${truncate ? 'truncate' : ''}`}>{v}</span>
    </div>
  );
}