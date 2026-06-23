import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { CheckCircle2 } from 'lucide-react';

export default function ContestantForm({ event, me, onClose }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) { toast.error('Vui lòng nhập tên bài dự thi'); return; }
    setSubmitting(true);

    await base44.entities.VoteEntry.create({
      event_id: event.id,
      user_id: me.id,
      user_name: me.full_name || me.email,
      title: title.trim(),
      description: description.trim(),
      image_url: imageUrl.trim(),
      status: 'pending',
      elo: 1000,
      wins: 0,
      losses: 0,
    });

    setSubmitting(false);
    setSubmitted(true);
    toast.success('Đã nộp bài dự thi!');
  };

  if (submitted) {
    return (
      <div className="text-center py-8 px-4">
        <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-3" />
        <h3 className="font-heading font-bold text-lg mb-2">Đã nộp bài dự thi!</h3>
        <p className="text-sm text-muted-foreground mb-6">Bài dự thi của bạn đang chờ được duyệt bởi ban tổ chức.</p>
        <Button onClick={onClose} className="w-full rounded-xl" style={{ background: '#3D1C02' }}>Đóng</Button>
      </div>
    );
  }

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="text-center mb-2">
        <p className="text-sm font-semibold">Đăng ký tham gia thi</p>
        <p className="text-xs text-muted-foreground">Bài dự thi sẽ được duyệt trước khi vào pool bình chọn</p>
      </div>
      <div>
        <label className="text-xs font-semibold mb-1 block">Tên bài dự thi *</label>
        <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Tên bài dự thi..." className="rounded-xl" />
      </div>
      <div>
        <label className="text-xs font-semibold mb-1 block">Mô tả</label>
        <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Mô tả bài dự thi..." className="rounded-xl h-20 resize-none" />
      </div>
      <div>
        <label className="text-xs font-semibold mb-1 block">URL ảnh / video</label>
        <Input value={imageUrl} onChange={e => setImageUrl(e.target.value)} placeholder="https://..." className="rounded-xl" />
      </div>
      <div className="flex gap-2 pt-2">
        <Button variant="outline" onClick={onClose} className="flex-1 rounded-xl">Hủy</Button>
        <Button onClick={handleSubmit} disabled={submitting} className="flex-1 rounded-xl" style={{ background: '#3D1C02' }}>
          {submitting ? 'Đang gửi...' : 'Nộp bài →'}
        </Button>
      </div>
    </div>
  );
}