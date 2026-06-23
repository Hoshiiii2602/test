import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ProductGroupManager({ open, onClose }) {
  const queryClient = useQueryClient();
  const [editGroup, setEditGroup] = useState(null);
  const [newName, setNewName] = useState('');
  const [saving, setSaving] = useState(false);

  const { data: groups = [], refetch } = useQuery({
    queryKey: ['product-groups'],
    queryFn: () => base44.entities.ProductGroup.list('sort_order'),
    enabled: open,
  });

  const { data: allProducts = [] } = useQuery({
    queryKey: ['all-products-groups'],
    queryFn: () => base44.entities.Product.list(),
    enabled: open,
  });

  const handleSave = async () => {
    if (!newName.trim()) { toast.error('Nhập tên nhóm'); return; }
    setSaving(true);
    if (editGroup) {
      await base44.entities.ProductGroup.update(editGroup.id, { name: newName.trim() });
      toast.success('Đã cập nhật nhóm');
    } else {
      await base44.entities.ProductGroup.create({ name: newName.trim(), sort_order: groups.length });
      toast.success('Đã thêm nhóm');
    }
    setEditGroup(null);
    setNewName('');
    setSaving(false);
    refetch();
    queryClient.invalidateQueries(['product-groups']);
  };

  const handleDelete = async (group) => {
    const hasProducts = allProducts.some(p => p.category === group.name);
    if (hasProducts) { toast.error('Không thể xóa — có sản phẩm đang dùng nhóm này'); return; }
    await base44.entities.ProductGroup.delete(group.id);
    toast.success('Đã xóa nhóm');
    refetch();
    queryClient.invalidateQueries(['product-groups']);
  };

  const startEdit = (group) => {
    setEditGroup(group);
    setNewName(group.name);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading">Quản lý nhóm sản phẩm</DialogTitle>
        </DialogHeader>
        <div className="space-y-2 mt-2">
          {groups.map(g => (
            <div key={g.id} className="flex items-center gap-2 bg-muted rounded-xl px-3 py-2">
              <span className="flex-1 text-sm font-medium">{g.name}</span>
              <Button size="icon" variant="ghost" className="w-7 h-7" onClick={() => startEdit(g)}>
                <Pencil className="w-3.5 h-3.5" />
              </Button>
              <Button size="icon" variant="ghost" className="w-7 h-7 text-destructive" onClick={() => handleDelete(g)}>
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}

          {/* Add / edit form */}
          <div className="pt-2 space-y-2">
            <p className="text-xs font-semibold text-muted-foreground">{editGroup ? `Sửa: ${editGroup.name}` : 'Thêm nhóm mới'}</p>
            <div className="flex gap-2">
              <Input
                placeholder="Tên nhóm + emoji, vd: Mochi 🍡"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                className="rounded-xl flex-1"
              />
              <Button onClick={handleSave} disabled={saving} className="rounded-xl" style={{ background: '#3D1C02' }}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {editGroup && (
              <button onClick={() => { setEditGroup(null); setNewName(''); }} className="text-xs text-muted-foreground underline">
                Hủy sửa
              </button>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="w-full rounded-xl">Đóng</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}