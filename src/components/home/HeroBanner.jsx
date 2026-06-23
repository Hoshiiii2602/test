import React, { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const FALLBACK = [
  {
    id: 'f1', label: 'MỚI RA MẮT',
    title: 'Dark Collection 2025',
    description: 'Cacao nguyên chất 85% từ vùng Đắk Lắk',
    cta: 'Khám phá', link: '/order',
  },
  {
    id: 'f2', label: 'GIỚI HẠN',
    title: 'Hộp quà Valentine',
    description: 'Gửi yêu thương ngọt ngào đến người thân',
    cta: 'Tặng ngay', link: '/gift-order',
  },
];

export default function HeroBanner() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const timerRef = useRef(null);

  const { data: dbBanners = [] } = useQuery({
    queryKey: ['banners-active'],
    queryFn: () => base44.entities.Banner.filter({ is_active: true }, 'sort_order'),
  });

  const banners = dbBanners.length > 0 ? dbBanners : FALLBACK;
  const total = banners.length;

  useEffect(() => {
    timerRef.current = setInterval(() => setCurrent(c => (c + 1) % total), 4500);
    return () => clearInterval(timerRef.current);
  }, [total]);

  const goTo = (i) => {
    clearInterval(timerRef.current);
    setCurrent(i);
    timerRef.current = setInterval(() => setCurrent(c => (c + 1) % total), 4500);
  };

  const b = banners[current];

  const handleClick = () => {
    if (b.link_event_id) navigate(`/events/${b.link_event_id}`);
    else if (b.link) navigate(b.link);
    else navigate('/order');
  };

  return (
    <div>
      <div
        onClick={handleClick}
        className="active:scale-[0.99] transition-transform"
        style={{
          borderRadius: 20,
          overflow: 'hidden',
          background: '#3D2010',
          cursor: 'pointer',
          position: 'relative',
          userSelect: 'none',
          display: 'flex',
          alignItems: 'center',
          minHeight: 160,
        }}
      >
        {/* DB image overlay */}
        {b.image_url && (
          <>
            <img src={b.image_url} alt={b.title}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(61,32,16,0.72)' }} />
          </>
        )}

        {/* Left 60%: text */}
        <div style={{ position: 'relative', zIndex: 1, padding: '20px 0 20px 20px', flex: '0 0 60%', minWidth: 0 }}>
          {b.label && (
            <span style={{
              display: 'inline-block', fontSize: 9, fontWeight: 700, letterSpacing: '1.5px',
              padding: '3px 10px', borderRadius: 99, marginBottom: 10,
              background: '#C8832A', color: '#FFFFFF', textTransform: 'uppercase',
            }}>
              {b.label}
            </span>
          )}
          <h3 style={{
            fontSize: 22, fontWeight: 800, color: '#FAF3EB', lineHeight: 1.1,
            fontFamily: 'var(--font-heading)', margin: 0,
          }}>
            {b.title}
          </h3>
          {b.description && (
            <p style={{ fontSize: 12, color: 'rgba(250,243,235,0.7)', marginTop: 8, lineHeight: 1.5, margin: '8px 0 0' }}>
              {b.description}
            </p>
          )}
          <button
            style={{
              marginTop: 14, display: 'inline-flex', alignItems: 'center', gap: 4,
              padding: '8px 18px', borderRadius: 99, fontSize: 11, fontWeight: 700,
              letterSpacing: '0.5px', cursor: 'pointer',
              background: 'transparent', color: '#FAF3EB',
              border: '1.5px solid rgba(250,243,235,0.5)',
            }}
          >
            {b.cta || 'Khám phá'}
            <ChevronRight style={{ width: 12, height: 12 }} />
          </button>
        </div>

        {/* Right 40%: product image */}
        <div style={{
          position: 'relative', zIndex: 1, flex: '0 0 40%',
          height: '100%', display: 'flex', alignItems: 'flex-end',
          justifyContent: 'center', overflow: 'hidden',
        }}>
          {b.product_image_url ? (
            <img src={b.product_image_url} alt=""
              style={{ width: '100%', objectFit: 'contain', maxHeight: 180, marginBottom: -4 }} />
          ) : b.emoji ? (
            <span style={{ fontSize: 72, lineHeight: 1, opacity: 0.85, userSelect: 'none', paddingBottom: 16 }}>
              {b.emoji}
            </span>
          ) : null}
        </div>
      </div>

      {/* Pagination dots */}
      {total > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 5, marginTop: 10 }}>
          {Array.from({ length: total }).map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              style={{
                height: 3, borderRadius: 99, border: 'none', cursor: 'pointer', padding: 0,
                width: i === current ? 18 : 4,
                background: i === current ? '#3D2010' : '#D9CEBE',
                transition: 'all 0.3s ease',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}