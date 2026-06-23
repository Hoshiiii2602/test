import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

export default function SplashScreen({ onDone }) {
  const [fadeOut, setFadeOut] = useState(false);
  const [logoUrl, setLogoUrl] = useState(window.__SAYNAMA_LOGO__ || null);

  useEffect(() => {
    if (!logoUrl) {
      base44.entities.AppSettings.filter({ singleton_key: 'main' })
        .then(settings => {
          const url = settings?.[0]?.logo_url || null;
          window.__SAYNAMA_LOGO__ = url;
          setLogoUrl(url);
        })
        .catch(() => {});
    }

    const t1 = setTimeout(() => setFadeOut(true), 1600);
    const t2 = setTimeout(() => onDone(), 2000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: '#DEF6F5',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 16,
        transition: 'opacity 0.4s ease',
        opacity: fadeOut ? 0 : 1,
        pointerEvents: 'none',
      }}
    >
      {logoUrl && (
        <img src={logoUrl} alt="Logo" style={{ width: 120, height: 120, objectFit: 'contain' }} />
      )}
      <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 36, fontWeight: 700, color: '#2E9E9A', margin: 0, letterSpacing: 4 }}>
        SAYNAMA
      </h1>
    </div>
  );
}