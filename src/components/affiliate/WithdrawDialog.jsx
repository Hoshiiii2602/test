import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

export default function WithdrawDialog({ open, onClose, affiliate, maxAmount, onSuccess }) {
  const [form, setForm] = useState({ bank_name: '', account_number: '', account_name: '', amount: '' });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    const amount = parseInt(form.amount);
    if (!form.bank_name || !form.account_number || !form.account_name) {
      toast.error('Vui lòng điền đầy đủ thông tin ngân hàng');
      return;
    }
    if (!amount || amount < 100000) {
      toast.error('Số tiền rút tối thiểu là 100.000đ');
      return;
    }
    if (amount > maxAmount) {
      toast.error(`Số tiền vượt quá hoa hồng chờ thanh toán (${maxAmount.toLocaleString()}đ)`);
      return;
    }
    setSaving(true);
    await base44.entities.WithdrawalRequest.create({
      affiliate_id: affiliate.id,
      affiliate_code: affiliate.code,
      affiliate_name: affiliate.user_name,
      amount,
      bank_name: form.bank_name,
      account_number: form.account_number,
      account_name: form.account_name,
      status: 'pending',
      requested_at: new Date().toISOString(),
    });
    setSaving(false);
    toast.success('Đã gửi yêu cầu rút tiền!');
    onSuccess?.();
    onClose();
    setForm({ bank_name: '', account_number: '', account_name: '', amount: '' });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading">Yêu cầu rút tiền</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <p className="text-xs text-muted-foreground">Hoa hồng chờ thanh toán: <span className="font-bold" style={{ color: '#C47A2B' }}>{maxAmount.toLocaleString()}đ</span></p>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Ngân hàng *</label>
            <Input value={form.bank_name} onChange={e => setForm(f => ({ ...f, bank_name: e.target.value }))} placeholder="Vietcombank, Techcombank..." className="rounded-xl" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Số tài khoản *</label>
            <Input value={form.account_number} onChange={e => setForm(f => ({ ...f, account_number: e.target.value }))} placeholder="1234567890" className="rounded-xl" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Tên chủ tài khoản *</label>
            <Input value={form.account_name} onChange={e => setForm(f => ({ ...f, account_name: e.target.value }))} placeholder="NGUYEN VAN A" className="rounded-xl" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Số tiền muốn rút (tối thiểu 100.000đ) *</label>
            <Input
              type="number"
              value={form.amount}
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
              placeholder="100000"
              className="rounded-xl"
            />
          </div>
        </div>
        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={onClose} className="flex-1 rounded-xl">Hủy</Button>
          <Button onClick={handleSubmit} disabled={saving} className="flex-1 rounded-xl" style={{ background: '#3D1C02', color: '#fff' }}>
            {saving ? 'Đang gửi...' : 'Gửi yêu cầu'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}