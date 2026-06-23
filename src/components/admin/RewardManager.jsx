import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, Pencil, Trash2, Gift } from 'lucide-react';
import { toast } from 'sonner';

export default function RewardManager({ rewards, onRefresh }) {
  const [editReward, setEditReward] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    name: '', points_required: '', quantity: '', description: '', is_active: true,
  });

  const openNew = () => {
    setForm({ name: '', points_required: '', quantity: '', description: '', is_active: true });
    setEditReward(null);
    setIsOpen(true);
  };

  const openEdit = (reward) => {
    setForm({
      name: reward.name,
      points_required: reward.points_required?.toString() || '',
      quantity: reward.quantity?.toString() || '',
      description: reward.description || '',
      is_active: reward.is_active !== false,
    });
    setEditReward(reward);
    setIsOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.points_required) {
      toast.error('Vui lòng nhập tên và số điểm');
      return;
    }
    setIsSaving(true);

    const data = {
      name: form.name,
      points_required: parseInt(form.points_required),
      quantity: form.quantity ? parseInt(form.quantity) : null,
      description: form.description,
      is_active: form.is_active,
    };

    if (editReward) {
      await base44.entities.Reward.update(editReward.id, data);
      toast.success('Đã cập nhật phần thưởng');
    } else {
      await base44.entities.Reward.create(data);
      toast.success('Đã thêm phần thưởng mới');
    }

    setIsOpen(false);
    setIsSaving(false);
    onRefresh();
  };

  const handleDelete = async (reward) => {
    await base44.entities.Reward.delete(reward.id);
    toast.success('Đã xóa phần thưởng');
    onRefresh();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-semibold">Phần thưởng ({rewards.length})</h3>
        <Button size="sm" onClick={openNew} className="rounded-xl bg-secondary hover:bg-secondary/90">
          <Plus className="w-4 h-4 mr-1" /> Thêm
        </Button>
      </div>

      <div className="space-y-2">
        {rewards.map((reward) => (
          <div key={reward.id} className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center shrink-0">
              <Gift className="w-5 h-5 text-secondary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">{reward.name}</p>
              <p className="text-xs text-muted-foreground">
                {reward.points_required} điểm
                {reward.quantity !== null && reward.quantity !== undefined && ` · SL: ${reward.quantity}`}
                {!reward.is_active && ' · Tạm ẩn'}
              </p>
            </div>
            <div className="flex gap-1 shrink-0">
              <Button size="icon" variant="ghost" onClick={() => openEdit(reward)} className="w-8 h-8">
                <Pencil className="w-3.5 h-3.5" />
              </Button>
              <Button size="icon" variant="ghost" onClick={() => handleDelete(reward)} className="w-8 h-8 text-destructive">
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading">
              {editReward ? 'Sửa phần thưởng' : 'Thêm phần thưởng'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <Input
              placeholder="Tên phần thưởng"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-xl"
            />
            <Input
              type="number"
              placeholder="Số điểm cần đổi"
              value={form.points_required}
              onChange={(e) => setForm({ ...form, points_required: e.target.value })}
              className="rounded-xl"
            />
            <Input
              type="number"
              placeholder="Số lượng (để trống = không giới hạn)"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              className="rounded-xl"
            />
            <Input
              placeholder="Mô tả (tùy chọn)"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="rounded-xl"
            />
            <div className="flex items-center justify-between">
              <span className="text-sm">Đang hoạt động</span>
              <Switch
                checked={form.is_active}
                onCheckedChange={(v) => setForm({ ...form, is_active: v })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)} className="rounded-xl">Hủy</Button>
            <Button onClick={handleSave} disabled={isSaving} className="rounded-xl bg-secondary hover:bg-secondary/90">
              {isSaving ? 'Đang lưu...' : 'Lưu'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}