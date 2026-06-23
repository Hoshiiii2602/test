import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Pencil, Trash2, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import VoteEntryManager from '@/components/admin/VoteEntryManager';
import VoteLeaderboard from '@/components/voting/VoteLeaderboard';
import { ImageUploadZone } from '@/components/shared/ImageUpload';
import RichTextEditor from '@/components/shared/RichTextEditor';

const emptyForm = {
  name: '', banner_image: '', start_date: '', end_date: '',
  description: '', participation_reward_points: '', how_to_participate: '',
  is_active: true, voting_enabled: false, vote_reward_points: '10',
};

export default function EventManager({ events, onRefresh }) {
  const [isOpen, setIsOpen] = useState(false);
  const [editEvent, setEditEvent] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [managingVotes, setManagingVotes] = useState(null); // event being managed for votes

  const openNew = () => { setForm(emptyForm); setEditEvent(null); setIsOpen(true); };
  const openEdit = (ev) => {
    setForm({
      name: ev.name, banner_image: ev.banner_image || '', start_date: ev.start_date || '',
      end_date: ev.end_date || '', description: ev.description || '',
      participation_reward_points: ev.participation_reward_points?.toString() || '',
      how_to_participate: ev.how_to_participate || '', is_active: ev.is_active !== false,
      voting_enabled: ev.voting_enabled || false,
      vote_reward_points: ev.vote_reward_points?.toString() || '10',
    });
    setEditEvent(ev);
    setIsOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.start_date || !form.end_date) { toast.error('Nhập tên và ngày'); return; }
    setIsSaving(true);
    const data = {
      ...form,
      participation_reward_points: form.participation_reward_points ? parseInt(form.participation_reward_points) : 0,
      vote_reward_points: form.vote_reward_points ? parseInt(form.vote_reward_points) : 10,
    };
    if (editEvent) await base44.entities.Event.update(editEvent.id, data);
    else await base44.entities.Event.create(data);
    toast.success(editEvent ? 'Đã cập nhật' : 'Đã tạo sự kiện');
    setIsOpen(false);
    setIsSaving(false);
    onRefresh();
  };

  const handleDelete = async (id) => {
    await base44.entities.Event.delete(id);
    toast.success('Đã xóa');
    onRefresh();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-semibold">Sự kiện ({events.length})</h3>
        <Button size="sm" onClick={openNew} className="rounded-xl bg-secondary hover:bg-secondary/90">
          <Plus className="w-4 h-4 mr-1" /> Thêm
        </Button>
      </div>

      <div className="space-y-2">
        {events.map((ev) => (
          <div key={ev.id} className="bg-card rounded-xl border border-border p-3">
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-secondary shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">{ev.name}</p>
                <div className="flex items-center gap-2">
                  <p className="text-xs text-muted-foreground">{ev.start_date} – {ev.end_date}{!ev.is_active && ' · Ẩn'}</p>
                  {ev.voting_enabled && <span className="text-[9px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full font-bold">🗳️ Bình chọn</span>}
                </div>
              </div>
              <div className="flex gap-1 shrink-0">
                {ev.voting_enabled && (
                  <Button size="sm" variant="outline" onClick={() => setManagingVotes(ev)} className="h-7 text-[10px] rounded-lg px-2">
                    Bài thi
                  </Button>
                )}
                <Button size="icon" variant="ghost" onClick={() => openEdit(ev)} className="w-7 h-7"><Pencil className="w-3.5 h-3.5" /></Button>
                <Button size="icon" variant="ghost" onClick={() => handleDelete(ev.id)} className="w-7 h-7 text-destructive"><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-sm rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="font-heading">{editEvent ? 'Sửa sự kiện' : 'Tạo sự kiện'}</DialogTitle></DialogHeader>
          <div className="space-y-3 mt-2">
            <Input placeholder="Tên sự kiện" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl" />
            <ImageUploadZone
              value={form.banner_image}
              onChange={(url) => setForm(f => ({ ...f, banner_image: url || '' }))}
              ratioW={2} ratioH={1} outputWidth={1200} maxSizeMB={10}
              label="Ảnh banner sự kiện" hint="Tối đa 10MB"
            />
            <div className="grid grid-cols-2 gap-2">
              <div><label className="text-xs text-muted-foreground mb-1 block">Ngày bắt đầu</label><Input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} className="rounded-xl" /></div>
              <div><label className="text-xs text-muted-foreground mb-1 block">Ngày kết thúc</label><Input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} className="rounded-xl" /></div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Mô tả sự kiện</label>
              <RichTextEditor value={form.description} onChange={v => setForm(f => ({ ...f, description: v }))} placeholder="Mô tả sự kiện..." minHeight={100} />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Cách tham gia</label>
              <RichTextEditor value={form.how_to_participate} onChange={v => setForm(f => ({ ...f, how_to_participate: v }))} placeholder="Hướng dẫn cách tham gia..." minHeight={100} />
            </div>
            <Input type="number" placeholder="Điểm thưởng khi tham gia" value={form.participation_reward_points} onChange={(e) => setForm({ ...form, participation_reward_points: e.target.value })} className="rounded-xl" />
            <div className="flex items-center justify-between py-1"><span className="text-sm">Hiển thị</span><Switch checked={form.is_active} onCheckedChange={(v) => setForm({ ...form, is_active: v })} /></div>

            {/* Voting section */}
            <div className="border border-border rounded-xl p-3 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-semibold">🗳️ Cho phép bình chọn</span>
                  <p className="text-xs text-muted-foreground">Khách hàng tham gia thi & bình chọn</p>
                </div>
                <Switch checked={form.voting_enabled} onCheckedChange={(v) => setForm({ ...form, voting_enabled: v })} />
              </div>
              {form.voting_enabled && (
                <div>
                  <label className="text-xs font-semibold mb-1 block">Điểm thưởng mỗi lần bình chọn</label>
                  <Input type="number" placeholder="10" value={form.vote_reward_points} onChange={(e) => setForm({ ...form, vote_reward_points: e.target.value })} className="rounded-xl" />
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)} className="rounded-xl">Hủy</Button>
            <Button onClick={handleSave} disabled={isSaving} className="rounded-xl bg-secondary hover:bg-secondary/90">{isSaving ? 'Đang lưu...' : 'Lưu'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Voting management dialog */}
      <Dialog open={!!managingVotes} onOpenChange={() => setManagingVotes(null)}>
        <DialogContent className="max-w-sm rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="font-heading">{managingVotes?.name}</DialogTitle></DialogHeader>
          {managingVotes && (
            <Tabs defaultValue="entries">
              <TabsList className="w-full grid grid-cols-2 rounded-xl bg-muted">
                <TabsTrigger value="entries" className="rounded-lg text-xs">Bài dự thi</TabsTrigger>
                <TabsTrigger value="leaderboard" className="rounded-lg text-xs">Bảng xếp hạng</TabsTrigger>
              </TabsList>
              <TabsContent value="entries" className="mt-3">
                <VoteEntryManager eventId={managingVotes.id} />
              </TabsContent>
              <TabsContent value="leaderboard" className="mt-3">
                <VoteLeaderboard eventId={managingVotes.id} />
              </TabsContent>
            </Tabs>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setManagingVotes(null)} className="w-full rounded-xl">Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}