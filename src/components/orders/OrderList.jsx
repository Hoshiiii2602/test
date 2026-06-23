import React, { useState } from 'react';
import { format } from 'date-fns';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import OrderStatusBadge, { STATUS_CONFIG } from './OrderStatusBadge';
import OrderStatusManager from './OrderStatusManager';
import GiftCardPrint from './GiftCardPrint';
import OrderDetailModal from './OrderDetailModal';
import EmptyState from '@/components/shared/EmptyState';
import { PackageCheck } from 'lucide-react';

const PAYMENT_LABELS = { cod: 'COD', bank_transfer: 'Chuyển khoản' };

export default function OrderList({ orders, isGift = false, canManageStatus = false, onRefresh }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [printOrder, setPrintOrder] = useState(null);
  const [detailOrder, setDetailOrder] = useState(null);

  const filtered = orders.filter(o => {
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const q = search.toLowerCase();
    const matchSearch = !q
      || o.order_code?.toLowerCase().includes(q)
      || o.customer_name?.toLowerCase().includes(q)
      || o.sender_name?.toLowerCase().includes(q)
      || o.recipient_name?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-3">
      {/* Filters */}
      <div className="flex gap-2">
        <Input
          placeholder="Tìm mã đơn, khách hàng..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 h-8 text-xs rounded-xl"
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36 h-8 text-xs rounded-xl">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả</SelectItem>
            <SelectItem value="pending">Chờ xử lý</SelectItem>
            <SelectItem value="preparing">Đang chuẩn bị</SelectItem>
            <SelectItem value="shipping">Đang giao</SelectItem>
            <SelectItem value="delivered">Đã giao</SelectItem>
            <SelectItem value="cancelled">Đã hủy</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={PackageCheck} title="Không có đơn hàng" description="Thử thay đổi bộ lọc" />
      ) : (
        filtered.map(order => (
          <div key={order.id} className="bg-card rounded-xl border border-border p-4 space-y-2 cursor-pointer active:scale-[0.99] transition-transform" onClick={() => setDetailOrder(order)}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-bold text-sm">{order.order_code}</p>
                <p className="text-xs text-muted-foreground">
                  {order.created_date ? format(new Date(order.created_date), 'HH:mm dd/MM/yyyy') : ''}
                </p>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap justify-end">
                <OrderStatusBadge status={order.status} />
                {isGift && (
                  <button
                    onClick={e => { e.stopPropagation(); setPrintOrder(order); }}
                    className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#3D1C02] text-[#E8B84B]"
                  >
                    In thiep
                  </button>
                )}
              </div>
            </div>

            <div className="text-xs text-muted-foreground space-y-0.5">
              {isGift ? (
                <>
                  <p><span className="font-medium text-foreground">Người gửi:</span> {order.sender_name}</p>
                  <p><span className="font-medium text-foreground">Người nhận:</span> {order.recipient_name} · {order.recipient_phone}</p>
                  <p><span className="font-medium text-foreground">Địa chỉ:</span> {order.recipient_address}</p>
                </>
              ) : (
                <>
                  <p><span className="font-medium text-foreground">Khách hàng:</span> {order.customer_name || order.customer_email}</p>
                  {order.shipping_address && <p><span className="font-medium text-foreground">Địa chỉ:</span> {order.shipping_address}</p>}
                </>
              )}
            </div>

            {order.items?.length > 0 && (
              <p className="text-xs text-muted-foreground border-t border-border pt-1.5">
                {order.items.map((item, i) => `${item.product_name} x${item.quantity}`).join(', ')}
              </p>
            )}

            <div className="flex items-center justify-between border-t border-border pt-2" onClick={e => e.stopPropagation()}>
              <div>
                <p className="font-bold text-sm text-secondary">{order.total?.toLocaleString()}đ</p>
                <p className="text-[10px] text-muted-foreground">
                  {PAYMENT_LABELS[order.payment_method] || order.payment_method}
                  {order.points_used > 0 ? ` · ${order.points_used} điểm` : ''}
                </p>
              </div>
              {canManageStatus && (
                <OrderStatusManager
                  order={order}
                  entityName={isGift ? 'GiftOrder' : 'Order'}
                  customerId={order.customer_id || order.sender_id}
                  onRefresh={onRefresh}
                />
              )}
            </div>
          </div>
        ))
      )}

      {printOrder && <GiftCardPrint order={printOrder} onClose={() => setPrintOrder(null)} />}
      {detailOrder && <OrderDetailModal order={detailOrder} isGift={isGift} onClose={() => setDetailOrder(null)} />}
    </div>
  );
}