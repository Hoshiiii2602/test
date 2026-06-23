import React from 'react';
import { X } from 'lucide-react';

export default function LoginPromptSheet({ open, onClose, message = 'Vui lòng đăng nhập để tiếp tục' }) {
  if (!open) return null;

  const goLogin = () => {
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `/custom-login?next=${next}`;
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-end justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-lg rounded-t-3xl pb-10 pt-6 px-6 shadow-2xl"
        style={{ background: '#FDF6EC' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-[#EDD9C0] mx-auto mb-5" />
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#EDD9C0] flex items-center justify-center"
        >
          <X className="w-4 h-4 text-[#3D1C02]" />
        </button>

        <div className="text-center">
          <div className="text-4xl mb-3">🔐</div>
          <h3 className="font-heading text-lg font-bold text-[#3D1C02] mb-1">Đăng nhập để tiếp tục</h3>
          <p className="text-sm mb-6" style={{ color: '#9C7A5A' }}>{message}</p>
          <button
            onClick={goLogin}
            className="w-full h-12 rounded-2xl font-bold text-base active:scale-95 transition-transform"
            style={{ background: '#3D1C02', color: '#E8B84B' }}
          >
            Đăng nhập ngay →
          </button>
          <button
            onClick={onClose}
            className="mt-3 text-sm underline"
            style={{ color: '#9C7A5A', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            Để sau, tôi chỉ muốn xem thôi
          </button>
        </div>
      </div>
    </div>
  );
}