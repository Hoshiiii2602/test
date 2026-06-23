import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, Calendar } from 'lucide-react';
import { format } from 'date-fns';

const SECTION_TITLE = 'text-[11px] font-bold uppercase tracking-widest';

export default function HomeEventSection({ events }) {
  const navigate = useNavigate();
  const now = new Date();

  const activeEvents = events
    .filter(e => {
      const start = new Date(e.start_date);
      const end = new Date(e.end_date);
      return e.is_active && (start <= now ? end >= now : start > now);
    })
    .slice(0, 2);

  if (activeEvents.length === 0) return null;

  return (
    <div className="mt-5">
      <div className="px-4 flex items-center justify-between mb-3">
        <p className={SECTION_TITLE} style={{ color: '#3D1C02' }}>Sự kiện đang diễn ra 🎉</p>
        <Link to="/events" className="text-[11px] font-semibold text-[#C47A2B]">Xem tất cả →</Link>
      </div>
      <div className="px-4 space-y-3">
        {activeEvents.map(ev => {
          const isOngoing = new Date(ev.start_date) <= now && new Date(ev.end_date) >= now;
          return (
            <button
              key={ev.id}
              onClick={() => navigate(`/events/${ev.id}`)}
              className="w-full text-left bg-white rounded-2xl border border-[#EDD9C0] overflow-hidden shadow-sm active:scale-[0.98] transition-transform flex"
            >
              {/* Banner */}
              <div
                className="w-24 shrink-0 relative"
                style={{ background: ev.bg_color || 'linear-gradient(135deg,#3D1C02,#C47A2B)' }}
              >
                {ev.banner_image ? (
                  <img src={ev.banner_image} alt={ev.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl py-4">🎉</div>
                )}
                {isOngoing && (
                  <span className="absolute top-1.5 left-1.5 bg-green-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                    Live
                  </span>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 p-3 min-w-0">
                <p className="font-heading font-bold text-sm text-[#3D1C02] leading-tight line-clamp-1">{ev.name}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Calendar className="w-3 h-3 text-[#9C7A5A]" />
                  <span className="text-[10px] text-[#9C7A5A]">
                    {format(new Date(ev.start_date), 'dd/MM')} – {format(new Date(ev.end_date), 'dd/MM/yyyy')}
                  </span>
                </div>
                {ev.participation_reward_points > 0 && (
                  <div className="flex items-center gap-1 mt-1">
                    <Star className="w-3 h-3 text-[#C47A2B]" />
                    <span className="text-[10px] font-semibold text-[#C47A2B]">+{ev.participation_reward_points} điểm</span>
                  </div>
                )}
                <span className="mt-2 inline-block text-[10px] font-bold text-[#C47A2B]">Tham gia →</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}