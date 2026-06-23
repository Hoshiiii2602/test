import React, { useEffect, useState } from 'react';

// Public page — no login needed
// URL: /gift/:orderId
// Order data passed via URL params (base64 encoded)

export default function GiftMusic() {
  const params = new URLSearchParams(window.location.search);
  const dataRaw = params.get('d');

  let data = null;
  try {
    data = JSON.parse(atob(dataRaw || ''));
  } catch {
    data = null;
  }

  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    document.title = data?.senderName ? `Quà từ ${data.senderName} 💌` : 'Saynama Gift 💌';
  }, [data?.senderName]);

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#1a0800' }}>
        <div className="text-center text-white/60">
          <p className="text-4xl mb-3">🍫</p>
          <p>Không tìm thấy thông tin quà tặng</p>
        </div>
      </div>
    );
  }

  const { senderName, recipientName, message, song } = data;

  return (
    <div
      className="min-h-screen flex flex-col items-center relative overflow-hidden"
      style={{ background: 'linear-gradient(160deg,#1a0800 0%,#3D1C02 40%,#7B3F10 100%)' }}
    >
      {/* Chocolate particle background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <span
            key={i}
            className="absolute text-xl select-none"
            style={{
              left: `${8 + i * 8}%`,
              bottom: '-5%',
              opacity: 0.08 + (i % 3) * 0.04,
              animation: `floatUp ${4 + i * 0.6}s ease-in-out ${i * 0.5}s infinite`,
            }}
          >
            🍫
          </span>
        ))}
      </div>

      {/* Saynama logo */}
      <div className="relative z-10 pt-8 pb-2 text-center">
        <p className="font-heading text-white text-sm font-bold tracking-[0.25em] opacity-70">SAYNAMA</p>
        <p className="text-[10px] text-white/40">Mỗi miếng chocolate, một điểm yêu thương</p>
      </div>

      {/* Main gift card */}
      <div className="relative z-10 mx-4 mt-4 mb-6 w-full max-w-sm">
        <div
          className="rounded-3xl overflow-hidden shadow-2xl"
          style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.12)' }}
        >
          {/* Header */}
          <div className="px-6 pt-6 pb-4 border-b border-white/10 text-center">
            <p className="text-2xl mb-2">💌</p>
            <p className="text-white font-heading font-bold text-base leading-snug">
              Một món quà đặc biệt
            </p>
            <p className="text-white/60 text-xs mt-1">từ <span className="text-[#E8B84B] font-semibold">{senderName}</span></p>
          </div>

          {/* Message */}
          {message && (
            <div className="px-6 py-5">
              <p
                className="text-white text-sm leading-relaxed italic text-center"
                style={{ fontFamily: "'Playfair Display', serif", opacity: 0.9, lineHeight: '1.75' }}
              >
                "{message}"
              </p>
              {recipientName && (
                <p className="text-white/40 text-[11px] text-right mt-3">— Gửi đến {recipientName}</p>
              )}
            </div>
          )}

          {/* YouTube player */}
          {song && (
            <div className="px-4 pb-4">
              <div className="rounded-2xl overflow-hidden bg-black/30">
                {playing ? (
                  <iframe
                    className="w-full"
                    height="200"
                    src={`https://www.youtube.com/embed/${song.videoId}?autoplay=1&rel=0`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title={song.title}
                  />
                ) : (
                  <div
                    className="relative cursor-pointer"
                    onClick={() => setPlaying(true)}
                  >
                    <img
                      src={song.thumbnailUrl}
                      alt={song.title}
                      className="w-full h-44 object-cover"
                      onError={e => { e.target.style.display = 'none'; }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                      <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur flex items-center justify-center border border-white/30">
                        <svg className="w-6 h-6 text-white" fill="white" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </div>
                    </div>
                    <div className="absolute bottom-2 left-3 right-3">
                      <p className="text-white text-xs font-semibold drop-shadow truncate">{song.title}</p>
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-2 text-center">
                <p className="text-white/70 text-xs font-semibold truncate">{song.title}</p>
                <p className="text-white/40 text-[10px]">{song.channelName}</p>
                {!playing && (
                  <p className="text-white/30 text-[10px] mt-1">Nhấn ▶ để nghe bài hát được chọn 🎵</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom CTA */}
      <div
        className="relative z-10 mx-4 w-full max-w-sm rounded-2xl px-5 py-4 mb-8 text-center"
        style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
      >
        <p className="text-white/80 text-sm font-semibold mb-1">Khám phá thêm quà tặng chocolate Saynama 🍫</p>
        <p className="text-white/40 text-xs mb-3">Chocolate thủ công, trao đi yêu thương</p>
        <a
          href="https://saynama.app"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold text-[#3D1C02] transition-opacity hover:opacity-90"
          style={{ background: '#E8B84B' }}
        >
          🍫 Tải app Saynama
        </a>
      </div>
    </div>
  );
}