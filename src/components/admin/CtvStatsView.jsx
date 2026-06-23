import React from 'react';
import { format } from 'date-fns';

const ROLE_LABEL = { customer: 'Khách hàng', ctv: 'CTV', staff: 'Nhân viên', manager: 'Quản lý', store_manager: 'Quản lý cửa hàng', admin: 'Admin' };

export default function CtvStatsView({ affiliates, orders, kpis }) {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  if (affiliates.length === 0) {
    return <div className="text-center py-12 text-muted-foreground text-sm">Chưa có CTV nào được duyệt</div>;
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">Tháng {month}/{year} — {affiliates.length} CTV đang hoạt động</p>
      {affiliates.map(aff => {
        const affOrders = orders.filter(o => o.affiliate_id === aff.id);
        const monthOrders = affOrders.filter(o => {
          const d = new Date(o.created_date);
          return d.getMonth() + 1 === month && d.getFullYear() === year;
        });
        const monthRevenue = monthOrders.reduce((s, o) => s + (o.order_value || 0), 0);
        const monthCommission = monthOrders.reduce((s, o) => s + (o.commission_amount || 0), 0);
        const kpi = kpis.find(k => k.ctv_user_id === aff.user_id && k.month === month && k.year === year);

        const orderPct = kpi?.target_orders ? Math.min(100, Math.round((monthOrders.length / kpi.target_orders) * 100)) : null;
        const revenuePct = kpi?.target_revenue ? Math.min(100, Math.round((monthRevenue / kpi.target_revenue) * 100)) : null;
        const commPct = kpi?.target_commission ? Math.min(100, Math.round((monthCommission / kpi.target_commission) * 100)) : null;

        const barColor = (pct) => pct >= 100 ? '#22c55e' : pct >= 60 ? '#E8B84B' : '#ef4444';

        return (
          <div key={aff.id} className="bg-card rounded-2xl border border-border p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-sm">{aff.user_name}</p>
                <p className="text-xs text-muted-foreground">{aff.code}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-secondary">{monthOrders.length} đơn</p>
                <p className="text-xs text-muted-foreground">{monthRevenue.toLocaleString()}đ</p>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-muted rounded-xl p-2">
                <p className="text-xs font-bold text-[#3D1C02]">{monthOrders.length}</p>
                <p className="text-[10px] text-muted-foreground">Đơn</p>
              </div>
              <div className="bg-muted rounded-xl p-2">
                <p className="text-xs font-bold text-[#C47A2B]">{monthRevenue >= 1000000 ? (monthRevenue/1000000).toFixed(1)+'M' : monthRevenue.toLocaleString()+'đ'}</p>
                <p className="text-[10px] text-muted-foreground">Doanh thu</p>
              </div>
              <div className="bg-muted rounded-xl p-2">
                <p className="text-xs font-bold text-green-600">{monthCommission >= 1000000 ? (monthCommission/1000000).toFixed(1)+'M' : monthCommission.toLocaleString()+'đ'}</p>
                <p className="text-[10px] text-muted-foreground">Hoa hồng</p>
              </div>
            </div>

            {/* KPI progress */}
            {kpi && (
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold text-[#3D1C02] uppercase tracking-wide">KPI Tháng {month}</p>
                {[
                  ['Đơn hàng', monthOrders.length, kpi.target_orders, orderPct, 'đơn'],
                  ['Doanh thu', monthRevenue, kpi.target_revenue, revenuePct, 'đ'],
                  ['Hoa hồng', monthCommission, kpi.target_commission, commPct, 'đ'],
                ].map(([label, current, target, pct, unit]) => (
                  <div key={label} className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground w-16 shrink-0">{label}</span>
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: barColor(pct) }} />
                    </div>
                    <span className="text-[10px] font-semibold w-16 text-right shrink-0" style={{ color: barColor(pct) }}>
                      {pct}%
                    </span>
                  </div>
                ))}
              </div>
            )}
            {!kpi && <p className="text-[10px] text-amber-600">Chưa có KPI tháng này</p>}
          </div>
        );
      })}
    </div>
  );
}