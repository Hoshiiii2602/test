import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import OrderStatusBadge, { STATUS_CONFIG, STATUS_NOTIFICATIONS } from './OrderStatusBadge';

const TRANSITIONS = {
  pending:   ['preparing', 'cancelled'],
  preparing: ['shipping', 'cancelled'],
  shipping:  ['delivered'],
  delivered: [],
  cancelled: [],
};

const TRANSITION_LABELS = {
  preparing: '📦 Đang chuẩn bị',
  shipping:  '🚚 Đang giao',
  delivered: '✅ Đã giao',
  cancelled: '❌ Hủy đơn',
};

export default function OrderStatusManager({ order, entityName, customerId, onRefresh }) {
  const [confirming, setConfirming] = useState(null);
  const [loading, setLoading] = useState(false);

  const next = TRANSITIONS[order.status] || [];

  const doUpdate = async (newStatus) => {
    setLoading(true);
    const now = new Date().toISOString();
    const history = [...(order.status_history || []), { status: newStatus, timestamp: now, updated_by: 'staff' }];
    await base44.entities[entityName].update(order.id, {
      status: newStatus,
      status_updated_at: now,
      status_history: history,
    });

    // Send notification to customer
    if (customerId) {
      const notifData = STATUS_NOTIFICATIONS[newStatus]?.(order.order_code);
        if (notifData) {
          const linkField = entityName === 'GiftOrder' ? 'link_gift_order_id' : 'link_order_id';
          await base44.entities.Notification.create({
            ...notifData,
            target_user_id: customerId,
            [linkField]: order.id,
          });
        }
    }

    onRefresh();
    setConfirming(null);
    setLoading(false);
  };

  if (next.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
      {next.map(s => (
        confirming === s ? (
          <div key={s} className="flex items-center gap-1.5 bg-muted rounded-xl px-3 py-1.5">
            <span className="text-xs">Xác nhận → {STATUS_CONFIG[s]?.label}?</span>
            <button
              onClick={() => doUpdate(s)}
              disabled={loading}
              className="text-[11px] font-bold text-green-700 disabled:opacity-50"
            >
              ✓
            </button>
            <button onClick={() => setConfirming(null)} className="text-[11px] font-bold text-red-500">✕</button>
          </div>
        ) : (
          <button
            key={s}
            onClick={() => setConfirming(s)}
            className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-colors ${
              s === 'cancelled'
                ? 'border-red-200 text-red-600 hover:bg-red-50'
                : 'border-[#C47A2B] text-[#C47A2B] hover:bg-orange-50'
            }`}
          >
            {TRANSITION_LABELS[s]}
          </button>
        )
      ))}
    </div>
  );
}