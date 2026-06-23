import React from 'react';
import { X } from 'lucide-react';

export default function QRPointSheet({ open, onClose, user }) {
  if (!open) return null;

  const qrData = user?.id ? `SAYNAMA:${user.id}` : 'SAYNAMA:unknown';
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=3D1C02&bgcolor=FFFFFF&qzone=2&data=${encodeURIComponent(qrData)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={onClose}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      {/* Sheet */}
      <div
        className="relative w-full max-w-lg rounded-t-3xl pb-8 pt-5 px-6 shadow-2xl"
        style={{ background: '#DEF6F5' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Handle bar */}
        <div className="w-10 h-1 rounded-full bg-[#EDD9C0] mx-auto mb-5" />

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#EDD9C0] flex items-center justify-center"
        >
          <X className="w-4 h-4 text-[#3D1C02]" />
        </button>

        {/* Logo */}
        <div className="text-center mb-2">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#9C7A5A]">SAYNAMA</p>
          <p className="font-heading text-lg font-bold text-[#3D1C02] mt-0.5">Thẻ tích điểm của bạn</p>
        </div>

        {/* QR Code */}
        <div className="flex justify-center my-5">
          <div
            style={{
              background: '#FFFFFF',
              padding: 6,
              border: '2px solid #DEF6F5',
              display: 'inline-block',
              lineHeight: 0,
              boxShadow: '0 4px 16px rgba(61,28,2,0.1)',
            }}
          >
            <img
              src={qrUrl}
              alt="QR tích điểm"
              width={200}
              height={200}
              style={{ display: 'block', width: 200, height: 200, borderRadius: 0, imageRendering: 'crisp-edges' }}
            />
          </div>
        </div>

        {/* User info */}
        <div className="text-center">
          <p className="font-heading font-bold text-base text-[#3D1C02]">
            {user?.full_name || 'Thành viên'}
          </p>
          <p className="text-sm font-semibold mt-1" style={{ color: '#2E9E9A' }}>
            ⭐ {(user?.points || 0).toLocaleString()} điểm
          </p>
        </div>

        {/* Instruction */}
        <div
          className="mt-4 rounded-xl px-4 py-3 text-center"
          style={{ background: '#2E9E9A' }}
        >
          <p className="text-xs font-semibold" style={{ color: '#ffffff' }}>
            📱 Đưa mã này cho nhân viên để tích điểm
          </p>
        </div>
      </div>
    </div>
  );
}