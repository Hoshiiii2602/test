import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Plus, Trash2, Tag } from 'lucide-react';
import EmptyState from '@/components/shared/EmptyState';
import { format } from 'date-fns';

const EMPTY = { code: '', discount_type: 'percent', discount_value: '', expires_at: '', usage_limit: 0, is_active: true };

export default function DiscountCodeManager({ codes, onRefresh }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const openNew = () => { setForm(EMPTY); setEditing(null); setOpen(true); };
  const openEdit = (c) => { setForm({ ...c, expires_at: c.expires_at?.slice(0, 10) || '' }); setEditing(c.id); setOpen(true); };

  const handleSave = async () => {
    if (!form.code || !form.discount_value || !form.expires_at) return;
    setSaving(true);
    const data = { ...form, code: form.code.toUpperCase(), discount_value: Number(form.discount_value), usage_limit: Number(form.usage_limit) || 0 };
    if (editing) await base44.entities.DiscountCode.update(editing, data);
    else await base44.entities.DiscountCode.create(data);
    onRefresh();
    setOpen(false);
    setSaving(false);
  };

  const handleDelete = async (id) => {
    await base44.entities.DiscountCode.delete(id);
    onRefresh();
  };

  return (
    <div className="space-y-3">
      <Button onClick={openNew} className="w-full rounded-xl bg-primary hover:bg-primary/90 h-10">
        <Plus className="w-4 h-4 mr-2" /> Tạo mã giảm giá
      </Button>

      {codes.length === 0 ? (
        <EmptyState icon={Tag} title="Chưa có mã giảm giá" description="Tạo mã để khách hàng sử dụng khi đặt hàng" />
      ) : (
        codes.map(c => (
          <div key={c.id} className="bg-card rounded-xl border border-border p-4 flex items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-sm font-mono tracking-wider text-primary">{c.code}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${c.is_active ? 'bg-green-100 text-green-700' : 'bg-muted text-muted-foreground'}`}>
                  {c.is_active ? 'Đang hoạt động' : 'Tắt'}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Giảm {c.discount_type === 'percent' ? `${c.discount_value}%` : `${Number(c.discount_value).toLocaleString()}đ`}
                {' · '}HH: {c.expires_at ? format(new Date(c.expires_at), 'dd/MM/yyyy') : '—'}
                {' · '}Đã dùng: {c.usage_count || 0}{c.usage_limit ? `/${c.usage_limit}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button size="sm" variant="outline" onClick={() => openEdit(c)} className="h-8 rounded-lg text-xs">Sửa</Button>
              <Button size="icon" variant="ghost" onClick={() => handleDelete(c.id)} className="h-8 w-8 text-destructive hover:text-destructive">
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ))
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading">{editing ? 'Sửa mã giảm giá' : 'Tạo mã giảm giá'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium mb-1 block">Mã giảm giá *</label>
              <Input
                placeholder="VD: SAYNAMA20"
                value={form.code}
                onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                className="rounded-xl uppercase font-mono tracking-wider"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium mb-1 block">Loại giảm giá *</label>
                <Select value={form.discount_type} onValueChange={v => setForm(f => ({ ...f, discount_type: v }))}>
                  <SelectTrigger className="rounded-xl h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percent">Phần trăm (%)</SelectItem>
                    <SelectItem value="fixed">Số tiền (đ)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block">Giá trị *</label>
                <Input
                  type="number"
                  placeholder={form.discount_type === 'percent' ? '20' : '50000'}
                  value={form.discount_value}
                  onChange={e => setForm(f => ({ ...f, discount_value: e.target.value }))}
                  className="rounded-xl"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium mb-1 block">Ngày hết hạn *</label>
                <Input
                  type="date"
                  value={form.expires_at}
                  onChange={e => setForm(f => ({ ...f, expires_at: e.target.value }))}
                  className="rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block">Giới hạn dùng</label>
                <Input
                  type="number"
                  placeholder="0 = không giới hạn"
                  value={form.usage_limit}
                  onChange={e => setForm(f => ({ ...f, usage_limit: e.target.value }))}
                  className="rounded-xl"
                />
              </div>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-sm font-medium">Đang hoạt động</span>
              <Switch checked={form.is_active} onCheckedChange={v => setForm(f => ({ ...f, is_active: v }))} />
            </div>
            <Button onClick={handleSave} disabled={saving} className="w-full rounded-xl bg-primary hover:bg-primary/90 h-10">
              {saving ? 'Đang lưu...' : 'Lưu mã'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}