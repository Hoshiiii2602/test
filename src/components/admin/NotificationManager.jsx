import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, Trash2, Bell } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function NotificationManager({ notifications, onRefresh }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', image_url: '', link_event_id: '' });

  const handleSave = async () => {
    if (!form.title || !form.content) { toast.error('Nhập tiêu đề và nội dung'); return; }
    setIsSaving(true);
    await base44.entities.Notification.create({ ...form, is_read_by: [] });
    toast.success('Đã gửi thông báo');
    setIsOpen(false);
    setIsSaving(false);
    setForm({ title: '', content: '', image_url: '', link_event_id: '' });
    onRefresh();
  };

  const handleDelete = async (id) => {
    await base44.entities.Notification.delete(id);
    toast.success('Đã xóa thông báo');
    onRefresh();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-semibold">Thông báo ({notifications.length})</h3>
        <Button size="sm" onClick={() => setIsOpen(true)} className="rounded-xl bg-secondary hover:bg-secondary/90">
          <Plus className="w-4 h-4 mr-1" /> Thêm
        </Button>
      </div>

      <div className="space-y-2">
        {notifications.map((n) => (
          <div key={n.id} className="bg-card rounded-xl border border-border p-3 flex items-start gap-3">
            <Bell className="w-4 h-4 text-secondary mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">{n.title}</p>
              <p className="text-xs text-muted-foreground truncate">{n.content}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{format(new Date(n.created_date), 'dd/MM/yyyy HH:mm')}</p>
            </div>
            <Button size="icon" variant="ghost" onClick={() => handleDelete(n.id)} className="w-7 h-7 text-destructive shrink-0">
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        ))}
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader><DialogTitle className="font-heading">Gửi thông báo mới</DialogTitle></DialogHeader>
          <div className="space-y-3 mt-2">
            <Input placeholder="Tiêu đề" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl" />
            <Input placeholder="Nội dung" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="rounded-xl" />
            <Input placeholder="URL hình ảnh (tùy chọn)" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="rounded-xl" />
            <Input placeholder="ID sự kiện liên kết (tùy chọn)" value={form.link_event_id} onChange={(e) => setForm({ ...form, link_event_id: e.target.value })} className="rounded-xl" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)} className="rounded-xl">Hủy</Button>
            <Button onClick={handleSave} disabled={isSaving} className="rounded-xl bg-secondary hover:bg-secondary/90">{isSaving ? 'Đang gửi...' : 'Gửi'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}