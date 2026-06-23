import { base44 } from '@/api/base44Client';

// Single global logo cache — loaded once, shared everywhere
let _loaded = false;

export async function loadLogoOnce() {
  if (_loaded) return;
  _loaded = true;
  try {
    const settings = await base44.entities.AppSettings.filter({ singleton_key: 'main' });
    window.__SAYNAMA_LOGO__ = settings?.[0]?.logo_url || null;
  } catch {
    window.__SAYNAMA_LOGO__ = null;
  }
}

export function setGlobalLogo(url) {
  window.__SAYNAMA_LOGO__ = url || null;
  window.dispatchEvent(new CustomEvent('logoUpdated', { detail: url || null }));
}