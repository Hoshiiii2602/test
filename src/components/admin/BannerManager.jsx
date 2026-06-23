import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, Pencil, Trash2, Image } from 'lucide-react';
import { toast } from 'sonner';

const emptyForm = { title: '', image_url: '', label: '', label_color: '#C47A2B', link_event_id: '', sort_order: '0', is_active: true };

export default function BannerManager({ banners, onRefresh }) {
  const [isOpen, setIsOpen] = useState(false);
  const [editBanner, setEditBanner] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const openNew = () => { setForm(emptyForm); setEditBanner(null); setIsOpen(true); };
  const openEdit = (b) => {
    setForm({ title: b.title, image_url: b.image_url || '', label: b.label || '', label_color: b.label_color || '#C47A2B', link_event_id: b.link_event_id || '', sort_order: b.sort_order?.toString() || '0', is_active: b.is_active !== false });
    setEditBanner(b);
    setIsOpen(true);
  };

  const handleSave = async () => {
    if (!form.title) { toast.error('Nhập tiêu đề'); return; }
    setIsSaving(true);
    const data = { ...form, sort_order: parseInt(form.sort_order) || 0 };
    if (editBanner) await base44.entities.Banner.update(editBanner.id, data);
    else await base44.entities.Banner.create(data);
    toast.success(editBanner ? 'Đã cập nhật' : 'Đã thêm banner');
    setIsOpen(false);
    setIsSaving(false);
    onRefresh();
  };

  const handleDelete = async (id) => {
    await base44.entities.Banner.delete(id);
    toast.success('Đã xóa');
    onRefresh();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-semibold">Banner ({banners.length}/5)</h3>
        <Button size="sm" onClick={openNew} disabled={banners.length >= 5} className="rounded-xl bg-secondary hover:bg-secondary/90"><Plus className="w-4 h-4 mr-1" /> Thêm</Button>
      </div>
      <div className="space-y-2">
        {banners.map((b) => (
          <div key={b.id} className="bg-card rounded-xl border border-border p-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-muted">
              {b.image_url ? <img src={b.image_url} alt={b.title} className="w-full h-full object-cover" /> : <Image className="w-full h-full p-2 text-muted-foreground" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">{b.title}</p>
              <div className="flex items-center gap-1 mt-0.5">
                {b.label && <span className="text-[10px] font-bold text-white px-1.5 py-0.5 rounded-full" style={{ backgroundColor: b.label_color }}>{b.label}</span>}
                {!b.is_active && <span className="text-[10px] text-muted-foreground">· Ẩn</span>}
              </div>
            </div>
            <div className="flex gap-1 shrink-0">
              <Button size="icon" variant="ghost" onClick={() => openEdit(b)} className="w-7 h-7"><Pencil className="w-3.5 h-3.5" /></Button>
              <Button size="icon" variant="ghost" onClick={() => handleDelete(b.id)} className="w-7 h-7 text-destructive"><Trash2 className="w-3.5 h-3.5" /></Button>
            </div>
          </div>
        ))}
      </div>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader><DialogTitle className="font-heading">{editBanner ? 'Sửa banner' : 'Thêm banner'}</DialogTitle></DialogHeader>
          <div className="space-y-3 mt-2">
            <Input placeholder="Tiêu đề banner" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl" />
            <Input placeholder="URL hình ảnh" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="rounded-xl" />
            <Input placeholder="Nhãn (vd: Sự kiện, Ưu đãi, Mới)" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="rounded-xl" />
            <div className="flex items-center gap-3">
              <label className="text-sm flex-1">Màu nhãn</label>
              <input type="color" value={form.label_color} onChange={(e) => setForm({ ...form, label_color: e.target.value })} className="w-10 h-8 rounded cursor-pointer" />
            </div>
            <Input placeholder="ID sự kiện liên kết (tùy chọn)" value={form.link_event_id} onChange={(e) => setForm({ ...form, link_event_id: e.target.value })} className="rounded-xl" />
            <Input type="number" placeholder="Thứ tự hiển thị (0 = đầu tiên)" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} className="rounded-xl" />
            <div className="flex items-center justify-between"><span className="text-sm">Hiển thị</span><Switch checked={form.is_active} onCheckedChange={(v) => setForm({ ...form, is_active: v })} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)} className="rounded-xl">Hủy</Button>
            <Button onClick={handleSave} disabled={isSaving} className="rounded-xl bg-secondary hover:bg-secondary/90">{isSaving ? 'Đang lưu...' : 'Lưu'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}