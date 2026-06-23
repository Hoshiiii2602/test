import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { ArrowUpCircle } from 'lucide-react';

const ROLE_LABEL = {
  customer: 'Khách hàng',
  ctv: 'CTV',
  staff: 'Nhân viên',
  manager: 'Quản lý',
  store_manager: 'Quản lý cửa hàng',
  admin: 'Admin',
};

const UPGRADEABLE_FROM = ['customer', 'ctv', 'staff', 'manager'];
const ROLE_OPTIONS = {
  customer: ['ctv', 'staff', 'manager'],
  ctv: ['staff', 'manager', 'store_manager'],
  staff: ['manager', 'store_manager'],
  manager: ['store_manager'],
};

export default function UpgradeRequestSection({ me }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ requested_role: '', reason: '' });
  const [submitting, setSubmitting] = useState(false);

  const { data: myRequests = [], refetch } = useQuery({
    queryKey: ['my-upgrade-requests', me?.id],
    queryFn: () => base44.entities.UpgradeRequest.filter({ user_id: me?.id }, '-created_date', 5),
    enabled: !!me?.id,
  });

  if (!me || !UPGRADEABLE_FROM.includes(me.role)) return null;

  const pendingReq = myRequests.find(r => r.status === 'pending');
  const options = ROLE_OPTIONS[me.role] || [];

  const handleSubmit = async () => {
    if (!form.requested_role || !form.reason.trim()) {
      toast.error('Vui lòng chọn vai trò và nhập lý do');
      return;
    }
    setSubmitting(true);
    await base44.entities.UpgradeRequest.create({
      user_id: me.id,
      user_name: me.full_name,
      user_email: me.email,
      current_role: me.role || 'customer',
      requested_role: form.requested_role,
      reason: form.reason,
      status: 'pending',
    });
    toast.success('Đã gửi yêu cầu nâng cấp!');
    setOpen(false);
    setForm({ requested_role: '', reason: '' });
    setSubmitting(false);
    refetch();
  };

  return (
    <>
      {pendingReq ? (
        <div className="flex items-center gap-3 px-4 py-3.5 w-full text-left text-[#3D1C02]">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: '#FFF8ED' }}>
            <ArrowUpCircle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold">Đang chờ duyệt nâng cấp</p>
            <p className="text-[10px] text-[#9C7A5A]">Yêu cầu lên {ROLE_LABEL[pendingReq.requested_role]} — đang xét duyệt</p>
          </div>
          <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Chờ duyệt</span>
        </div>
      ) : (
        <button onClick={() => setOpen(true)} className="w-full flex items-center gap-3 px-4 py-3.5 text-[#3D1C02]">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: '#F5E6D0' }}>
            <ArrowUpCircle className="w-4 h-4" style={{ color: '#C47A2B' }} />
          </div>
          <div className="flex-1 text-left">
            <p className="text-sm font-semibold">Yêu cầu nâng cấp tài khoản</p>
            <p className="text-[10px] text-[#9C7A5A]">Gửi yêu cầu lên cấp cao hơn</p>
          </div>
        </button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-[#3D1C02]">⬆️ Yêu cầu nâng cấp tài khoản</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Vai trò hiện tại: <span className="font-semibold text-foreground">{ROLE_LABEL[me.role || 'customer']}</span></p>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block text-[#3D1C02]">Vai trò muốn lên</label>
              <div className="flex flex-col gap-2">
                {options.map(role => (
                  <button
                    key={role}
                    onClick={() => setForm(f => ({ ...f, requested_role: role }))}
                    className={`w-full h-10 rounded-xl text-sm font-semibold border transition-colors ${form.requested_role === role ? 'text-white border-transparent' : 'bg-card border-border text-foreground'}`}
                    style={form.requested_role === role ? { background: '#3D1C02' } : {}}
                  >
                    {ROLE_LABEL[role]}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block text-[#3D1C02]">Lý do</label>
              <textarea
                value={form.reason}
                onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
                placeholder="Tại sao bạn muốn nâng cấp tài khoản?"
                className="w-full rounded-xl border border-input px-3 py-2 text-sm bg-background resize-none h-20"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} className="rounded-xl flex-1">Hủy</Button>
            <Button onClick={handleSubmit} disabled={submitting} className="rounded-xl flex-1" style={{ background: '#3D1C02', color: '#E8B84B' }}>
              {submitting ? 'Đang gửi...' : 'Gửi yêu cầu'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}