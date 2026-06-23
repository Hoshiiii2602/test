import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Copy, Share2, TrendingUp, DollarSign, ShoppingBag, Clock, CheckCircle2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { format, startOfDay, startOfWeek, startOfMonth, isAfter } from 'date-fns';
import WithdrawDialog from '@/components/affiliate/WithdrawDialog';

const TABS = [
  { key: 'today', label: 'Hôm nay' },
  { key: 'week', label: 'Tuần này' },
  { key: 'month', label: 'Tháng này' },
];

function KpiBar({ label, current, target, unit }) {
  if (!target) return null;
  const pct = Math.min(100, Math.round((current / target) * 100));
  const color = pct >= 100 ? '#22c55e' : pct >= 60 ? '#E8B84B' : '#ef4444';
  const displayVal = (v) => unit === 'đ' ? (v >= 1000000 ? (v/1000000).toFixed(1)+'M' : v.toLocaleString()) : v;

  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-muted-foreground w-20 shrink-0">{label}</span>
      <div className="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-xs font-semibold w-24 text-right shrink-0" style={{ color }}>
        {displayVal(current)}/{displayVal(target)}{unit}
      </span>
    </div>
  );
}

// Mini wave chart using Canvas
function WaveChart({ data, labels, color = '#C47A2B' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data.length) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const pad = { top: 10, right: 10, bottom: 24, left: 36 };
    const gW = W - pad.left - pad.right;
    const gH = H - pad.top - pad.bottom;

    ctx.clearRect(0, 0, W, H);
    const max = Math.max(...data, 1);
    const pts = data.map((v, i) => ({
      x: pad.left + (i / (data.length - 1 || 1)) * gW,
      y: pad.top + gH - (v / max) * gH,
    }));

    // Fill
    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + gH);
    grad.addColorStop(0, color + '40');
    grad.addColorStop(1, color + '05');
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pad.top + gH);
    pts.forEach((p, i) => {
      if (i === 0) ctx.lineTo(p.x, p.y);
      else {
        const cp = pts[i - 1];
        const mx = (cp.x + p.x) / 2;
        ctx.bezierCurveTo(mx, cp.y, mx, p.y, p.x, p.y);
      }
    });
    ctx.lineTo(pts[pts.length - 1].x, pad.top + gH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    ctx.beginPath();
    pts.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else {
        const cp = pts[i - 1];
        const mx = (cp.x + p.x) / 2;
        ctx.bezierCurveTo(mx, cp.y, mx, p.y, p.x, p.y);
      }
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Dots
    pts.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#2E9E9A';
      ctx.fill();
    });

    // X labels (every nth)
    ctx.fillStyle = '#9C7A5A';
    ctx.font = '9px Inter, sans-serif';
    ctx.textAlign = 'center';
    const step = Math.ceil(labels.length / 8);
    labels.forEach((lbl, i) => {
      if (i % step === 0) {
        ctx.fillText(lbl, pts[i]?.x || 0, H - 4);
      }
    });
  }, [data, labels, color]);

  return <canvas ref={canvasRef} width={320} height={120} className="w-full" style={{ maxHeight: 120 }} />;
}

export default function AffiliateDashboard({ me, affiliate, onRefresh }) {
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [tab, setTab] = useState('month');

  const { data: affOrders = [] } = useQuery({
    queryKey: ['affiliate-orders', affiliate?.id],
    queryFn: () => base44.entities.AffiliateOrder.filter({ affiliate_id: affiliate.id }, '-created_date', 500),
    enabled: !!affiliate?.id,
  });

  const { data: withdrawals = [], refetch: refetchWithdrawals } = useQuery({
    queryKey: ['withdrawals', affiliate?.id],
    queryFn: () => base44.entities.WithdrawalRequest.filter({ affiliate_id: affiliate.id }, '-created_date'),
    enabled: !!affiliate?.id,
  });

  const now = new Date();
  const { data: kpis = [] } = useQuery({
    queryKey: ['ctv-kpi', affiliate?.user_id || me?.id],
    queryFn: () => base44.entities.CtvKPI.filter({ ctv_user_id: affiliate.user_id || me?.id }),
    enabled: !!(affiliate?.user_id || me?.id),
  });
  const currentKpi = kpis.find(k => k.month === now.getMonth() + 1 && k.year === now.getFullYear());

  // Filter orders by tab
  const getStart = () => {
    if (tab === 'today') return startOfDay(now);
    if (tab === 'week') return startOfWeek(now, { weekStartsOn: 1 });
    return startOfMonth(now);
  };
  const filtered = affOrders.filter(o => isAfter(new Date(o.created_date), getStart()));

  const totalOrders = filtered.length;
  const totalRevenue = filtered.reduce((s, o) => s + (o.order_value || 0), 0);
  const totalCommission = filtered.reduce((s, o) => s + (o.commission_amount || 0), 0);
  const pendingCommission = affOrders.filter(o => o.status === 'pending').reduce((s, o) => s + (o.commission_amount || 0), 0);
  const paidCommission = affOrders.filter(o => o.status === 'paid').reduce((s, o) => s + (o.commission_amount || 0), 0);

  // Monthly totals for KPI
  const monthOrders = affOrders.filter(o => {
    const d = new Date(o.created_date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const monthRevenue = monthOrders.reduce((s, o) => s + (o.order_value || 0), 0);
  const monthCommission = monthOrders.reduce((s, o) => s + (o.commission_amount || 0), 0);

  // Chart data
  const buildChartData = () => {
    if (tab === 'today') {
      const labels = Array.from({ length: 24 }, (_, i) => `${i}h`);
      const data = Array(24).fill(0);
      filtered.forEach(o => { const h = new Date(o.created_date).getHours(); data[h]++; });
      return { labels, data };
    }
    if (tab === 'week') {
      const labels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
      const data = Array(7).fill(0);
      filtered.forEach(o => {
        const day = (new Date(o.created_date).getDay() + 6) % 7;
        data[day]++;
      });
      return { labels, data };
    }
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const labels = Array.from({ length: daysInMonth }, (_, i) => `${i + 1}`);
    const data = Array(daysInMonth).fill(0);
    filtered.forEach(o => {
      const d = new Date(o.created_date).getDate() - 1;
      if (d >= 0 && d < daysInMonth) data[d]++;
    });
    return { labels, data };
  };

  const { labels, data: chartData } = buildChartData();

  const copyCode = () => { navigator.clipboard.writeText(affiliate.code); toast.success('Đã sao chép mã CTV!'); };
  const shareCode = () => {
    const msg = `Mua chocolate Saynama — dùng mã ${affiliate.code} giảm 10%! 🍫`;
    if (navigator.share) navigator.share({ title: 'Mã Saynama', text: msg });
    else { navigator.clipboard.writeText(msg); toast.success('Đã sao chép!'); }
  };

  const isPaused = affiliate.status === 'paused';

  return (
    <div className="max-w-lg mx-auto px-4 pt-6 pb-24">
      <div className="flex items-center gap-3 mb-5">
        <Link to="/profile" className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="font-heading text-xl font-bold">Cộng tác viên</h1>
          {isPaused && <p className="text-xs text-amber-600 font-medium">⚠️ Tài khoản đang tạm dừng</p>}
        </div>
      </div>

      {/* Code card */}
      {/* ĐÃ ÉP MÀU: Chuyển dải màu gradient của bạn sang thuộc tính style trực tiếp để đảm bảo hiển thị đúng màu 100% */}
<div className="rounded-2xl p-5 text-white mb-4" style={{ background: 'linear-gradient(135deg, #007975 0%, #2E9E9A 50%, #DEF6F5 100%)' }}>
  <p className="text-xs opacity-70 mb-1">Mã CTV của tôi</p>
  <div className="flex items-center justify-between mb-1">
    <p className="font-heading text-2xl font-bold tracking-widest">{affiliate.code}</p>
    <div className="flex gap-2">
      <button onClick={copyCode} className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center"><Copy className="w-4 h-4" /></button>
      <button onClick={shareCode} className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center"><Share2 className="w-4 h-4" /></button>
    </div>
  </div>
  <p className="text-xs opacity-70">Khách dùng mã → giảm 10% · Bạn nhận 5% hoa hồng</p>
  <div className="mt-3 flex gap-3 text-center">
    <div className="flex-1 bg-white/10 rounded-xl py-2">
      <p className="font-bold text-sm">{monthOrders.length} đơn</p>
      <p className="text-[10px] opacity-60">Tháng này</p>
    </div>
    <div className="flex-1 bg-white/10 rounded-xl py-2">
      <p className="font-bold text-sm">{monthRevenue >= 1000000 ? (monthRevenue/1000000).toFixed(1)+'M' : monthRevenue.toLocaleString()+'đ'}</p>
      <p className="text-[10px] opacity-60">Doanh thu</p>
    </div>
    <div className="flex-1 bg-white/10 rounded-xl py-2">
      <p className="font-bold text-sm">{monthCommission >= 1000000 ? (monthCommission/1000000).toFixed(1)+'M' : monthCommission.toLocaleString()+'đ'}</p>
      <p className="text-[10px] opacity-60">Hoa hồng</p>
    </div>
  </div>
</div>

      {/* KPI Progress */}
      {currentKpi ? (
        <div className="bg-white rounded-2xl border border-[#EDD9C0] p-4 mb-4 space-y-3">
          <p className="font-semibold text-sm text-[#2E9E9A]">🎯 KPI Tháng {now.getMonth() + 1}/{now.getFullYear()}</p>
          <KpiBar label="Đơn hàng" current={monthOrders.length} target={currentKpi.target_orders} unit=" đơn" />
          <KpiBar label="Doanh thu" current={monthRevenue} target={currentKpi.target_revenue} unit="đ" />
          <KpiBar label="Hoa hồng" current={monthCommission} target={currentKpi.target_commission} unit="đ" />
          {currentKpi.notes && <p className="text-xs text-muted-foreground italic">📝 {currentKpi.notes}</p>}
        </div>
      ) : (
        <div className="bg-muted rounded-2xl p-4 mb-4 text-center">
          <p className="text-xs text-muted-foreground">Chưa có KPI tháng này. Liên hệ quản lý để được đặt KPI.</p>
        </div>
      )}

      {/* Time tabs */}
      <div className="flex gap-1 bg-muted rounded-xl p-1 mb-4">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${tab === t.key ? 'bg-white shadow text-[#3D1C02]' : 'text-muted-foreground'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Wave chart */}
      <div className="bg-white rounded-2xl border border-[#EDD9C0] p-4 mb-4">
        <p className="text-xs font-semibold text-[#3D1C02] mb-3">📈 Đơn hàng</p>
        <WaveChart data={chartData} labels={labels} color="#2E9E9A" />
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {[
          { icon: '📦', label: 'Đơn hàng', value: totalOrders, sub: `${affOrders.length} tổng` },
          { icon: '💰', label: 'Doanh thu', value: totalRevenue >= 1000000 ? (totalRevenue/1000000).toFixed(1)+'M' : totalRevenue.toLocaleString()+'đ', sub: 'trong kỳ' },
          { icon: '💵', label: 'Hoa hồng', value: totalCommission >= 1000000 ? (totalCommission/1000000).toFixed(1)+'M' : totalCommission.toLocaleString()+'đ', sub: `chờ: ${pendingCommission.toLocaleString()}đ` },
          { icon: '✅', label: 'Đã thanh toán', value: paidCommission >= 1000000 ? (paidCommission/1000000).toFixed(1)+'M' : paidCommission.toLocaleString()+'đ', sub: 'hoa hồng nhận' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-[#EDD9C0] p-4 shadow-sm">
            <p className="text-[10px] text-muted-foreground mb-1">{s.icon} {s.label}</p>
            <p className="text-xl font-bold text-[#3D1C02] leading-tight">{s.value}</p>
            <p className="text-[10px] text-muted-foreground mt-1">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Withdrawal */}
      <div className="bg-white rounded-2xl border border-[#EDD9C0] p-4 mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">Có thể rút</p>
          <p className="text-xl font-bold" style={{ color: '#2E9E9A' }}>{pendingCommission.toLocaleString()}đ</p>
        </div>
        <Button
          onClick={() => setShowWithdraw(true)}
          disabled={pendingCommission < 100000}
          size="sm"
          className="rounded-xl text-xs font-semibold"
          style={{ background: '#3D1C02', color: '#fff' }}
        >
          💳 Rút tiền
        </Button>
      </div>

      {/* Orders list */}
      <div className="bg-white rounded-2xl border border-[#EDD9C0] p-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm text-[#3D1C02]">Lịch sử đơn hàng</h3>
          <span className="text-xs text-muted-foreground">10 gần nhất</span>
        </div>
        {affOrders.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-3xl mb-2">🍫</p>
            <p className="text-sm font-semibold">Chưa có đơn hàng</p>
            <Button onClick={shareCode} className="mt-3 rounded-xl text-xs h-8" style={{ background: '#C47A2B', color: '#fff' }}>
              <Share2 className="w-3.5 h-3.5 mr-1" /> Chia sẻ mã
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {affOrders.slice(0, 10).map(o => (
              <div key={o.id} className="flex items-center justify-between py-2 border-b border-[#F0E4D0] last:border-0">
                <div>
                  <p className="text-sm font-semibold">#{o.order_code}</p>
                  <p className="text-xs text-muted-foreground">{format(new Date(o.created_date), 'dd/MM/yyyy')} · {o.order_value.toLocaleString()}đ</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold" style={{ color: '#2E9E9A' }}>+{o.commission_amount.toLocaleString()}đ</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${o.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    {o.status === 'paid' ? 'Đã TT' : 'Chờ TT'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Withdrawal history */}
      {withdrawals.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#EDD9C0] p-4">
          <h3 className="font-semibold text-sm mb-3 text-[#3D1C02]">Lịch sử rút tiền</h3>
          <div className="space-y-2">
            {withdrawals.map(w => (
              <div key={w.id} className="flex items-center justify-between py-2 border-b border-[#F0E4D0] last:border-0">
                <div>
                  <p className="text-sm font-semibold">{w.amount.toLocaleString()}đ</p>
                  <p className="text-xs text-muted-foreground">{w.bank_name} — {w.account_number}</p>
                  <p className="text-xs text-muted-foreground">{format(new Date(w.created_date), 'dd/MM/yyyy')}</p>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${w.status === 'paid' ? 'bg-green-100 text-green-700' : w.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                  {w.status === 'paid' ? 'Đã TT' : w.status === 'rejected' ? 'Từ chối' : 'Chờ duyệt'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <WithdrawDialog open={showWithdraw} onClose={() => setShowWithdraw(false)} affiliate={affiliate} maxAmount={pendingCommission} onSuccess={refetchWithdrawals} />
    </div>
  );
}