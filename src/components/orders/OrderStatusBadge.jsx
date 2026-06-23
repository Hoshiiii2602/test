import React from 'react';

export const STATUS_CONFIG = {
  pending:   { label: 'Chờ xử lý',      color: 'bg-gray-100 text-gray-700' },
  preparing: { label: 'Đang chuẩn bị',  color: 'bg-orange-100 text-orange-700' },
  shipping:  { label: 'Đang giao',       color: 'bg-blue-100 text-blue-700' },
  delivered: { label: 'Đã giao',         color: 'bg-green-100 text-green-700' },
  cancelled: { label: 'Đã hủy',          color: 'bg-red-100 text-red-700' },
};

export const STATUS_NOTIFICATIONS = {
  preparing: (code) => ({ title: `📦 Đơn hàng ${code} đang được chuẩn bị!`, content: 'Chúng tôi đang chuẩn bị đơn hàng của bạn.' }),
  shipping:  (code) => ({ title: `🚚 Đơn hàng ${code} đang trên đường giao đến bạn!`, content: 'Đơn hàng đang được giao, vui lòng chú ý điện thoại.' }),
  delivered: (code) => ({ title: `✅ Đơn hàng ${code} đã giao thành công!`, content: 'Cảm ơn bạn đã mua sắm tại Saynama 🍫' }),
  cancelled: (code) => ({ title: `❌ Đơn hàng ${code} đã bị hủy.`, content: 'Liên hệ cửa hàng để biết thêm chi tiết.' }),
};

export default function OrderStatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return (
    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${cfg.color}`}>
      {cfg.label}
    </span>
  );
}