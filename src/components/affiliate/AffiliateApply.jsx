import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Users, Clock, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

export default function AffiliateApply({ me, affiliate, onRefresh }) {
  const [form, setForm] = useState({
    name: me?.full_name || '',
    phone: me?.phone || '',
    social_link: '',
    reason: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!form.phone || !form.social_link || !form.reason) {
      toast.error('Vui lòng điền đầy đủ thông tin');
      return;
    }
    setSubmitting(true);
    const payload = {
      user_id: me.id,
      user_name: form.name,
      user_email: me.email,
      phone: form.phone,
      social_link: form.social_link,
      reason: form.reason,
      status: 'pending',
      applied_at: new Date().toISOString(),
      total_orders: 0,
      total_commission: 0,
    };
    // If reapplying after rejection, update existing record
    if (affiliate?.status === 'rejected') {
      await base44.entities.Affiliate.update(affiliate.id, payload);
    } else {
      await base44.entities.Affiliate.create(payload);
    }
    await onRefresh();
    setSubmitting(false);
    toast.success('Đã gửi đơn đăng ký thành công!');
  };

  if (affiliate?.status === 'pending') {
    return (
      <div className="max-w-lg mx-auto px-4 pt-6 pb-8">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/profile" className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="font-heading text-xl font-bold">Cộng tác viên</h1>
        </div>
        <div className="bg-card rounded-2xl border border-border p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
            <Clock className="w-7 h-7 text-amber-600" />
          </div>
          <h2 className="font-heading text-lg font-bold mb-2">Đang chờ duyệt</h2>
          <p className="text-sm text-muted-foreground">Đơn đăng ký CTV của bạn đang được xem xét. Chúng tôi sẽ phản hồi trong 1–2 ngày làm việc.</p>
        </div>
      </div>
    );
  }

  // Rejected: show the form again so they can reapply (handleSubmit will update existing record)

  return (
    <div className="max-w-lg mx-auto px-4 pt-6 pb-24">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/profile" className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="font-heading text-xl font-bold">Đăng ký Cộng tác viên</h1>
      </div>

      {/* Rejected notice */}
      {affiliate?.status === 'rejected' && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-4 flex items-start gap-3">
          <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-700">Đơn trước đã bị từ chối</p>
            <p className="text-xs text-red-600 mt-0.5">Bạn có thể cập nhật và gửi lại đơn đăng ký bên dưới.</p>
          </div>
        </div>
      )}

      {/* Hero */}
      <div className="bg-gradient-to-br from-[#007975] via-[#82F7F3] to-[#82F7F3] rounded-2xl p-5 text-white mb-5">
        <div className="flex items-center gap-3 mb-3">
          <Users className="w-8 h-8 opacity-80" />
          <div>
            <h2 className="font-heading font-bold text-base">Kiếm tiền cùng Saynama</h2>
            <p className="text-xs opacity-80">Chia sẻ mã — Nhận hoa hồng mỗi đơn hàng</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-3">
          <div className="bg-white/15 rounded-xl p-3 text-center">
            <p className="text-xl font-bold">10%</p>
            <p className="text-xs opacity-80">Giảm giá cho khách</p>
          </div>
          <div className="bg-white/15 rounded-xl p-3 text-center">
            <p className="text-xl font-bold">5%</p>
            <p className="text-xs opacity-80">Hoa hồng cho bạn</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="bg-card rounded-2xl border border-border p-5 space-y-4">
        <h3 className="font-semibold text-sm">Thông tin đăng ký</h3>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Họ và tên *</label>
          <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Nguyễn Văn A" className="rounded-xl" />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Số điện thoại *</label>
          <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="0901234567" className="rounded-xl" />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Link mạng xã hội (Facebook / TikTok / Zalo) *</label>
          <Input value={form.social_link} onChange={e => setForm(f => ({ ...f, social_link: e.target.value }))} placeholder="https://facebook.com/yourprofile" className="rounded-xl" />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Lý do muốn hợp tác *</label>
          <textarea
            value={form.reason}
            onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
            placeholder="Mô tả ngắn về bản thân và lý do bạn muốn trở thành CTV Saynama..."
            className="w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring min-h-[100px] resize-none"
          />
        </div>
        <Button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full h-11 rounded-xl font-bold"
          style={{ background: 'linear-gradient(135deg, #2E9E9A, #DEF6F5)', color: '#fff' }}
        >
          {submitting ? 'Đang gửi...' : '🚀 Gửi đơn đăng ký'}
        </Button>
      </div>
    </div>
  );
}