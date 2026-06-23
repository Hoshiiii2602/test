import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Upload, Save } from 'lucide-react';
import { toast } from 'sonner';
import { setGlobalLogo } from '@/lib/logoStore';

export default function LogoManager() {
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);

  const { data: settings = [], refetch } = useQuery({
    queryKey: ['app-settings'],
    queryFn: () => base44.entities.AppSettings.filter({ singleton_key: 'main' }),
  });
  const setting = settings[0] || null;
  const currentLogo = previewUrl || setting?.logo_url;

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('Ảnh tối đa 2MB'); return; }
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setPreviewUrl(file_url);
    setUploading(false);
    toast.success('Ảnh đã tải lên, nhấn Lưu logo để áp dụng');
  };

  const handleSave = async () => {
    if (!previewUrl) return;
    setSaving(true);
    if (setting) {
      await base44.entities.AppSettings.update(setting.id, { logo_url: previewUrl, updated_at: new Date().toISOString() });
    } else {
      await base44.entities.AppSettings.create({ singleton_key: 'main', logo_url: previewUrl, app_name: 'SAYNAMA', updated_at: new Date().toISOString() });
    }
    setGlobalLogo(previewUrl);
    await refetch();
    setPreviewUrl(null);
    setSaving(false);
    toast.success('Logo đã được cập nhật!');
  };

  return (
    <div style={{ background: '#FFFFFF', borderRadius: 12, border: '1px solid #EDE4D8', padding: 20, maxWidth: 480 }}>
      <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1E0F00', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
        🖼️ Logo thương hiệu
      </h3>

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20, marginBottom: 20 }}>
        {/* Current logo */}
        <div style={{ flexShrink: 0 }}>
          <p style={{ fontSize: 11, color: '#B08D6A', marginBottom: 6 }}>Logo hiện tại:</p>
          <div style={{ width: 72, height: 72, borderRadius: 12, border: '2px dashed #EDE4D8', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F5EDE0', overflow: 'hidden' }}>
            {currentLogo
              ? <img src={currentLogo} alt="logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              : <span style={{ fontSize: 32 }}>🍫</span>
            }
          </div>
        </div>

        {/* Upload */}
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 11, color: '#B08D6A', marginBottom: 8 }}>PNG có nền trong suốt · Tối đa 2MB</p>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 8, border: '1.5px solid #C8832A', color: '#C8832A', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            <Upload style={{ width: 14, height: 14 }} />
            {uploading ? 'Đang tải...' : '📁 Đổi logo'}
            <input type="file" accept="image/*" hidden onChange={handleUpload} disabled={uploading} />
          </label>
        </div>
      </div>

      {/* Preview */}
      <div style={{ padding: '12px 16px', borderRadius: 10, background: '#FDF6EC', border: '1px solid #EDE4D8', marginBottom: 16 }}>
        <p style={{ fontSize: 11, color: '#B08D6A', margin: '0 0 8px' }}>Preview:</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 6, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#3D2010', flexShrink: 0 }}>
            {currentLogo ? <img src={currentLogo} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <span style={{ fontSize: 16 }}>🍫</span>}
          </div>
          <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 18, color: '#3D1C02', letterSpacing: 1 }}>SAYNAMA</span>
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={!previewUrl || saving}
        style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 24px', borderRadius: 10, background: previewUrl ? '#3D2010' : '#EDE4D8', color: previewUrl ? '#FAF3EB' : '#B08D6A', fontSize: 14, fontWeight: 700, border: 'none', cursor: previewUrl ? 'pointer' : 'not-allowed' }}
      >
        <Save style={{ width: 16, height: 16 }} />
        {saving ? 'Đang lưu...' : '💾 Lưu logo'}
      </button>
    </div>
  );
}