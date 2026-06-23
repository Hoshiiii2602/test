import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { format } from 'date-fns';

const ROLE_LABEL = {
  customer: 'Khách hàng',
  ctv: 'CTV',
  staff: 'Nhân viên',
  manager: 'Quản lý',
  store_manager: 'Quản lý cửa hàng',
  admin: 'Admin',
};

export default function UpgradeRequestManager({ requests, onRefresh, me }) {
  const [rejectDialog, setRejectDialog] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleApprove = async (req) => {
    setProcessing(true);
    await base44.entities.User.update(req.user_id, { role: req.requested_role });
    await base44.entities.UpgradeRequest.update(req.id, {
      status: 'approved',
      reviewed_by: me?.email,
      reviewed_at: new Date().toISOString(),
    });
    await base44.entities.Notification.create({
      title: '✅ Yêu cầu nâng cấp được duyệt',
      content: `Tài khoản của bạn đã được nâng cấp lên vai trò: ${ROLE_LABEL[req.requested_role]}`,
    });
    toast.success(`Đã duyệt ${req.user_name} lên ${ROLE_LABEL[req.requested_role]}`);
    setProcessing(false);
    onRefresh();
  };

  const handleReject = async () => {
    if (!rejectDialog) return;
    setProcessing(true);
    await base44.entities.UpgradeRequest.update(rejectDialog.id, {
      status: 'rejected',
      reviewed_by: me?.email,
      reviewed_at: new Date().toISOString(),
      reject_reason: rejectReason,
    });
    await base44.entities.Notification.create({
      title: '❌ Yêu cầu nâng cấp bị từ chối',
      content: `Yêu cầu nâng cấp lên ${ROLE_LABEL[rejectDialog.requested_role]} của bạn đã bị từ chối.${rejectReason ? ` Lý do: ${rejectReason}` : ''}`,
    });
    toast.success('Đã từ chối yêu cầu');
    setRejectDialog(null);
    setRejectReason('');
    setProcessing(false);
    onRefresh();
  };

  const pending = requests.filter(r => r.status === 'pending');

  if (pending.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-3xl mb-3">✅</p>
        <p className="font-semibold text-sm">Không có yêu cầu nào đang chờ</p>
        <p className="text-xs text-muted-foreground mt-1">Tất cả yêu cầu đã được xử lý</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {pending.map(req => (
        <div key={req.id} className="bg-card rounded-2xl border border-border p-4 space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-semibold text-sm">{req.user_name}</p>
              <p className="text-xs text-muted-foreground">{req.user_email}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {format(new Date(req.created_date), 'dd/MM/yyyy HH:mm')}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs bg-muted px-2 py-0.5 rounded-full">{ROLE_LABEL[req.current_role]}</span>
              <span className="text-xs mx-1">→</span>
              <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-semibold">{ROLE_LABEL[req.requested_role]}</span>
            </div>
          </div>
          {req.reason && (
            <div className="bg-muted rounded-xl p-3">
              <p className="text-xs text-muted-foreground italic">"{req.reason}"</p>
            </div>
          )}
          <div className="flex gap-2">
            <Button
              onClick={() => handleApprove(req)}
              disabled={processing}
              size="sm"
              className="flex-1 rounded-xl bg-green-600 hover:bg-green-700 text-white h-9 text-xs font-semibold"
            >
              ✓ Duyệt
            </Button>
            <Button
              onClick={() => setRejectDialog(req)}
              disabled={processing}
              size="sm"
              variant="outline"
              className="flex-1 rounded-xl border-red-300 text-red-600 hover:bg-red-50 h-9 text-xs font-semibold"
            >
              ✗ Từ chối
            </Button>
          </div>
        </div>
      ))}

      <Dialog open={!!rejectDialog} onOpenChange={() => setRejectDialog(null)}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading">Từ chối yêu cầu</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <p className="text-sm">Từ chối yêu cầu nâng cấp của <span className="font-semibold">{rejectDialog?.user_name}</span></p>
            <Input
              placeholder="Lý do từ chối (tùy chọn)"
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              className="rounded-xl"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialog(null)} className="rounded-xl flex-1">Hủy</Button>
            <Button onClick={handleReject} disabled={processing} className="rounded-xl flex-1 bg-red-600 hover:bg-red-700 text-white">
              Từ chối
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}