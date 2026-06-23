import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useTheme, DEFAULT_THEME } from '@/lib/ThemeContext';
import { toast } from 'sonner';
import { Save, RotateCcw, Upload, X } from 'lucide-react';

const SECTIONS = [
  {
    title: '🎨 Nền & Bề mặt',
    fields: [
      { key: 'app_bg', label: 'Nền toàn app' },
      { key: 'card_bg', label: 'Nền thẻ / card' },
      { key: 'surface_color', label: 'Nền phụ (surface)' },
      { key: 'border_color', label: 'Màu viền chung' },
    ],
  },
  {
    title: '🔤 Màu chữ',
    fields: [
      { key: 'text_primary', label: 'Chữ chính' },
      { key: 'text_secondary', label: 'Chữ phụ' },
      { key: 'text_eyebrow', label: 'Chữ nhãn nhỏ' },
      { key: 'gold_color', label: 'Màu vàng / accent link' },
    ],
  },
  {
    title: '🛍️ Sản phẩm',
    fields: [
      { key: 'product_border', label: 'Viền card sản phẩm' },
      { key: 'product_price', label: 'Màu giá sản phẩm' },
    ],
  },
  {
    title: '🔘 Nút bấm',
    fields: [
      { key: 'btn_primary_bg', label: 'Nút chính (nền)' },
      { key: 'btn_primary_text', label: 'Nút chính (chữ)' },
      { key: 'accent_color', label: 'Màu accent (badge, dot)' },
    ],
  },
  {
    title: '📱 Thanh điều hướng',
    fields: [
      { key: 'nav_bg', label: 'Nền navbar' },
      { key: 'nav_active_color', label: 'Icon/chữ active' },
      { key: 'nav_dot_color', label: 'Chấm active' },
    ],
  },
  {
    title: '🪪 Thẻ & Header',
    fields: [
      { key: 'profile_header_end', label: 'Header Profile (màu cuối gradient)' },
      { key: 'member_card_start', label: 'Thẻ thành viên (màu đầu)' },
      { key: 'member_card_end', label: 'Thẻ thành viên (màu cuối)' },
    ],
  },
];

function ColorRow({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-700">{label}</span>
      <div className="flex items-center gap-2">
        <div className="relative">
          <input
            type="color"
            value={value}
            onChange={e => onChange(e.target.value)}
            className="w-9 h-9 rounded-lg cursor-pointer border border-gray-200 p-0.5"
          />
        </div>
        <input
          type="text"
          value={value}
          onChange={e => onChange(e.target.value)}
          className="w-24 px-2 py-1.5 border border-gray-200 rounded-lg text-xs font-mono focus:outline-none focus:border-amber-400"
        />
      </div>
    </div>
  );
}

const TIERS_CONFIG = [
  { key: 'dong',      label: 'Đồng',      icon: '🥉', themeKey: 'member_card_bg_dong',      fallback: 'linear-gradient(135deg,#1a0800,#CD7F32)' },
  { key: 'bac',       label: 'Bạc',       icon: '🥈', themeKey: 'member_card_bg_bac',       fallback: 'linear-gradient(135deg,#1A1A2A,#C0C0C0)' },
  { key: 'vang',      label: 'Vàng',      icon: '🥇', themeKey: 'member_card_bg_vang',      fallback: 'linear-gradient(135deg,#2A1800,#C8A020)' },
  { key: 'kim_cuong', label: 'Kim Cương', icon: '💎', themeKey: 'member_card_bg_kim_cuong', fallback: 'linear-gradient(135deg,#0D0D1A,#16213E)' },
];

export default function AppThemeManager() {
  const { theme, setTheme, settingsId, setSettingsId } = useTheme();
  const [local, setLocal] = useState({ ...theme });
  const [saving, setSaving] = useState(false);
  const [activeTier, setActiveTier] = useState('dong');
  const [uploading, setUploading] = useState(false);

  useEffect(() => { setLocal({ ...theme }); }, [theme]);

  const handleUpload = async (e, themeKey) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(themeKey);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      const updated = { ...local, [themeKey]: file_url };
      setLocal(updated);
      setTheme(updated);
      toast.success('✅ Đã tải ảnh nền thẻ lên');
    } catch (err) {
      toast.error('❌ Lỗi tải ảnh: ' + err.message);
    }
    setUploading(false);
  };

  const removeImg = (themeKey) => {
    const updated = { ...local, [themeKey]: '' };
    setLocal(updated);
    setTheme(updated);
  };

  const set = (k, v) => {
    const updated = { ...local, [k]: v };
    setLocal(updated);
    setTheme(updated); // live preview
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (settingsId) {
        await base44.entities.AppSettings.update(settingsId, { ui_theme: local });
      } else {
        const r = await base44.entities.AppSettings.create({ singleton_key: 'main', ui_theme: local });
        setSettingsId(r.id);
      }
      toast.success('✅ Đã lưu giao diện');
    } catch (e) {
      toast.error('❌ Lỗi khi lưu: ' + e.message);
    }
    setSaving(false);
  };

  const handleReset = () => {
    setLocal({ ...DEFAULT_THEME });
    setTheme({ ...DEFAULT_THEME });
    toast.success('↩️ Đã đặt lại màu mặc định');
  };

  return (
    <div className="max-w-lg">
      <div className="mb-5">
        <h2 className="text-xl font-bold" style={{ color: '#3D1C02' }}>🎨 Giao diện & Màu sắc</h2>
        <p className="text-sm text-gray-500 mt-1">Chỉnh màu trực tiếp — xem thay đổi ngay lập tức trên app</p>
      </div>

      {/* Gift Card BG Image */}
      <div className="bg-white rounded-2xl p-4 border border-teal-100 shadow-sm mb-4">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700 mb-1">🎴 Ảnh nền thiệp quà tặng</p>
        <p className="text-xs text-gray-400 mb-3">Kích thước chuẩn: <span className="font-bold text-gray-600">1080 × 400 px</span> (tỉ lệ 27:10)</p>
        {(() => {
          const imgUrl = local['gift_card_bg'];
          return (
            <div>
              {imgUrl ? (
                <div className="relative rounded-xl overflow-hidden border border-teal-200 mb-3" style={{ aspectRatio: '27/10' }}>
                  <img src={imgUrl} alt="Gift card bg" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => removeImg('gift_card_bg')} className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 flex items-center justify-center hover:bg-red-500 transition-colors">
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border-2 border-dashed border-teal-200 flex items-center justify-center mb-3" style={{ aspectRatio: '27/10', background: 'linear-gradient(155deg,#3D1C02,#5C2A0E,#6B3A1F)' }}>
                  <p className="text-white/50 text-xs">Chưa có ảnh — đang dùng màu nâu mặc định</p>
                </div>
              )}
              <label htmlFor="gift-card-bg-upload" className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-teal-300 text-sm font-semibold text-teal-700 hover:bg-teal-50 transition-colors cursor-pointer" style={{ opacity: uploading === 'gift_card_bg' ? 0.6 : 1 }}>
                <Upload size={15} />
                {uploading === 'gift_card_bg' ? 'Đang tải...' : imgUrl ? 'Thay ảnh nền thiệp' : 'Tải ảnh nền thiệp'}
              </label>
              <input id="gift-card-bg-upload" type="file" accept="image/*" className="hidden" disabled={uploading === 'gift_card_bg'} onChange={e => handleUpload(e, 'gift_card_bg')} />
            </div>
          );
        })()}
      </div>

      {/* Card BG Image — per tier */}
      <div className="bg-white rounded-2xl p-4 border border-amber-100 shadow-sm mb-4">
        <p className="text-xs font-bold uppercase tracking-widest text-amber-700 mb-1">🪪 Ảnh nền thẻ thành viên theo hạng</p>
        <p className="text-xs text-gray-400 mb-3">Kích thước chuẩn: <span className="font-bold text-gray-600">1080 × 600 px</span> (tỉ lệ 9:5)</p>

        {/* Tier selector — 2x2 grid */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          {TIERS_CONFIG.map(t => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTier(t.key)}
              className="text-sm font-semibold py-2.5 px-3 rounded-xl transition-all border"
              style={activeTier === t.key
                ? { background: '#3D1C02', color: '#E8B84B', borderColor: '#3D1C02' }
                : { background: '#fafafa', color: '#9C7A5A', borderColor: '#e5e7eb' }}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Active tier upload area */}
        {(() => {
          const t = TIERS_CONFIG.find(x => x.key === activeTier);
          if (!t) return null;
          const imgUrl = local[t.themeKey];
          const inputId = `tier-img-${t.key}`;
          return (
            <div>
              {imgUrl ? (
                <div className="relative rounded-xl overflow-hidden border border-amber-200 mb-3" style={{ aspectRatio: '9/5' }}>
                  <img src={imgUrl} alt={t.label} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImg(t.themeKey)}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 flex items-center justify-center hover:bg-red-500 transition-colors"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border-2 border-dashed border-amber-200 flex items-center justify-center mb-3" style={{ aspectRatio: '9/5', background: t.fallback }}>
                  <p className="text-white/50 text-xs">Chưa có ảnh — đang dùng màu gradient</p>
                </div>
              )}
              <label htmlFor={inputId} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-amber-300 text-sm font-semibold text-amber-700 hover:bg-amber-50 transition-colors cursor-pointer" style={{ opacity: uploading === t.themeKey ? 0.6 : 1 }}>
                <Upload size={15} />
                {uploading === t.themeKey ? 'Đang tải...' : imgUrl ? `Thay ảnh hạng ${t.label}` : `Tải ảnh hạng ${t.label}`}
              </label>
              <input
                id={inputId}
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading === t.themeKey}
                onChange={e => handleUpload(e, t.themeKey)}
              />
            </div>
          );
        })()}
      </div>

      <div className="space-y-4 mb-6">
        {SECTIONS.map(sec => (
          <div key={sec.title} className="bg-white rounded-2xl p-4 border border-amber-100 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-700 mb-2">{sec.title}</p>
            {sec.fields.map(f => (
              <ColorRow
                key={f.key}
                label={f.label}
                value={local[f.key] || DEFAULT_THEME[f.key]}
                onChange={v => set(f.key, v)}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-4 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-500 hover:bg-gray-50 transition-colors"
        >
          <RotateCcw size={15} /> Đặt lại
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-colors"
          style={{ background: '#3D1C02', color: '#E8B84B' }}
        >
          <Save size={15} />
          {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
        </button>
      </div>
    </div>
  );
}