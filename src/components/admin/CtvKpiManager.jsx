import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';

const MONTHS = ['Tháng 1','Tháng 2','Tháng 3','Tháng 4','Tháng 5','Tháng 6','Tháng 7','Tháng 8','Tháng 9','Tháng 10','Tháng 11','Tháng 12'];

export default function CtvKpiManager({ affiliates, kpis, onRefresh }) {
  const { data: me } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  const now = new Date();
  const [kpiDialog, setKpiDialog] = useState(null); // { affiliate }
  const [form, setForm] = useState({ month: now.getMonth() + 1, year: now.getFullYear(), target_orders: '', target_revenue: '', target_commission: '', notes: '' });
  const [saving, setSaving] = useState(false);

  const openKpi = (aff) => {
    const existing = kpis.find(k => k.ctv_user_id === aff.user_id && k.month === now.getMonth() + 1 && k.year === now.getFullYear());
    setForm({
      month: existing?.month || now.getMonth() + 1,
      year: existing?.year || now.getFullYear(),
      target_orders: existing?.target_orders || '',
      target_revenue: existing?.target_revenue || '',
      target_commission: existing?.target_commission || '',
      notes: existing?.notes || '',
      existingId: existing?.id,
    });
    setKpiDialog(aff);
  };

  const handleSave = async () => {
    if (!kpiDialog) return;
    setSaving(true);
    const data = {
      ctv_user_id: kpiDialog.user_id,
      ctv_name: kpiDialog.user_name,
      ctv_code: kpiDialog.code,
      month: Number(form.month),
      year: Number(form.year),
      target_orders: Number(form.target_orders) || 0,
      target_revenue: Number(form.target_revenue) || 0,
      target_commission: Number(form.target_commission) || 0,
      notes: form.notes,
      created_by: me?.email,
    };
    if (form.existingId) {
      await base44.entities.CtvKPI.update(form.existingId, data);
    } else {
      await base44.entities.CtvKPI.create(data);
    }
    toast.success('Đã lưu KPI!');
    setSaving(false);
    setKpiDialog(null);
    onRefresh();
  };

  if (affiliates.length === 0) {
    return <div className="text-center py-12 text-muted-foreground text-sm">Chưa có CTV nào được duyệt</div>;
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground mb-2">Đặt KPI hàng tháng cho từng CTV</p>
      {affiliates.map(aff => {
        const currentKpi = kpis.find(k => k.ctv_user_id === aff.user_id && k.month === now.getMonth() + 1 && k.year === now.getFullYear());
        return (
          <div key={aff.id} className="bg-card rounded-2xl border border-border p-4 flex items-center justify-between">
            <div>
              <p className="font-semibold text-sm">{aff.user_name}</p>
              <p className="text-xs text-muted-foreground">{aff.code}</p>
              {currentKpi ? (
                <p className="text-xs text-green-600 mt-0.5">✓ KPI tháng {now.getMonth()+1}: {currentKpi.target_orders} đơn · {Number(currentKpi.target_revenue).toLocaleString()}đ</p>
              ) : (
                <p className="text-xs text-amber-600 mt-0.5">⚠️ Chưa có KPI tháng này</p>
              )}
            </div>
            <Button size="sm" onClick={() => openKpi(aff)} className="rounded-xl text-xs" style={{ background: '#3D1C02', color: '#E8B84B' }}>
              🎯 Đặt KPI
            </Button>
          </div>
        );
      })}

      <Dialog open={!!kpiDialog} onOpenChange={() => setKpiDialog(null)}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading">🎯 Đặt KPI — {kpiDialog?.user_name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-medium mb-1 block">Tháng</label>
                <select className="w-full rounded-xl border border-input px-3 py-2 text-sm bg-background" value={form.month} onChange={e => setForm({...form, month: e.target.value})}>
                  {MONTHS.map((m, i) => <option key={i} value={i+1}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block">Năm</label>
                <Input type="number" value={form.year} onChange={e => setForm({...form, year: e.target.value})} className="rounded-xl" />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium mb-1 block">Số đơn hàng tối thiểu</label>
              <Input type="number" placeholder="VD: 25" value={form.target_orders} onChange={e => setForm({...form, target_orders: e.target.value})} className="rounded-xl" />
            </div>
            <div>
              <label className="text-xs font-medium mb-1 block">Doanh thu tối thiểu (VNĐ)</label>
              <Input type="number" placeholder="VD: 10000000" value={form.target_revenue} onChange={e => setForm({...form, target_revenue: e.target.value})} className="rounded-xl" />
            </div>
            <div>
              <label className="text-xs font-medium mb-1 block">Hoa hồng mục tiêu (VNĐ)</label>
              <Input type="number" placeholder="VD: 1000000" value={form.target_commission} onChange={e => setForm({...form, target_commission: e.target.value})} className="rounded-xl" />
            </div>
            <div>
              <label className="text-xs font-medium mb-1 block">Ghi chú</label>
              <Input placeholder="Tùy chọn" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="rounded-xl" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setKpiDialog(null)} className="rounded-xl flex-1">Hủy</Button>
            <Button onClick={handleSave} disabled={saving} className="rounded-xl flex-1" style={{ background: '#3D1C02', color: '#E8B84B' }}>
              {saving ? 'Đang lưu...' : 'Lưu KPI'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}