import React from 'react';

export default function DeliveryTypeToggle({ value, onChange }) {
  return (
    <div className="bg-white rounded-2xl border border-[#EDD9C0] p-4">
      <p className="text-sm font-semibold text-[#3D1C02] mb-3">Đơn hàng này dành cho:</p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onChange('personal')}
          className="flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 transition-all"
          style={{
            borderColor: value === 'personal' ? '#2E9E9A' : '#2E9E9A',
            background: value === 'personal' ? '#2E9E9A' : '#FDF6EC',
          }}
        >
          <span className="text-xl">👤</span>
          <span className="text-xs font-bold" style={{ color: value === 'personal' ? '#ffffff' : '#2E9E9A' }}>
            Cho tôi
          </span>
        </button>
        <button
          type="button"
          onClick={() => onChange('gift')}
          className="flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 transition-all"
          style={{
            borderColor: value === 'gift' ? '#2E9E9A' : '#2E9E9A',
            background: value === 'gift' ? '#2E9E9A' : '#FDF6EC',
          }}
        >
          <span className="text-xl">🎁</span>
          <span className="text-xs font-bold" style={{ color: value === 'gift' ? '#ffffff' : '#2E9E9A' }}>
            Tặng người thân
          </span>
        </button>
      </div>
    </div>
  );
}