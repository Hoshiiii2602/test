import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import RichTextEditor from '@/components/shared/RichTextEditor';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Eye, EyeOff, Newspaper } from 'lucide-react';
import { CATEGORY_COLORS } from '@/lib/newsUtils';
import EmptyState from '@/components/shared/EmptyState';
import { ImageUploadZone } from '@/components/shared/ImageUpload';

const CATEGORIES = ['Tin tức Saynama', 'Chocolate & Sức khỏe', 'Công thức & Ẩm thực', 'Sự kiện'];
const EMPTY = { title: '', category: 'Tin tức Saynama', thumbnail_url: '', short_description: '', content: '', author: 'Saynama Team', status: 'draft' };

export default function ArticleManager({ articles, onRefresh }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const openCreate = () => { setForm(EMPTY); setEditing(null); setOpen(true); };
  const openEdit = (a) => { setForm({ ...a }); setEditing(a); setOpen(true); };

  const handleSave = async () => {
    if (!form.title || !form.content || !form.author) { toast.error('Vui lòng điền đầy đủ thông tin'); return; }
    setSaving(true);
    const payload = { ...form };
    if (form.status === 'published' && !editing?.published_at) {
      payload.published_at = new Date().toISOString();
    }
    if (editing) {
      await base44.entities.Article.update(editing.id, payload);
      toast.success('Đã cập nhật bài viết');
    } else {
      await base44.entities.Article.create(payload);
      toast.success('Đã tạo bài viết');
    }
    setSaving(false);
    setOpen(false);
    onRefresh();
  };

  const handleDelete = async (a) => {
    if (!confirm(`Xóa bài viết "${a.title}"?`)) return;
    await base44.entities.Article.delete(a.id);
    toast.success('Đã xóa');
    onRefresh();
  };

  const handleToggleStatus = async (a) => {
    const newStatus = a.status === 'published' ? 'draft' : 'published';
    const extra = newStatus === 'published' && !a.published_at ? { published_at: new Date().toISOString() } : {};
    await base44.entities.Article.update(a.id, { status: newStatus, ...extra });
    toast.success(newStatus === 'published' ? 'Đã đăng bài' : 'Chuyển về bản nháp');
    onRefresh();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-muted-foreground">{articles.length} bài viết</p>
        <Button onClick={openCreate} size="sm" className="rounded-xl gap-1.5">
          <Plus className="w-4 h-4" /> Thêm bài viết
        </Button>
      </div>

      {articles.length === 0 ? (
        <EmptyState icon={Newspaper} title="Chưa có bài viết" description="Tạo bài viết đầu tiên" />
      ) : (
        <div className="space-y-3">
          {articles.map(a => {
            const catColor = CATEGORY_COLORS[a.category] || '#3D1C02';
            return (
              <div key={a.id} className="bg-card border border-border rounded-xl p-3 flex items-start gap-3">
                {a.thumbnail_url ? (
                  <img src={a.thumbnail_url} alt="" className="w-14 h-14 rounded-lg object-cover shrink-0" />
                ) : (
                  <div className="w-14 h-14 rounded-lg shrink-0" style={{ background: 'linear-gradient(135deg, #3D1C02, #C47A2B)' }} />
                )}
                <div className="flex-1 min-w-0">
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold text-white mb-1" style={{ backgroundColor: catColor }}>{a.category}</span>
                  <p className="text-sm font-semibold leading-tight line-clamp-2">{a.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{a.author}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleToggleStatus(a)}
                    className={`p-1.5 rounded-lg transition-colors ${a.status === 'published' ? 'text-green-600 hover:bg-green-50' : 'text-muted-foreground hover:bg-muted'}`}
                    title={a.status === 'published' ? 'Đã đăng' : 'Bản nháp'}
                  >
                    {a.status === 'published' ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button onClick={() => openEdit(a)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(a)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">{editing ? 'Chỉnh sửa bài viết' : 'Thêm bài viết mới'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold mb-1 block">Tiêu đề *</label>
              <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Nhập tiêu đề..." className="rounded-xl" />
            </div>
            <div>
              <label className="text-xs font-semibold mb-1 block">Danh mục *</label>
              <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-semibold mb-1 block">Tác giả *</label>
              <Input value={form.author} onChange={e => setForm(f => ({ ...f, author: e.target.value }))} placeholder="Tên tác giả" className="rounded-xl" />
            </div>
            <ImageUploadZone
              value={form.thumbnail_url}
              onChange={(url) => setForm(f => ({ ...f, thumbnail_url: url || '' }))}
              ratioW={16} ratioH={9} outputWidth={800} maxSizeMB={10}
              label="Ảnh thumbnail bài viết" hint="Tối đa 10MB"
            />
            <div>
              <label className="text-xs font-semibold mb-1 block">Mô tả ngắn</label>
              <RichTextEditor value={form.short_description} onChange={v => setForm(f => ({ ...f, short_description: v }))} placeholder="2 dòng mô tả..." minHeight={80} />
            </div>
            <div>
              <label className="text-xs font-semibold mb-1 block">Nội dung *</label>
              <RichTextEditor value={form.content} onChange={v => setForm(f => ({ ...f, content: v }))} placeholder="Nội dung bài viết..." minHeight={220} />
            </div>
            <div>
              <label className="text-xs font-semibold mb-1 block">Trạng thái</label>
              <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Bản nháp</SelectItem>
                  <SelectItem value="published">Đã đăng</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="flex gap-2 mt-2">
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