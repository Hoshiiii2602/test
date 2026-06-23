import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { CheckCircle2, XCircle, Clock, Users, Banknote } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import EmptyState from '@/components/shared/EmptyState';

const STATUS_LABEL = { pending: 'Chờ duyệt', approved: 'Hoạt động', rejected: 'Từ chối', paused: 'Tạm dừng' };
const STATUS_COLOR = { pending: 'bg-amber-100 text-amber-700', approved: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-700', paused: 'bg-gray-100 text-gray-600' };

function generateCode(name) {
  const clean = (name || 'CTV').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 4);
  const num = String(Math.floor(Math.random() * 99) + 1).padStart(2, '0');
  return `SAYNAMA-${clean}${num}`;
}

export default function AffiliateManager({ affiliates = [], withdrawals = [], onRefresh }) {
  const [settingsForm, setSettingsForm] = useState(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [selectedAffiliate, setSelectedAffiliate] = useState(null);

  const { data: settings = [], refetch: refetchSettings } = useQuery({
    queryKey: ['affiliate-settings'],
    queryFn: () => base44.entities.AffiliateSettings.filter({ singleton_key: 'main' }),
    onSuccess: (data) => {
      if (data[0]) setSettingsForm({ customer_discount_rate: data[0].customer_discount_rate, commission_rate: data[0].commission_rate });
    }
  });
  const settingsRecord = settings[0];

  React.useEffect(() => {
    if (settingsRecord && !settingsForm) {
      setSettingsForm({ customer_discount_rate: settingsRecord.customer_discount_rate, commission_rate: settingsRecord.commission_rate });
    }
  }, [settingsRecord]);

  const [confirmApprove, setConfirmApprove] = useState(null);
  const [confirmReject, setConfirmReject] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const doApprove = async (aff) => {
    const code = generateCode(aff.user_name);
    await base44.entities.Affiliate.update(aff.id, { status: 'approved', code, approved_at: new Date().toISOString() });
    // Upgrade user role to CTV
    const users = await base44.entities.User.filter({ email: aff.user_email });
    if (users?.[0]) {
      await base44.entities.User.update(users[0].id, { role: 'ctv' });
    }
    // Send in-app notification
    await base44.entities.Notification.create({
      title: '🎉 Chúc mừng! Bạn đã trở thành CTV Saynama',
      content: `Đơn đăng ký CTV của bạn đã được duyệt! Mã CTV của bạn là: ${code}. Hãy chia sẻ mã này để nhận hoa hồng ngay nhé!`,
    });
    toast.success(`Đã duyệt — Mã: ${code}`);
    setConfirmApprove(null);
    onRefresh();
  };

  const doReject = async (aff) => {
    await base44.entities.Affiliate.update(aff.id, { status: 'rejected' });
    // Send in-app notification
    await base44.entities.Notification.create({
      title: 'Thông báo về đơn đăng ký CTV',
      content: `Rất tiếc, đơn đăng ký CTV của bạn không được chấp thuận lần này.${rejectReason ? ` Lý do: ${rejectReason}` : ''} Bạn có thể đăng ký lại sau 30 ngày.`,
    });
    toast.success('Đã từ chối đơn đăng ký');
    setConfirmReject(null);
    setRejectReason('');
    onRefresh();
  };

  const handleTogglePause = async (aff) => {
    const newStatus = aff.status === 'paused' ? 'approved' : 'paused';
    await base44.entities.Affiliate.update(aff.id, { status: newStatus });
    // When pausing: demote to customer; when restoring: promote back to ctv
    const users = await base44.entities.User.filter({ email: aff.user_email });
    if (users?.[0]) {
      await base44.entities.User.update(users[0].id, { role: newStatus === 'paused' ? 'customer' : 'ctv' });
    }
    toast.success(newStatus === 'paused' ? 'Đã tạm dừng CTV' : 'Đã kích hoạt lại CTV');
    onRefresh();
  };

  const handleMarkPaid = async (w) => {
    await base44.entities.WithdrawalRequest.update(w.id, { status: 'paid', paid_at: new Date().toISOString() });
    toast.success('Đã xác nhận thanh toán');
    onRefresh();
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    if (settingsRecord) {
      await base44.entities.AffiliateSettings.update(settingsRecord.id, settingsForm);
    } else {
      await base44.entities.AffiliateSettings.create({ ...settingsForm, singleton_key: 'main' });
    }
    await refetchSettings();
    setSavingSettings(false);
    toast.success('Đã lưu cài đặt');
  };

  const pending = affiliates.filter(a => a.status === 'pending');
  const approved = affiliates.filter(a => a.status === 'approved' || a.status === 'paused');

  return (
    <div>
      <Tabs defaultValue="pending">
        <TabsList className="w-full rounded-xl bg-muted mb-4">
          <TabsTrigger value="pending" className="flex-1 rounded-lg data-[state=active]:bg-card text-[10px]">
            Chờ duyệt {pending.length > 0 && <span className="ml-1 bg-amber-500 text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center">{pending.length}</span>}
          </TabsTrigger>
          <TabsTrigger value="active" className="flex-1 rounded-lg data-[state=active]:bg-card text-[10px]">CTV đang hoạt động</TabsTrigger>
          <TabsTrigger value="withdrawals" className="flex-1 rounded-lg data-[state=active]:bg-card text-[10px]">Rút tiền</TabsTrigger>
          <TabsTrigger value="settings" className="flex-1 rounded-lg data-[state=active]:bg-card text-[10px]">Cài đặt</TabsTrigger>
        </TabsList>

        {/* Pending */}
        <TabsContent value="pending">
          {pending.length === 0 ? (
            <EmptyState icon={Clock} title="Không có đơn chờ duyệt" />
          ) : (
            <div className="space-y-3">
              {pending.map(aff => (
                <div key={aff.id} className="bg-card rounded-2xl border border-border p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold text-sm">{aff.user_name}</p>
                      <p className="text-xs text-muted-foreground">{aff.user_email} · {aff.phone}</p>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[aff.status]}`}>{STATUS_LABEL[aff.status]}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">🔗 {aff.social_link}</p>
                  <p className="text-xs text-foreground bg-muted rounded-lg p-2 mb-3 italic">"{aff.reason}"</p>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => setConfirmApprove(aff)} className="flex-1 rounded-xl text-xs bg-green-600 hover:bg-green-700 text-white">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Duyệt ✓
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => { setConfirmReject(aff); setRejectReason(''); }} className="flex-1 rounded-xl text-xs text-red-600 border-red-200">
                      <XCircle className="w-3.5 h-3.5 mr-1" /> Từ chối ✗
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Active CTVs */}
        <TabsContent value="active">
          {approved.length === 0 ? (
            <EmptyState icon={Users} title="Chưa có CTV nào" />
          ) : (
            <div className="space-y-3">
              {approved.map(aff => (
                <div key={aff.id} className="bg-card rounded-2xl border border-border p-4">
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <p className="font-semibold text-sm">{aff.user_name}</p>
                      <p className="text-xs text-muted-foreground">{aff.user_email}</p>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[aff.status]}`}>{STATUS_LABEL[aff.status]}</span>
                  </div>
                  <p className="text-sm font-mono font-bold mb-2" style={{ color: '#C47A2B' }}>{aff.code}</p>
                  <div className="grid grid-cols-2 gap-2 mb-3 text-center">
                    <div className="bg-muted rounded-lg p-2">
                      <p className="text-sm font-bold">{aff.total_orders || 0}</p>
                      <p className="text-[10px] text-muted-foreground">Đơn hàng</p>
                    </div>
                    <div className="bg-muted rounded-lg p-2">
                      <p className="text-sm font-bold" style={{ color: '#C47A2B' }}>{(aff.total_commission || 0).toLocaleString()}đ</p>
                      <p className="text-[10px] text-muted-foreground">Hoa hồng</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => handleTogglePause(aff)} className="w-full rounded-xl text-xs">
                    {aff.status === 'paused' ? '▶ Kích hoạt lại' : '⏸ Tạm dừng'}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Withdrawals */}
        <TabsContent value="withdrawals">
          {withdrawals.length === 0 ? (
            <EmptyState icon={Banknote} title="Chưa có yêu cầu rút tiền" />
          ) : (
            <div className="space-y-3">
              {withdrawals.map(w => (
                <div key={w.id} className="bg-card rounded-2xl border border-border p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold text-sm">{w.affiliate_name} <span className="text-muted-foreground font-normal">({w.affiliate_code})</span></p>
                      <p className="text-xs text-muted-foreground">{format(new Date(w.created_date), 'dd/MM/yyyy HH:mm')}</p>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${w.status === 'paid' ? 'bg-green-100 text-green-700' : w.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                      {w.status === 'paid' ? 'Đã TT' : w.status === 'rejected' ? 'Từ chối' : 'Chờ duyệt'}
                    </span>
                  </div>
                  <p className="text-lg font-bold mb-1" style={{ color: '#C47A2B' }}>{w.amount.toLocaleString()}đ</p>
                  <p className="text-xs text-muted-foreground">{w.bank_name} — {w.account_number} — {w.account_name}</p>
                  {w.status === 'pending' && (
                    <Button size="sm" onClick={() => handleMarkPaid(w)} className="mt-3 w-full rounded-xl text-xs bg-green-600 hover:bg-green-700 text-white">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Đã thanh toán
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Settings */}
        <TabsContent value="settings">
          <div className="bg-card rounded-2xl border border-border p-5 space-y-4">
            <h3 className="font-semibold text-sm">Cài đặt tỷ lệ CTV</h3>
            {settingsForm && (
              <>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">% Giảm giá cho khách khi dùng mã CTV</label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={settingsForm.customer_discount_rate}
                      onChange={e => setSettingsForm(f => ({ ...f, customer_discount_rate: Number(e.target.value) }))}
                      className="rounded-xl flex-1"
                      min={0} max={100}
                    />
                    <span className="font-bold text-lg">%</span>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">% Hoa hồng CTV nhận được</label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={settingsForm.commission_rate}
                      onChange={e => setSettingsForm(f => ({ ...f, commission_rate: Number(e.target.value) }))}
                      className="rounded-xl flex-1"
                      min={0} max={100}
                    />
                    <span className="font-bold text-lg">%</span>
                  </div>
                </div>
                <Button onClick={handleSaveSettings} disabled={savingSettings} className="w-full rounded-xl" style={{ background: '#2E9E9A', color: '#fff' }}>
                  {savingSettings ? 'Đang lưu...' : 'Lưu cài đặt'}
                </Button>
              </>
            )}
            {!settingsForm && (
              <Button onClick={() => setSettingsForm({ customer_discount_rate: 10, commission_rate: 5 })} className="w-full rounded-xl" style={{ background: '#2E9E9A', color: '#fff' }}>
                Tạo cài đặt mặc định
              </Button>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Confirm Approve Dialog */}
      <Dialog open={!!confirmApprove} onOpenChange={() => setConfirmApprove(null)}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading">Duyệt đơn CTV</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Xác nhận duyệt <span className="font-semibold text-foreground">{confirmApprove?.user_name}</span> làm CTV? Hệ thống sẽ tự động tạo mã và nâng cấp tài khoản.
          </p>
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setConfirmApprove(null)} className="flex-1 rounded-xl">Hủy</Button>
            <Button onClick={() => doApprove(confirmApprove)} className="flex-1 rounded-xl bg-green-600 hover:bg-green-700 text-white">
              <CheckCircle2 className="w-4 h-4 mr-1" /> Duyệt
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Reject Dialog */}
      <Dialog open={!!confirmReject} onOpenChange={() => { setConfirmReject(null); setRejectReason(''); }}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading">Từ chối đơn CTV</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Từ chối đơn của <span className="font-semibold text-foreground">{confirmReject?.user_name}</span>. Thông báo sẽ được gửi đến người dùng.
            </p>
            <div>
              <label className="text-xs font-medium mb-1 block">Lý do từ chối (tuỳ chọn)</label>
              <textarea
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                placeholder="Vui lòng bổ sung thêm follower / nội dung trên trang mạng xã hội..."
                className="w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring min-h-[80px] resize-none"
              />
            </div>
          </div>
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => { setConfirmReject(null); setRejectReason(''); }} className="flex-1 rounded-xl">Hủy</Button>
            <Button onClick={() => doReject(confirmReject)} className="flex-1 rounded-xl bg-red-600 hover:bg-red-700 text-white">
              <XCircle className="w-4 h-4 mr-1" /> Từ chối
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}