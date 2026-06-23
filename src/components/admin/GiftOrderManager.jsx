import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import EmptyState from '@/components/shared/EmptyState';
import { PackageCheck } from 'lucide-react';

const STATUS_LABELS = {
  pending: { label: 'Chờ xử lý', color: 'bg-yellow-100 text-yellow-800' },
  shipping: { label: 'Đang giao', color: 'bg-blue-100 text-blue-800' },
  delivered: { label: 'Đã giao', color: 'bg-green-100 text-green-800' },
};

const PAYMENT_LABELS = { cod: 'COD', bank_transfer: 'Chuyển khoản' };

export default function GiftOrderManager({ orders, onRefresh }) {
  const [updating, setUpdating] = useState(null);

  const handleStatusChange = async (orderId, status) => {
    setUpdating(orderId);
    await base44.entities.GiftOrder.update(orderId, { status });
    onRefresh();
    setUpdating(null);
  };

  if (orders.length === 0) {
    return <EmptyState icon={PackageCheck} title="Chưa có đơn quà tặng" description="Đơn hàng sẽ hiển thị ở đây" />;
  }

  return (
    <div className="space-y-4">
      {orders.map(order => {
        const statusInfo = STATUS_LABELS[order.status] || STATUS_LABELS.pending;
        return (
          <div key={order.id} className="bg-card rounded-xl border border-border p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-sm">{order.order_code}</p>
                <p className="text-xs text-muted-foreground">{order.created_date ? format(new Date(order.created_date), 'dd/MM/yyyy HH:mm') : ''}</p>
              </div>
              <span className={`text-xs font-semibold px-2 py-1 rounded-full ${statusInfo.color}`}>{statusInfo.label}</span>
            </div>

            <div className="text-sm space-y-1">
              <p><span className="text-muted-foreground">Người gửi:</span> {order.sender_name}</p>
              <p><span className="text-muted-foreground">Người nhận:</span> {order.recipient_name} · {order.recipient_phone}</p>
              <p><span className="text-muted-foreground">Địa chỉ:</span> {order.recipient_address}</p>
            </div>

            {order.items && order.items.length > 0 && (
              <div className="text-xs text-muted-foreground border-t border-border pt-2">
                {order.items.map((item, i) => (
                  <span key={i}>{item.product_name} x{item.quantity}{i < order.items.length - 1 ? ', ' : ''}</span>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between text-sm border-t border-border pt-2">
              <div className="space-y-0.5">
                <p className="font-bold text-secondary">{order.total?.toLocaleString()}đ</p>
                <p className="text-xs text-muted-foreground">
                  {PAYMENT_LABELS[order.payment_method]}
                  {order.points_used > 0 && ` · ${order.points_used} điểm`}
                </p>
              </div>
              <Select
                value={order.status}
                onValueChange={val => handleStatusChange(order.id, val)}
                disabled={updating === order.id}
              >
                <SelectTrigger className="w-36 h-8 text-xs rounded-lg">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Chờ xử lý</SelectItem>
                  <SelectItem value="shipping">Đang giao</SelectItem>
                  <SelectItem value="delivered">Đã giao</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );
      })}
    </div>
  );
}