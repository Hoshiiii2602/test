import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

export default function AnnouncementBanner() {
  const [current, setCurrent] = useState(0);
  const timerRef = useRef(null);
  const navigate = useNavigate();

  const { data: banners = [] } = useQuery({
    queryKey: ['banners'],
    queryFn: () => base44.entities.Banner.filter({ is_active: true }, 'sort_order', 5),
  });

  useEffect(() => {
    if (banners.length <= 1) return;
    timerRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % banners.length);
    }, 3000);
    return () => clearInterval(timerRef.current);
  }, [banners.length]);

  if (banners.length === 0) return null;

  const handleClick = (banner) => {
    if (banner.link_event_id) navigate(`/events/${banner.link_event_id}`);
  };

  return (
    <div className="mb-4">
      <div className="overflow-hidden rounded-2xl">
        <div
          className="flex transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {banners.map((banner) => (
            <div
              key={banner.id}
              className="min-w-full relative h-36 rounded-2xl overflow-hidden cursor-pointer"
              onClick={() => handleClick(banner)}
            >
              {banner.image_url ? (
                <img src={banner.image_url} alt={banner.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-secondary/30 to-accent/20 flex items-center justify-center text-4xl">
                  🍫
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3">
                {banner.label && (
                  <span
                    className="text-[10px] font-bold text-white px-2 py-0.5 rounded-full mb-1 block w-fit"
                    style={{ backgroundColor: banner.label_color || '#C47A2B' }}
                  >
                    {banner.label}
                  </span>
                )}
                <p className="text-white font-heading font-bold text-sm drop-shadow">{banner.title}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dot indicators */}
      {banners.length > 1 && (
        <div className="flex justify-center gap-1.5 mt-2">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className="rounded-full transition-all"
              style={{
                width: i === current ? 16 : 6,
                height: 6,
                backgroundColor: i === current ? '#C47A2B' : '#C4A882',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}