import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Star, Pencil, Trash2, Check } from 'lucide-react';
import { toast } from 'sonner';

/**
 * AddressPicker — reusable for both regular checkout and gift order.
 * Props:
 *   userId: string
 *   value: { name, phone, address }
 *   onChange: (address) => void
 *   labelPrefix: string  — e.g. "Địa chỉ đã lưu" | "Địa chỉ người nhận đã dùng trước đây"
 */
export default function AddressPicker({ userId, value, onChange, labelPrefix = 'Địa chỉ đã lưu' }) {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [saveNew, setSaveNew] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', address: '' });

  const { data: saved = [] } = useQuery({
    queryKey: ['saved-addresses', userId],
    queryFn: () => base44.entities.SavedAddress.filter({ user_id: userId }),
    enabled: !!userId,
  });

  const refetch = () => qc.invalidateQueries({ queryKey: ['saved-addresses', userId] });

  const selectAddress = (addr) => {
    onChange({ name: addr.name, phone: addr.phone, address: addr.address });
  };

  const setDefault = async (addr) => {
    await Promise.all(saved.map(a => base44.entities.SavedAddress.update(a.id, { is_default: a.id === addr.id })));
    refetch();
    toast.success('Đã đặt làm mặc định');
  };

  const deleteAddr = async (id) => {
    await base44.entities.SavedAddress.delete(id);
    refetch();
    toast.success('Đã xóa địa chỉ');
  };

  const startEdit = (addr) => {
    setForm({ name: addr.name, phone: addr.phone, address: addr.address });
    setEditingId(addr.id);
    setShowForm(true);
  };

  const startNew = () => {
    setForm({ name: value?.name || '', phone: value?.phone || '', address: value?.address || '' });
    setEditingId(null);
    setShowForm(true);
  };

  const handleSaveForm = async () => {
    if (!form.name || !form.phone || !form.address) { toast.error('Vui lòng điền đủ thông tin'); return; }
    if (editingId) {
      await base44.entities.SavedAddress.update(editingId, { name: form.name, phone: form.phone, address: form.address });
      toast.success('Đã cập nhật địa chỉ');
    } else {
      if (saveNew) {
        if (saved.length >= 5) { toast.error('Tối đa 5 địa chỉ'); return; }
        const isFirst = saved.length === 0;
        await base44.entities.SavedAddress.create({ user_id: userId, name: form.name, phone: form.phone, address: form.address, is_default: isFirst });
      }
      onChange({ name: form.name, phone: form.phone, address: form.address });
    }
    refetch();
    setShowForm(false);
    setEditingId(null);
  };

  const isSelected = (addr) => addr.name === value?.name && addr.phone === value?.phone && addr.address === value?.address;

  if (showForm) {
    return (
      <div className="space-y-3">
        <button onClick={() => { setShowForm(false); setEditingId(null); }} className="text-xs text-secondary font-semibold">← Quay lại danh sách</button>
        <div>
          <label className="text-xs font-semibold mb-1 block">Tên người nhận *</label>
          <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Nguyễn Văn A" className="rounded-xl" />
        </div>
        <div>
          <label className="text-xs font-semibold mb-1 block">Số điện thoại *</label>
          <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="09xx xxx xxx" className="rounded-xl" />
        </div>
        <div>
          <label className="text-xs font-semibold mb-1 block">Địa chỉ đầy đủ *</label>
          <Textarea value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Số nhà, đường, phường, quận, TP..." className="rounded-xl h-20 resize-none" />
        </div>
        {!editingId && (
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <button
              type="button"
              onClick={() => setSaveNew(!saveNew)}
              className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${saveNew ? 'bg-[#3D1C02] border-[#3D1C02]' : 'border-border'}`}
            >
              {saveNew && <Check className="w-2.5 h-2.5 text-white" />}
            </button>
            Lưu địa chỉ này để dùng lại
          </label>
        )}
        <Button onClick={handleSaveForm} className="w-full rounded-xl" style={{ background: '#3D1C02' }}>
          {editingId ? 'Cập nhật địa chỉ' : 'Xác nhận địa chỉ này'}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {saved.length > 0 && (
        <p className="text-xs font-semibold text-muted-foreground mb-2">{labelPrefix}</p>
      )}
      {saved.map(addr => (
        <div
          key={addr.id}
          onClick={() => selectAddress(addr)}
          className={`rounded-xl border p-3 cursor-pointer transition-colors ${isSelected(addr) ? 'border-[#C47A2B] bg-[#FFF8ED]' : 'border-border bg-card hover:bg-muted/50'}`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-sm">{addr.name}</span>
                <span className="text-xs text-muted-foreground">{addr.phone}</span>
                {addr.is_default && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: '#FEF3C7', color: '#92400E' }}>Mặc định</span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{addr.address}</p>
            </div>
            <div className="flex gap-1 shrink-0" onClick={e => e.stopPropagation()}>
              {!addr.is_default && (
                <button onClick={() => setDefault(addr)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-muted" title="Đặt mặc định">
                  <Star className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              )}
              <button onClick={() => startEdit(addr)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-muted">
                <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
              <button onClick={() => deleteAddr(addr.id)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-muted">
                <Trash2 className="w-3.5 h-3.5 text-destructive" />
              </button>
            </div>
          </div>
          {isSelected(addr) && (
            <div className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-[#C47A2B]">
              <Check className="w-3 h-3" /> Đang chọn
            </div>
          )}
        </div>
      ))}
      <button
        onClick={startNew}
        className="w-full flex items-center justify-center gap-2 border border-dashed border-border rounded-xl py-2.5 text-sm text-muted-foreground hover:bg-muted/50 transition-colors"
      >
        <Plus className="w-4 h-4" />
        {saved.length === 0 ? 'Nhập địa chỉ giao hàng' : 'Thêm địa chỉ mới'}
      </button>
    </div>
  );
}