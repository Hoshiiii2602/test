import React, { useState, useEffect } from 'react';

export default function SaynamaLogo({ size = 28 }) {
  const [logoUrl, setLogoUrl] = useState(() => window.__SAYNAMA_LOGO__ ?? undefined);

  useEffect(() => {
    // Sync if global was set after initial render
    if (logoUrl === undefined) setLogoUrl(window.__SAYNAMA_LOGO__ ?? null);

    const handler = (e) => setLogoUrl(e.detail);
    window.addEventListener('logoUpdated', handler);
    return () => window.removeEventListener('logoUpdated', handler);
  }, []);

  if (!logoUrl) return null;

  return (
    <img
      src={logoUrl}
      width={size}
      height={size}
      style={{ objectFit: 'contain', display: 'block', borderRadius: 4 }}
      onError={(e) => { e.target.style.display = 'none'; }}
    />
  );
}