import React, { createContext, useContext, useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

export const DEFAULT_THEME = {
  app_bg:           '#FDF8F3',
  card_bg:          '#FFFFFF',
  border_color:     '#EDE4D8',
  surface_color:    '#F5EDE0',
  nav_bg:           '#FFFFFF',
  nav_active_color: '#3D2010',
  nav_dot_color:    '#C8832A',
  text_primary:     '#1E0F00',
  text_secondary:   '#B08D6A',
  text_eyebrow:     '#B08D6A',
  gold_color:       '#C8832A',
  btn_primary_bg:   '#3D1C02',
  btn_primary_text: '#E8B84B',
  product_price:    '#C47A2B',
  product_border:      '#EDD9C0',
  accent_color:        '#E8B84B',
  profile_header_end:  '#7B3F10',
  member_card_start:        '#3D1C02',
  member_card_end:          '#CD7F32',
  member_card_bg_dong:      '',
  member_card_bg_bac:       '',
  member_card_bg_vang:      '',
  member_card_bg_kim_cuong: '',
  gift_card_bg:            '',
};

function applyToDom(theme) {
  const r = document.documentElement;
  Object.entries({ ...DEFAULT_THEME, ...theme }).forEach(([k, v]) => {
    r.style.setProperty(`--t-${k.replace(/_/g, '-')}`, v);
  });
}

const ThemeContext = createContext({ theme: DEFAULT_THEME, setTheme: () => {} });

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(DEFAULT_THEME);
  const [settingsId, setSettingsId] = useState(null);

  useEffect(() => {
    base44.entities.AppSettings.filter({ singleton_key: 'main' }).then(res => {
      if (res[0]) {
        setSettingsId(res[0].id);
        if (res[0].ui_theme) {
          const merged = { ...DEFAULT_THEME, ...res[0].ui_theme };
          setThemeState(merged);
          applyToDom(merged);
        } else {
          applyToDom(DEFAULT_THEME);
        }
      } else {
        applyToDom(DEFAULT_THEME);
      }
    }).catch(() => applyToDom(DEFAULT_THEME));
  }, []);

  const setTheme = (t) => {
    setThemeState(t);
    applyToDom(t);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, settingsId, setSettingsId }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}