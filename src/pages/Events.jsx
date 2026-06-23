import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Star, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import EmptyState from '@/components/shared/EmptyState';

const TABS = [
  { id: 'ongoing', label: 'Đang diễn ra 🟢' },
  { id: 'upcoming', label: 'Sắp diễn ra 🟡' },
  { id: 'ended', label: 'Đã kết thúc ⚫' },
];

function EventCard({ event, isOngoing }) {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate(`/events/${event.id}`)}
      className="w-full text-left bg-white rounded-2xl border border-[#EDD9C0] overflow-hidden shadow-sm active:scale-[0.98] transition-transform"
    >
      <div className="h-40 relative overflow-hidden" style={{ background: event.bg_color || 'linear-gradient(135deg,#2E9E9A,#C47A2B)' }}>
        {event.banner_image ? (
          <img src={event.banner_image} alt={event.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">🎉</div>
        )}
        {isOngoing && (
          <span className="absolute top-2 left-2 bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded-full">
            Đang diễn ra
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-heading font-bold text-sm text-[#2E9E9A] mb-1">{event.name}</h3>
        <div className="flex items-center gap-1 text-xs text-[#000000] mb-2">
          <Calendar className="w-3 h-3" />
          <span>{format(new Date(event.start_date), 'dd/MM/yyyy')} – {format(new Date(event.end_date), 'dd/MM/yyyy')}</span>
        </div>
        {event.description && (
          <p className="text-xs text-[#000000] line-clamp-2 mb-3">{event.description}</p>
        )}
        <div className="flex items-center justify-between">
          {event.participation_reward_points > 0 && (
            <div className="flex items-center gap-1 text-xs font-semibold text-[#2E9E9A]">
              <Star className="w-3 h-3" />
              +{event.participation_reward_points} điểm
            </div>
          )}
          <span className="ml-auto text-xs font-bold text-[#ffffff] bg-[#2E9E9A] px-3 py-1 rounded-full border border-[#2E9E9A]">
            Tham gia →
          </span>
        </div>
      </div>
    </button>
  );
}

export default function Events() {
  const [activeTab, setActiveTab] = useState('ongoing');

  const { data: events = [] } = useQuery({
    queryKey: ['events-all'],
    queryFn: () => base44.entities.Event.list('start_date'),
  });

  const now = new Date();
  const ongoing = events.filter(e => e.is_active && new Date(e.start_date) <= now && new Date(e.end_date) >= now);
  const upcoming = events.filter(e => new Date(e.start_date) > now);
  const ended = events.filter(e => new Date(e.end_date) < now);

  const tabData = { ongoing, upcoming, ended };
  const currentEvents = tabData[activeTab] || [];

  return (
    <div className="max-w-lg mx-auto pb-24" style={{ background: '#DEF6F5', minHeight: '100vh' }}>
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-6 pb-4">
        <Link to="/" className="w-8 h-8 rounded-full bg-white border border-[#2E9E9A] flex items-center justify-center shadow-sm">
          <ArrowLeft className="w-4 h-4 text-[#3D1C02]" />
        </Link>
        <h1 className="font-heading text-xl font-bold text-[#3D1C02]">Sự kiện & Ưu đãi</h1>
      </div>

      {/* Sub-tabs */}
      <div className="px-4 mb-5">
        <div className="flex gap-1 p-1 rounded-2xl" style={{ background: '#ffffff' }}>
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className="flex-1 py-2 rounded-xl text-[11px] font-bold transition-all duration-200"
              style={activeTab === t.id ? { background: '#2E9E9A', color: '#ffffff' } : { color: '#2E9E9A' }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Events list */}
      <div className="px-4 space-y-4">
        {currentEvents.length === 0 ? (
          <EmptyState icon={Calendar} title="Không có sự kiện" description="Sự kiện sẽ sớm được cập nhật" />
        ) : (
          currentEvents.map(e => (
            <EventCard key={e.id} event={e} isOngoing={activeTab === 'ongoing'} />
          ))
        )}
      </div>
    </div>
  );
}