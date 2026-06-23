import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Clock, Phone, Navigation } from 'lucide-react';

const openDirections = (address) => {
  const encoded = encodeURIComponent(address);
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isAndroid = /Android/.test(navigator.userAgent);
  if (isIOS) {
    window.location.href = `comgooglemaps://?daddr=${encoded}`;
    setTimeout(() => { window.location.href = `maps://maps.apple.com/?daddr=${encoded}`; }, 500);
  } else if (isAndroid) {
    window.location.href = `google.navigation:q=${encoded}`;
    setTimeout(() => { window.open(`https://www.google.com/maps/dir/?api=1&destination=${encoded}`, '_blank'); }, 500);
  } else {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${encoded}`, '_blank');
  }
};

function getGoogleMapsUrl(store) {
  if (store.latitude && store.longitude) {
    return `https://maps.google.com/maps?q=${store.latitude},${store.longitude}&output=embed&z=16`;
  }
  return `https://maps.google.com/maps?q=${encodeURIComponent(store.address)}&output=embed&z=16`;
}

function StoreMap({ store }) {
  const [mapError, setMapError] = React.useState(false);
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(store.address)}`;

  if (mapError) {
    return (
      <div style={{ background: '#F5EDE4', borderRadius: 12, padding: 20, textAlign: 'center', border: '1px dashed #C47A2B' }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>🗺️</div>
        <div style={{ fontSize: 13, color: '#3D1C02', fontWeight: 500 }}>{store.address}</div>
        <button
          onClick={() => window.open(directionsUrl, '_blank')}
          style={{ marginTop: 12, background: '#3D1C02', color: '#E8B84B', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 13, cursor: 'pointer' }}
        >🗺️ Mở Google Maps</button>
      </div>
    );
  }

  return (
    <iframe
      src={getGoogleMapsUrl(store)}
      width="100%"
      height="200"
      style={{ border: 'none', borderRadius: 12, display: 'block' }}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      onError={() => setMapError(true)}
      title={`Bản đồ ${store.name}`}
    />
  );
}

function StoreCard({ store }) {
  const isOpen = store.is_active !== false;
  return (
    <div className="rounded-2xl overflow-hidden shadow-sm" style={{ background: 'var(--t-card-bg,#FFFFFF)', border: '1px solid var(--t-border-color,#EDD9C0)' }}>
      {/* Image or gradient header */}
      {store.image_url ? (
        <img src={store.image_url} alt={store.name} className="w-full h-36 object-cover" />
      ) : (
        <div className="h-20 flex items-center justify-center text-5xl relative" style={{ background: 'linear-gradient(135deg, var(--t-btn-primary-bg,#3D1C02), #7B3F15)' }}>
          🍫
        </div>
      )}

      <div className="p-4">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-heading font-bold text-base" style={{ color: 'var(--t-text-primary,#3D1C02)' }}>{store.name}</h3>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isOpen ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
            {isOpen ? 'Đang mở' : 'Tạm đóng'}
          </span>
        </div>

        <div className="mt-2 space-y-1.5">
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: 'var(--t-gold-color,#C47A2B)' }} />
            <p className="text-xs leading-relaxed" style={{ color: 'var(--t-text-primary,#5C3D1E)' }}>{store.address}</p>
          </div>
          {store.hours && (
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--t-gold-color,#C47A2B)' }} />
              <p className="text-xs" style={{ color: 'var(--t-text-primary,#5C3D1E)' }}>{store.hours}</p>
            </div>
          )}
          {store.phone && (
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--t-gold-color,#C47A2B)' }} />
              <p className="text-xs" style={{ color: 'var(--t-text-primary,#5C3D1E)' }}>{store.phone}</p>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={() => openDirections(store.address)}
            className="flex-1 flex items-center justify-center gap-1.5 h-10 rounded-xl font-semibold text-sm"
            style={{ background: 'var(--t-btn-primary-bg,#3D1C02)', color: 'var(--t-btn-primary-text,#E8B84B)' }}
          >
            <Navigation className="w-4 h-4" />
            🗺️ Chỉ đường
          </button>
          {store.phone && (
            <a
              href={`tel:${store.phone.replace(/\s/g, '')}`}
              className="flex-1 flex items-center justify-center gap-1.5 h-10 rounded-xl font-semibold text-sm border-2"
              style={{ borderColor: 'var(--t-btn-primary-bg,#3D1C02)', color: 'var(--t-btn-primary-bg,#3D1C02)' }}
            >
              <Phone className="w-4 h-4" />
              📞 Gọi ngay
            </a>
          )}
        </div>

        {/* Google Maps embed */}
        <div className="mt-4 rounded-xl overflow-hidden" style={{ border: '1px solid var(--t-border-color,#EDD9C0)' }}>
          <StoreMap store={store} />
        </div>
      </div>
    </div>
  );
}

export default function Store() {
  const { data: stores = [], isLoading } = useQuery({
    queryKey: ['stores-active'],
    queryFn: () => base44.entities.StoreLocation.filter({ is_active: true }),
  });

  return (
    <div className="max-w-lg mx-auto pb-24" style={{ background: 'var(--t-app-bg,#FDF6EC)', minHeight: '100vh' }}>
      <div className="px-4 pt-6 pb-4">
        <h1 className="font-heading text-xl font-bold" style={{ color: 'var(--t-text-primary,#3D1C02)' }}>Cửa hàng Saynama</h1>
        <p className="text-xs mt-0.5" style={{ color: 'var(--t-text-secondary,#9C7A5A)' }}>Tìm cửa hàng gần bạn nhất</p>
      </div>

      <div className="px-4">
        {isLoading && (
          <div className="space-y-4">
            {[1, 2].map(i => <div key={i} className="h-64 skeleton-warm rounded-2xl" />)}
          </div>
        )}

        {!isLoading && stores.length === 0 && (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">🍫</p>
            <p className="text-[#5C3D1E] font-medium">Chưa có cửa hàng nào.</p>
            <p className="text-xs text-[#9C7A5A] mt-1">Vui lòng quay lại sau 🍫</p>
          </div>
        )}

        {!isLoading && stores.length > 0 && (
          <>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#3D1C02] mb-3">
              {stores.length} cửa hàng
            </p>
            <div className="space-y-4">
              {stores.map(store => <StoreCard key={store.id} store={store} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}