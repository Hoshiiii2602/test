import React, { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import RichTextEditor from '@/components/shared/RichTextEditor';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Pencil, Trash2, Plus, Settings2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import ProductGroupManager from '@/components/admin/ProductGroupManager';
import { ImageUploadZone, uploadWithCrop } from '@/components/shared/ImageUpload';

// ─── Extra images row ─────────────────────────────────────────────────────────

function ExtraImages({ images, onChange }) {
  const [uploading, setUploading] = useState(false);

  const handle = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadWithCrop(file, 1, 1, 800, 10);
      onChange([...(images || []), url]);
    } catch (err) {
      toast.error(err.message || 'Tải ảnh thất bại');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex gap-2 flex-wrap">
      {(images || []).map((img, i) => (
        <div key={i} style={{ position: 'relative' }}>
          <img src={img} alt={`extra-${i}`} style={{ width: 76, height: 76, objectFit: 'cover', borderRadius: 8, border: '2px solid #EDD9C0' }} onError={e => e.target.style.display = 'none'} />
          <button type="button" onClick={() => { const a = [...images]; a.splice(i, 1); onChange(a); }}
            style={{ position: 'absolute', top: -6, right: -6, width: 20, height: 20, borderRadius: '50%', background: '#EF4444', color: '#fff', border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
        </div>
      ))}
      {(images || []).length < 4 && (
        <label style={{ width: 76, height: 76, borderRadius: 8, border: '2px dashed #C47A2B', background: '#FDF6EC', cursor: uploading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: uploading ? 16 : 28, color: '#C47A2B', fontWeight: 300 }}>
          {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : '+'}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={uploading} onChange={e => handle(e.target.files[0])} />
        </label>
      )}
    </div>
  );
}

// ─── Save button states ───────────────────────────────────────────────────────

function SaveButton({ state, onClick }) {
  const config = {
    idle:    { label: '💾 Lưu sản phẩm', bg: '#3D1C02', color: '#E8B84B', disabled: false },
    saving:  { label: null,              bg: '#9CA3AF', color: '#fff',     disabled: true  },
    success: { label: '✓ Đã lưu',        bg: '#22C55E', color: '#fff',     disabled: true  },
    error:   { label: '❌ Lưu thất bại', bg: '#EF4444', color: '#fff',     disabled: false },
  }[state] || {};

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={config.disabled}
      style={{ background: config.bg, color: config.color, border: 'none', borderRadius: 12, height: 40, padding: '0 20px', fontWeight: 600, fontSize: 14, cursor: config.disabled ? 'not-allowed' : 'pointer', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'background 0.2s' }}
    >
      {state === 'saving' ? (<><Loader2 className="w-4 h-4 animate-spin" /> Đang lưu...</>) : config.label}
    </button>
  );
}

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_OPTS = [
  { value: 'active', label: '🟢 Đang bán' },
  { value: 'out_of_stock', label: '🟡 Hết hàng' },
  { value: 'hidden', label: '⚫ Ẩn' },
];

const EMPTY = {
  name: '', category: '', thumbnail_url: '', image_url: '', extra_images: [],
  price: '', stock: '', description: '', ingredients: '',
  weight: '', dimensions: '', shelf_life: '', storage: '',
  status: 'active', is_active: true,
};

// ─── Main component ───────────────────────────────────────────────────────────

export default function ProductManager({ products, onRefresh, isAdmin = false }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [saveState, setSaveState] = useState('idle'); // idle | saving | success | error
  const [saveError, setSaveError] = useState('');
  const [groupManagerOpen, setGroupManagerOpen] = useState(false);
  const formRef = useRef(null);

  const { data: groups = [], refetch: refetchGroups } = useQuery({
    queryKey: ['product-groups'],
    queryFn: () => base44.entities.ProductGroup.list('sort_order'),
  });

  const openCreate = () => { setForm(EMPTY); setEditing(null); setErrors({}); setSaveState('idle'); setSaveError(''); setOpen(true); };
  const openEdit = (p) => {
    setForm({ ...EMPTY, ...p, price: String(p.price), stock: String(p.stock || ''), extra_images: p.extra_images || [], thumbnail_url: p.thumbnail_url || '' });
    setEditing(p); setErrors({}); setSaveState('idle'); setSaveError(''); setOpen(true);
  };
  const closeForm = () => setOpen(false);

  const f = (field) => (val) => {
    setForm(prev => ({ ...prev, [field]: val }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name || form.name.trim().length < 2) errs.name = 'Tên sản phẩm phải có ít nhất 2 ký tự';
    if (!form.category) errs.category = 'Vui lòng chọn danh mục';
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0) errs.price = 'Giá phải là số lớn hơn 0';
    if (!form.thumbnail_url) errs.thumbnail_url = 'Vui lòng tải ảnh thumbnail lên';
    return errs;
  };

  const handleSave = async () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      // scroll to first error
      setTimeout(() => {
        const el = formRef.current?.querySelector('[data-error="true"]');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 50);
      return;
    }

    setSaveState('saving');
    setSaveError('');

    // 15-second timeout guard
    const timeoutId = setTimeout(() => {
      setSaveState('error');
      setSaveError('Lưu quá lâu, vui lòng thử lại');
    }, 15000);

    try {
      const data = {
        ...form,
        price: Number(form.price),
        stock: form.stock ? Number(form.stock) : 999,
        is_active: form.status !== 'hidden',
      };

      if (editing) {
        await base44.entities.Product.update(editing.id, data);
      } else {
        await base44.entities.Product.create(data);
      }

      clearTimeout(timeoutId);
      setSaveState('success');
      onRefresh();
      setTimeout(() => { closeForm(); setSaveState('idle'); }, 1500);

    } catch (err) {
      clearTimeout(timeoutId);
      const msg = err?.message || 'Lỗi không xác định';
      setSaveState('error');
      setSaveError(msg);
      console.error('Save product error:', err);
      // re-enable button after 2s
      setTimeout(() => setSaveState('idle'), 2000);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Xóa sản phẩm này?')) return;
    await base44.entities.Product.delete(id);
    onRefresh();
    toast.success('Đã xóa sản phẩm');
  };

  const Field = ({ id, label, required, children }) => (
    <div data-error={!!errors[id] || undefined} ref={errors[id] ? (el => el && formRef.current?.contains(el)) : undefined}>
      <label className="text-xs font-semibold mb-1 block">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
      {children}
      {errors[id] && <p className="text-xs text-red-500 mt-1">{errors[id]}</p>}
    </div>
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-muted-foreground">{products.length} sản phẩm</p>
        <div className="flex gap-2">
          {isAdmin && (
            <Button size="sm" variant="outline" onClick={() => setGroupManagerOpen(true)} className="rounded-xl text-xs">
              <Settings2 className="w-3.5 h-3.5 mr-1" /> Quản lý nhóm
            </Button>
          )}
          <Button size="sm" onClick={openCreate} className="rounded-xl bg-secondary hover:bg-secondary/90">
            <Plus className="w-4 h-4 mr-1" /> Thêm
          </Button>
        </div>
      </div>

      {/* Product list */}
      <div className="space-y-3">
        {products.map(p => (
          <div key={p.id} className="bg-card rounded-xl border border-border p-3 flex items-center gap-3">
            <div style={{ width: 56, height: 56, borderRadius: 8, background: '#ffffff', border: '1px solid #EDE4D8', flexShrink: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {(p.thumbnail_url || p.image_url)
                ? <img src={p.thumbnail_url || p.image_url} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
                : <span style={{ fontSize: 24 }}>🍫</span>
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">{p.name}</p>
              <p className="text-xs text-secondary font-bold">{Number(p.price).toLocaleString()}đ</p>
              <p className="text-xs text-muted-foreground">{p.category || '—'} · {p.status === 'active' ? 'Đang bán' : p.status === 'out_of_stock' ? 'Hết hàng' : 'Ẩn'}</p>
            </div>
            <div className="flex gap-1">
              <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(p)}><Pencil className="w-3.5 h-3.5" /></Button>
              <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => handleDelete(p.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit dialog */}
      <Dialog open={open} onOpenChange={(v) => { if (!v && saveState !== 'saving') closeForm(); }}>
        <DialogContent className="max-w-sm rounded-2xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">{editing ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm'}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-2" ref={formRef}>

            {/* 1. Tên */}
            <div data-error={!!errors.name || undefined}>
              <label className="text-xs font-semibold mb-1 block">Tên sản phẩm<span className="text-red-500 ml-0.5">*</span></label>
              <Input placeholder="Tên sản phẩm" value={form.name} onChange={e => f('name')(e.target.value)} className={`rounded-xl ${errors.name ? 'border-red-500' : ''}`} />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>

            {/* 2. Danh mục */}
            <div data-error={!!errors.category || undefined}>
              <label className="text-xs font-semibold mb-1 block">Danh mục<span className="text-red-500 ml-0.5">*</span></label>
              <Select value={form.category} onValueChange={v => f('category')(v)}>
                <SelectTrigger className={`rounded-xl ${errors.category ? 'border-red-500' : ''}`}><SelectValue placeholder="Chọn nhóm..." /></SelectTrigger>
                <SelectContent>
                  {groups.map(g => <SelectItem key={g.id} value={g.name}>{g.name}</SelectItem>)}
                </SelectContent>
              </Select>
              {errors.category && <p className="text-xs text-red-500 mt-1">{errors.category}</p>}
            </div>

            {/* 3. Giá */}
            <div data-error={!!errors.price || undefined}>
              <label className="text-xs font-semibold mb-1 block">Giá (VNĐ)<span className="text-red-500 ml-0.5">*</span></label>
              <Input type="number" placeholder="85000" value={form.price} onChange={e => f('price')(e.target.value)} className={`rounded-xl ${errors.price ? 'border-red-500' : ''}`} />
              {errors.price && <p className="text-xs text-red-500 mt-1">{errors.price}</p>}
            </div>

            {/* 4. Trạng thái */}
            <div>
              <label className="text-xs font-semibold mb-1 block">Trạng thái</label>
              <Select value={form.status} onValueChange={v => f('status')(v)}>
                <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>{STATUS_OPTS.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>

            {/* 5. Thumbnail */}
            <div data-error={!!errors.thumbnail_url || undefined}>
              <ImageUploadZone
                value={form.thumbnail_url}
                onChange={v => f('thumbnail_url')(v || '')}
                ratioW={4} ratioH={3} outputWidth={400} maxSizeMB={10}
                label="Ảnh thumbnail (hiện trên danh sách)"
                hint="Tối đa 10MB · Tỷ lệ 4:3 (hình chữ nhật) · Nền trắng"
                noCrop
              />
              {errors.thumbnail_url && <p className="text-xs text-red-500 mt-1">{errors.thumbnail_url}</p>}
            </div>

            {/* 6. Ảnh chính */}
            <div>
              <ImageUploadZone
                value={form.image_url}
                onChange={v => f('image_url')(v || '')}
                ratioW={1} ratioH={1} outputWidth={800} maxSizeMB={10}
                label="Ảnh chính (hiện trong trang chi tiết)"
                hint="Tối đa 10MB"
              />
            </div>

            {/* 7. Ảnh phụ */}
            <div>
              <label className="text-xs font-semibold mb-2 block">🖼️ Ảnh phụ (tối đa 4)</label>
              <ExtraImages images={form.extra_images} onChange={v => f('extra_images')(v)} />
            </div>

            {/* 8. Mô tả */}
            <div>
              <label className="text-xs font-semibold mb-1 block">Mô tả sản phẩm</label>
              <RichTextEditor value={form.description} onChange={v => f('description')(v)} placeholder="Mô tả sản phẩm..." minHeight={140} />
            </div>

            {/* 9. Thành phần */}
            <div>
              <label className="text-xs font-semibold mb-1 block">Thành phần</label>
              <RichTextEditor value={form.ingredients} onChange={v => f('ingredients')(v)} placeholder="Thành phần..." minHeight={100} />
            </div>

            {/* 10. Thông số */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-semibold mb-1 block">Khối lượng</label>
                <Input placeholder="80g" value={form.weight} onChange={e => f('weight')(e.target.value)} className="rounded-xl" />
              </div>
              <div>
                <label className="text-xs font-semibold mb-1 block">Kích thước hộp</label>
                <Input placeholder="15×7×1.5cm" value={form.dimensions} onChange={e => f('dimensions')(e.target.value)} className="rounded-xl" />
              </div>
              <div>
                <label className="text-xs font-semibold mb-1 block">Hạn sử dụng</label>
                <Input placeholder="12 tháng" value={form.shelf_life} onChange={e => f('shelf_life')(e.target.value)} className="rounded-xl" />
              </div>
              <div>
                <label className="text-xs font-semibold mb-1 block">Bảo quản</label>
                <Input placeholder="Dưới 25°C" value={form.storage} onChange={e => f('storage')(e.target.value)} className="rounded-xl" />
              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="flex gap-2 mt-4">
            <button
              type="button"
              onClick={closeForm}
              disabled={saveState === 'saving'}
              style={{ flex: 1, height: 40, borderRadius: 12, border: '1px solid #EDD9C0', background: '#FDF6EC', color: '#3D1C02', fontWeight: 600, fontSize: 14, cursor: saveState === 'saving' ? 'not-allowed' : 'pointer' }}
            >
              Hủy
            </button>
            <SaveButton state={saveState} onClick={handleSave} />
          </div>
          {saveState === 'error' && saveError && (
            <p className="text-xs text-red-500 text-center mt-1">{saveError}</p>
          )}
        </DialogContent>
      </Dialog>

      {isAdmin && (
        <ProductGroupManager
          open={groupManagerOpen}
          onClose={() => { setGroupManagerOpen(false); refetchGroups(); }}
        />
      )}
    </div>
  );
}