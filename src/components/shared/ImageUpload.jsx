import React, { useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Loader2 } from 'lucide-react';

// ─── Auto-crop & resize to target ratio ──────────────────────
export const autoCropToRatio = (file, ratioW, ratioH, outputWidth) =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const targetRatio = ratioW / ratioH;
        const imgRatio = img.width / img.height;
        let cropW, cropH, offsetX, offsetY;

        if (imgRatio > targetRatio) {
          cropH = img.height;
          cropW = img.height * targetRatio;
          offsetX = (img.width - cropW) / 2;
          offsetY = 0;
        } else {
          cropW = img.width;
          cropH = img.width / targetRatio;
          offsetX = 0;
          offsetY = (img.height - cropH) / 2;
        }

        const canvas = document.createElement('canvas');
        canvas.width = outputWidth;
        canvas.height = Math.round(outputWidth / targetRatio);
        canvas.getContext('2d').drawImage(img, offsetX, offsetY, cropW, cropH, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => resolve(new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' })),
          'image/jpeg',
          0.9
        );
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });

// ─── Upload helper (used by components that handle crop themselves) ───
export const uploadImageFile = async (file, maxSizeMB = 5, _unused) => {
  if (file.size > maxSizeMB * 1024 * 1024) {
    throw new Error(`Ảnh quá lớn, tối đa ${maxSizeMB}MB`);
  }
  const { file_url } = await base44.integrations.Core.UploadFile({ file });
  return file_url;
};

// ─── Upload with auto-crop ────────────────────────────────────
export const uploadWithCrop = async (file, ratioW, ratioH, outputWidth, maxSizeMB = 10) => {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Chỉ chấp nhận JPG, PNG, WEBP');
  }
  if (file.size > maxSizeMB * 1024 * 1024) {
    throw new Error(`Ảnh quá lớn, tối đa ${maxSizeMB}MB`);
  }
  const cropped = await autoCropToRatio(file, ratioW, ratioH, outputWidth);
  const { file_url } = await base44.integrations.Core.UploadFile({ file: cropped });
  return file_url;
};

/**
 * ImageUploadZone — drag/drop zone with auto-crop + preview
 * Props:
 *   value: string (current URL)
 *   onChange: (url: string | null) => void
 *   ratioW, ratioH: crop ratio (e.g. 1,1 or 16,9)
 *   outputWidth: canvas output width in px
 *   maxSizeMB: max file size before crop (default 10)
 *   label: string
 *   hint: string (e.g. "Tối đa 5MB")
 */
export function ImageUploadZone({ value, onChange, ratioW = 1, ratioH = 1, outputWidth = 800, maxSizeMB = 10, label, hint, noCrop = false }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [preview, setPreview] = useState(null); // local blob URL during processing
  const [error, setError] = useState('');

  const handleFile = async (file) => {
    if (!file) return;
    setError('');

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Chỉ chấp nhận JPG, PNG, WEBP');
      return;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`Ảnh quá lớn, tối đa ${maxSizeMB}MB`);
      return;
    }

    const originalBlob = URL.createObjectURL(file);
    setPreview(originalBlob);
    setProcessing(true);

    try {
      let fileToUpload = file;
      if (!noCrop) {
        fileToUpload = await autoCropToRatio(file, ratioW, ratioH, outputWidth);
        const croppedBlob = URL.createObjectURL(fileToUpload);
        setPreview(croppedBlob);
      }
      setProcessing(false);

      setUploading(true);
      const { file_url } = await base44.integrations.Core.UploadFile({ file: fileToUpload });
      onChange(file_url);
      setPreview(null);
    } catch (err) {
      setError(err.message || 'Tải ảnh thất bại');
      setPreview(null);
    } finally {
      setProcessing(false);
      setUploading(false);
    }
  };

  const displayUrl = value || preview;
  const busy = processing || uploading;

  return (
    <div>
      {label && (
        <div style={{ fontSize: 13, fontWeight: 600, color: '#3D1C02', marginBottom: 4 }}>🖼️ {label}</div>
      )}
      {!noCrop && (
        <div style={{ fontSize: 11, color: '#888', marginBottom: 8, background: '#FDF6EC', padding: '3px 8px', borderRadius: 6, display: 'inline-block' }}>
          ✂️ Tự động cắt {ratioW}:{ratioH} · {hint || `Tối đa ${maxSizeMB}MB`}
        </div>
      )}
      {noCrop && hint && (
        <div style={{ fontSize: 11, color: '#888', marginBottom: 8 }}>{hint}</div>
      )}

      {displayUrl ? (
        <div>
          <div style={{ position: 'relative', width: '100%' }}>
            <div style={{ width: '100%', aspectRatio: `${ratioW}/${ratioH}`, background: noCrop ? '#ffffff' : 'transparent', borderRadius: 10, overflow: 'hidden', border: noCrop ? '1px solid #EDE4D8' : 'none' }}>
            <img
              src={displayUrl}
              alt="preview"
              style={{ width: '100%', height: '100%', objectFit: noCrop ? 'contain' : 'cover', display: 'block', opacity: busy ? 0.6 : 1 }}
            /></div>
            {busy && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(61,28,2,0.35)', borderRadius: 10, color: '#E8B84B', fontSize: 13, fontWeight: 600, gap: 6 }}>
                <Loader2 style={{ width: 18, height: 18, animation: 'spin 1s linear infinite' }} />
                {processing ? 'Đang xử lý...' : 'Đang tải lên...'}
              </div>
            )}
            {!busy && (
              <button onClick={() => { onChange(null); setPreview(null); }}
                style={{ position: 'absolute', top: 6, right: 6, width: 26, height: 26, borderRadius: '50%', background: 'rgba(239,68,68,0.9)', color: '#fff', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
            )}
          </div>
          {!busy && (
            <label style={{ display: 'block', marginTop: 6, padding: '6px', background: '#3D1C02', color: '#E8B84B', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 12, textAlign: 'center' }}>
              📷 Đổi ảnh
              <input type="file" accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} onChange={e => handleFile(e.target.files[0])} />
            </label>
          )}
        </div>
      ) : (
        <div
          onClick={() => !busy && inputRef.current?.click()}
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
          style={{
            border: `2px dashed ${error ? '#EF4444' : '#C47A2B'}`, borderRadius: 12,
            aspectRatio: `${ratioW}/${ratioH}`, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: 6,
            cursor: 'pointer', background: error ? '#FFF5F5' : '#FDF6EC',
          }}
        >
          <span style={{ fontSize: 28 }}>📷</span>
          <span style={{ fontSize: 13, color: '#3D1C02', fontWeight: 500 }}>Bấm để chọn ảnh</span>
          <span style={{ fontSize: 11, color: '#888' }}>hoặc kéo thả ảnh vào đây</span>
          {!noCrop && <span style={{ fontSize: 11, color: '#C47A2B' }}>✂️ Tự động cắt {ratioW}:{ratioH}</span>}
          {error && <span style={{ fontSize: 11, color: '#EF4444' }}>{error}</span>}
        </div>
      )}

      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} onChange={e => handleFile(e.target.files[0])} />
    </div>
  );
}

// ─── Legacy default export (kept for backward compat) ─────────
export default function ImageUpload({ value, onChange, maxSizeMB = 5, previewSize = 200, previewShape = 'square', label, hint, accept = 'image/jpeg,image/png,image/webp' }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const processFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setError('');
    setUploading(true);
    try {
      const url = await uploadImageFile(file, maxSizeMB);
      onChange(url);
    } catch (err) {
      setError(err.message || 'Tải ảnh thất bại');
    } finally {
      setUploading(false);
    }
  };

  if (value) {
    return (
      <div className="flex flex-col items-center gap-2">
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <img src={value} alt="preview" style={{ width: previewSize, height: previewSize, objectFit: 'cover', borderRadius: previewShape === 'circle' ? '50%' : 12, border: '2px solid #EDD9C0' }} />
          <button onClick={() => onChange('')} style={{ position: 'absolute', top: -8, right: -8, width: 24, height: 24, borderRadius: '50%', background: '#EF4444', color: 'white', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
        </div>
        <label className="text-xs text-[#C47A2B] underline cursor-pointer">
          Đổi ảnh
          <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={e => processFile(e.target.files[0])} />
        </label>
        {uploading && <p className="text-xs text-gray-500 flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" /> Đang tải lên...</p>}
      </div>
    );
  }

  return (
    <div>
      {label && <label className="text-xs font-medium text-gray-600 mb-1 block">{label}</label>}
      <div onClick={() => !uploading && inputRef.current?.click()} style={{ border: `2px dashed ${error ? '#EF4444' : '#C47A2B'}`, borderRadius: 12, padding: 24, textAlign: 'center', cursor: uploading ? 'not-allowed' : 'pointer', background: '#FDF6EC' }}>
        {uploading ? (
          <div className="flex flex-col items-center gap-2"><Loader2 className="w-6 h-6 text-[#C47A2B] animate-spin" /><p className="text-xs text-gray-500">Đang tải lên...</p></div>
        ) : (
          <><p className="text-2xl mb-1">📷</p><p className="text-sm font-semibold text-[#3D1C02]">Tải ảnh lên</p><p className="text-xs text-gray-400 mt-1">Kéo thả hoặc bấm để chọn ảnh</p><p className="text-xs text-gray-400">JPG, PNG, WEBP · Tối đa {maxSizeMB}MB</p></>
        )}
      </div>
      {hint && !error && <p className="text-[10px] text-gray-400 mt-1">{hint}</p>}
      <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={e => processFile(e.target.files[0])} />
    </div>
  );
}