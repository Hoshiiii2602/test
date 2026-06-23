import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

function getEventStatus(event) {
  const now = new Date();
  const start = new Date(event.start_date);
  const end = new Date(event.end_date);
  if (now >= start && now <= end) return { label: 'Đang diễn ra', color: '#DC2626' };
  if (now < start) return { label: 'Sắp diễn ra', color: '#EA580C' };
  return { label: 'Đã kết thúc', color: '#6B7280' };
}

export default function EventBanner() {
  const [current, setCurrent] = useState(0);
  const timerRef = useRef(null);
  const navigate = useNavigate();

  const { data: events = [] } = useQuery({
    queryKey: ['events-banner'],
    queryFn: () => base44.entities.Event.filter({ is_active: true }, '-start_date', 10),
  });

  useEffect(() => {
    if (events.length <= 1) return;
    timerRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % events.length);
    }, 3000);
    return () => clearInterval(timerRef.current);
  }, [events.length]);

  if (events.length === 0) return null;

  return (
    <div className="mb-4">
      <div className="overflow-hidden rounded-2xl">
        <div
          className="flex transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {events.map((event) => {
            const status = getEventStatus(event);
            return (
              <div
                key={event.id}
                className="min-w-full relative h-40 rounded-2xl overflow-hidden cursor-pointer"
                onClick={() => navigate(`/events/${event.id}`)}
              >
                {event.banner_image ? (
                  <img src={event.banner_image} alt={event.name} className="w-full h-full object-cover" />
                ) : (
                  <div
                    className="w-full h-full"
                    style={{ background: event.bg_color || 'linear-gradient(135deg, #3D1C02, #7B3F15)' }}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <span
                    className="text-[10px] font-bold text-white px-2 py-0.5 rounded-full mb-1.5 inline-block"
                    style={{ backgroundColor: status.color }}
                  >
                    {status.label}
                  </span>
                  <p className="text-white font-heading font-bold text-sm leading-tight drop-shadow line-clamp-2">
                    {event.name}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {events.length > 1 && (
        <div className="flex justify-center gap-1.5 mt-2">
          {events.map((_, i) => (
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