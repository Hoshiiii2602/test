import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { MapPin, Clock, Phone, Pencil, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';

const EMPTY_FORM = { name: '', address: '', phone: '', hours: '', description: '', latitude: '', longitude: '', image_url: '', is_active: true };

export default function StoreManager({ stores, onRefresh }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingStore, setEditingStore] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const openAdd = () => { setEditingStore(null); setForm(EMPTY_FORM); setFormOpen(true); };
  const openEdit = (s) => {
    setEditingStore(s);
    setForm({ name: s.name || '', address: s.address || '', phone: s.phone || '', hours: s.hours || '', description: s.description || '', latitude: s.latitude || '', longitude: s.longitude || '', image_url: s.image_url || '', is_active: s.is_active !== false });
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.address) { toast.error('Vui lòng nhập tên và địa chỉ'); return; }
    setSaving(true);
    const data = {
      ...form,
      latitude: form.latitude ? parseFloat(form.latitude) : null,
      longitude: form.longitude ? parseFloat(form.longitude) : null,
    };
    if (editingStore) {
      await base44.entities.StoreLocation.update(editingStore.id, data);
      toast.success('Đã cập nhật cửa hàng!');
    } else {
      await base44.entities.StoreLocation.create(data);
      toast.success('Đã thêm cửa hàng mới!');
    }
    setSaving(false);
    setFormOpen(false);
    onRefresh();
  };

  const handleDelete = async () => {
    setDeleting(true);
    await base44.entities.StoreLocation.delete(deleteTarget.id);
    toast.success('Đã xóa cửa hàng');
    setDeleteTarget(null);
    setDeleting(false);
    onRefresh();
  };

  return (
    <div>
      <Button onClick={openAdd} className="w-full h-11 rounded-xl font-semibold mb-4" style={{ background: '#E8B84B', color: '#3D1C02' }}>
        <Plus className="w-4 h-4 mr-2" /> Thêm cửa hàng mới
      </Button>

      {stores.length === 0 && (
        <p className="text-center text-muted-foreground text-sm py-8">Chưa có cửa hàng nào. Thêm chi nhánh đầu tiên!</p>
      )}

      <div className="space-y-3">
        {stores.map(s => (
          <div key={s.id} className="bg-card rounded-xl border border-border p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-semibold text-sm">{s.name}</p>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${s.is_active !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                    {s.is_active !== false ? 'Đang mở' : 'Tạm đóng'}
                  </span>
                </div>
                <div className="space-y-0.5 text-xs text-muted-foreground">
                  <div className="flex items-start gap-1"><MapPin className="w-3 h-3 mt-0.5 shrink-0" />{s.address}</div>
                  {s.hours && <div className="flex items-center gap-1"><Clock className="w-3 h-3 shrink-0" />{s.hours}</div>}
                  {s.phone && <div className="flex items-center gap-1"><Phone className="w-3 h-3 shrink-0" />{s.phone}</div>}
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button size="sm" variant="outline" className="h-8 w-8 p-0 rounded-lg" onClick={() => openEdit(s)}><Pencil className="w-3.5 h-3.5" /></Button>
                <Button size="sm" variant="outline" className="h-8 w-8 p-0 rounded-lg text-red-500 border-red-200" onClick={() => setDeleteTarget(s)}><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-sm rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">{editingStore ? 'Sửa cửa hàng' : 'Thêm cửa hàng mới'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <div>
              <label className="text-xs font-semibold mb-1 block text-[#3D1C02]">Tên chi nhánh *</label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="rounded-xl" placeholder="Saynama – Quận 1" />
            </div>
            <div>
              <label className="text-xs font-semibold mb-1 block text-[#3D1C02]">Địa chỉ đầy đủ *</label>
              <Input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className="rounded-xl" placeholder="123 Đường ABC, Quận X, TP. HCM" />
            </div>
            <div>
              <label className="text-xs font-semibold mb-1 block text-[#3D1C02]">Số điện thoại</label>
              <Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="rounded-xl" placeholder="028 1234 5678" />
            </div>
            <div>
              <label className="text-xs font-semibold mb-1 block text-[#3D1C02]">Giờ mở cửa</label>
              <Input value={form.hours} onChange={e => setForm({ ...form, hours: e.target.value })} className="rounded-xl" placeholder="T2–CN: 8:00 – 22:00" />
            </div>
            <div>
              <label className="text-xs font-semibold mb-1 block text-[#3D1C02]">Mô tả ngắn</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full border border-input rounded-xl px-3 py-2 text-sm resize-none" rows={2} placeholder="Mô tả tùy chọn..." />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-semibold mb-1 block text-[#3D1C02]">Latitude</label>
                <Input type="number" value={form.latitude} onChange={e => setForm({ ...form, latitude: e.target.value })} className="rounded-xl" placeholder="10.7769" />
              </div>
              <div>
                <label className="text-xs font-semibold mb-1 block text-[#3D1C02]">Longitude</label>
                <Input type="number" value={form.longitude} onChange={e => setForm({ ...form, longitude: e.target.value })} className="rounded-xl" placeholder="106.7009" />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold mb-1 block text-[#3D1C02]">URL ảnh cửa hàng</label>
              <Input value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} className="rounded-xl" placeholder="https://..." />
              {form.image_url && <img src={form.image_url} alt="" className="mt-2 w-full h-28 object-cover rounded-xl" />}
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border px-4 py-3">
              <span className="text-sm font-medium">Đang hoạt động</span>
              <Switch checked={form.is_active} onCheckedChange={v => setForm({ ...form, is_active: v })} />
            </div>
          </div>
          <DialogFooter className="mt-4 flex gap-2">
            <Button variant="outline" onClick={() => setFormOpen(false)} className="flex-1 rounded-xl">Hủy</Button>
            <Button onClick={handleSave} disabled={saving} className="flex-1 rounded-xl" style={{ background: '#3D1C02', color: '#E8B84B' }}>
              {saving ? 'Đang lưu...' : 'Lưu'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-red-600">Xóa cửa hàng</DialogTitle>
          </DialogHeader>
          <p className="text-sm mt-2">Bạn có chắc muốn xóa cửa hàng <span className="font-bold">{deleteTarget?.name}</span>?</p>
          <DialogFooter className="flex gap-2 mt-4">
            <Button variant="outline" onClick={() => setDeleteTarget(null)} className="flex-1 rounded-xl">Hủy</Button>
            <Button onClick={handleDelete} disabled={deleting} className="flex-1 rounded-xl bg-red-600 hover:bg-red-700 text-white">
              {deleting ? 'Đang xóa...' : 'Xóa'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}