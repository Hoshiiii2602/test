import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { MapPin, Plus, Star, Pencil, Trash2, X, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';

export default function SavedAddressManager({ userId }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', address: '' });
  const [saving, setSaving] = useState(false);

  const { data: addresses = [] } = useQuery({
    queryKey: ['saved-addresses', userId],
    queryFn: () => base44.entities.SavedAddress.filter({ user_id: userId }),
    enabled: !!userId,
  });

  const refetch = () => qc.invalidateQueries({ queryKey: ['saved-addresses', userId] });

  const openCreate = () => { setForm({ name: '', phone: '', address: '' }); setEditTarget(null); setOpen(true); };
  const openEdit = (addr) => { setForm({ name: addr.name, phone: addr.phone, address: addr.address }); setEditTarget(addr); setOpen(true); };

  const handleSave = async () => {
    if (!form.name || !form.phone || !form.address) { toast.error('Vui lòng điền đủ thông tin'); return; }
    setSaving(true);
    if (editTarget) {
      await base44.entities.SavedAddress.update(editTarget.id, { name: form.name, phone: form.phone, address: form.address });
      toast.success('Đã cập nhật địa chỉ');
    } else {
      if (addresses.length >= 5) { toast.error('Tối đa 5 địa chỉ'); setSaving(false); return; }
      const isFirst = addresses.length === 0;
      await base44.entities.SavedAddress.create({ user_id: userId, ...form, is_default: isFirst });
      toast.success('Đã thêm địa chỉ');
    }
    refetch();
    setOpen(false);
    setSaving(false);
  };

  const setDefault = async (addr) => {
    await Promise.all(addresses.map(a => base44.entities.SavedAddress.update(a.id, { is_default: a.id === addr.id })));
    refetch();
    toast.success('Đã đặt làm mặc định');
  };

  const deleteAddr = async (id) => {
    if (!confirm('Xóa địa chỉ này?')) return;
    await base44.entities.SavedAddress.delete(id);
    refetch();
    toast.success('Đã xóa');
  };

  return (
    <div className="bg-card rounded-2xl border border-border mt-5 overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-secondary" />
          <h3 className="font-heading font-semibold text-sm">Địa chỉ của tôi</h3>
        </div>
        {addresses.length < 5 && (
          <Button size="sm" variant="ghost" onClick={openCreate} className="text-secondary text-xs">
            <Plus className="w-3.5 h-3.5 mr-1" /> Thêm
          </Button>
        )}
      </div>

      {addresses.length === 0 ? (
        <div className="px-4 py-6 text-center">
          <p className="text-sm text-muted-foreground mb-3">Chưa có địa chỉ nào được lưu</p>
          <Button size="sm" variant="outline" onClick={openCreate} className="rounded-xl">
            <Plus className="w-3.5 h-3.5 mr-1" /> Thêm địa chỉ
          </Button>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {addresses.map(addr => (
            <div key={addr.id} className="px-4 py-3 flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm">{addr.name}</span>
                  <span className="text-xs text-muted-foreground">{addr.phone}</span>
                  {addr.is_default && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: '#FEF3C7', color: '#92400E' }}>Mặc định</span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{addr.address}</p>
              </div>
              <div className="flex gap-1 shrink-0">
                {!addr.is_default && (
                  <button onClick={() => setDefault(addr)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted" title="Đặt mặc định">
                    <Star className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                )}
                <button onClick={() => openEdit(addr)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted">
                  <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
                <button onClick={() => deleteAddr(addr.id)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted">
                  <Trash2 className="w-3.5 h-3.5 text-destructive" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading">{editTarget ? 'Chỉnh sửa địa chỉ' : 'Thêm địa chỉ mới'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-2">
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
          </div>
          <DialogFooter className="gap-2 mt-1">
            <Button variant="outline" onClick={() => setOpen(false)} className="flex-1 rounded-xl">Hủy</Button>
            <Button onClick={handleSave} disabled={saving} className="flex-1 rounded-xl bg-secondary hover:bg-secondary/90">
              {saving ? 'Đang lưu...' : 'Lưu'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}