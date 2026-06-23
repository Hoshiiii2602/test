import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Gift, Send } from 'lucide-react';
import { toast } from 'sonner';

export default function GiftPoints({ me, onRefresh }) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [pts, setPts] = useState('');
  const [recipient, setRecipient] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handleSearch = async () => {
    if (!phone) return;
    setIsLoading(true);
    const users = await base44.entities.User.filter({ phone });
    if (users.length === 0) {
      toast.error('Không tìm thấy thành viên với số điện thoại này');
      setRecipient(null);
    } else if (users[0].id === me?.id) {
      toast.error('Không thể tặng điểm cho chính mình');
      setRecipient(null);
    } else {
      setRecipient(users[0]);
    }
    setIsLoading(false);
  };

  const handleConfirm = async () => {
    if (!recipient || !pts || parseInt(pts) < 50 || parseInt(pts) > (me?.points || 0)) return;
    setIsSending(true);
    const p = parseInt(pts);

    const senderNewPoints = (me.points || 0) - p;
    const recipientNewPoints = (recipient.points || 0) + p;

    await base44.entities.PointTransfer.create({
      sender_id: me.id,
      receiver_id: recipient.id,
      sender_name: me.full_name,
      receiver_name: recipient.full_name,
      receiver_phone: phone,
      points: p,
    });

    await base44.entities.Transaction.create({
      user_id: me.id,
      type: 'redeem',
      points: -p,
      description: `Tặng điểm cho ${recipient.full_name}`,
      balance_after: senderNewPoints,
    });

    await base44.entities.Transaction.create({
      user_id: recipient.id,
      type: 'earn',
      points: p,
      description: `Nhận điểm từ ${me.full_name}`,
      balance_after: recipientNewPoints,
    });

    await base44.auth.updateMe({ points: senderNewPoints });
    await base44.entities.User.update(recipient.id, { points: recipientNewPoints });

    // Notifications
    await base44.entities.Notification.create({
      title: 'Bạn đã nhận điểm!',
      content: `${me.full_name} vừa tặng bạn ${p} điểm. Điểm của bạn: ${recipientNewPoints}.`,
      is_read_by: [],
    });

    setIsSending(false);
    setOpen(false);
    setPhone('');
    setPts('');
    setRecipient(null);
    setConfirming(false);
    onRefresh();
    toast.success(`Đã tặng ${p} điểm cho ${recipient.full_name}!`);
  };

  return (
    <>
      <div className="bg-card rounded-2xl border border-border p-4">
        <div className="flex items-center gap-2 mb-3">
          <Gift className="w-5 h-5 text-secondary" />
          <h3 className="font-heading font-semibold text-sm">Tặng điểm cho người thân</h3>
        </div>
        <p className="text-xs text-muted-foreground mb-3">Gửi điểm yêu thương đến bạn bè và gia đình</p>
        <Button
          onClick={() => setOpen(true)}
          className="w-full rounded-xl bg-secondary hover:bg-secondary/90 h-10"
        >
          <Send className="w-4 h-4 mr-2" /> Tặng điểm ngay
        </Button>
      </div>

      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setRecipient(null); setConfirming(false); setPhone(''); setPts(''); } }}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading">Tặng điểm</DialogTitle>
          </DialogHeader>

          {!confirming ? (
            <div className="space-y-4 mt-2">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Số điện thoại người nhận</label>
                <div className="flex gap-2">
                  <Input
                    placeholder="0912 345 678"
                    value={phone}
                    onChange={(e) => { setPhone(e.target.value); setRecipient(null); }}
                    className="rounded-xl flex-1"
                  />
                  <Button onClick={handleSearch} disabled={isLoading || !phone} variant="outline" className="rounded-xl shrink-0">
                    {isLoading ? '...' : 'Tìm'}
                  </Button>
                </div>
                {recipient && (
                  <p className="text-xs text-green-600 font-semibold mt-1.5">
                    ✓ {recipient.full_name}
                  </p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Số điểm tặng (tối thiểu 50)</label>
                <Input
                  type="number"
                  placeholder="Nhập số điểm"
                  value={pts}
                  onChange={(e) => setPts(e.target.value)}
                  className="rounded-xl"
                />
                <p className="text-xs text-muted-foreground mt-1">Điểm của bạn: {(me?.points || 0).toLocaleString()}</p>
              </div>
              <Button
                className="w-full rounded-xl bg-secondary hover:bg-secondary/90"
                disabled={!recipient || !pts || parseInt(pts) < 50 || parseInt(pts) > (me?.points || 0)}
                onClick={() => setConfirming(true)}
              >
                Tiếp tục
              </Button>
            </div>
          ) : (
            <div className="space-y-4 mt-2">
              <div className="bg-secondary/10 rounded-xl p-4 text-center space-y-1">
                <p className="text-sm text-muted-foreground">Tặng</p>
                <p className="font-heading text-3xl font-bold text-secondary">{parseInt(pts).toLocaleString()} điểm</p>
                <p className="text-sm text-muted-foreground">đến <span className="font-bold text-foreground">{recipient?.full_name}</span></p>
              </div>
              <p className="text-xs text-center text-muted-foreground">Điểm còn lại của bạn: {((me?.points || 0) - parseInt(pts)).toLocaleString()}</p>
              <DialogFooter className="flex gap-2">
                <Button variant="outline" onClick={() => setConfirming(false)} className="flex-1 rounded-xl">Quay lại</Button>
                <Button onClick={handleConfirm} disabled={isSending} className="flex-1 rounded-xl bg-secondary hover:bg-secondary/90">
                  {isSending ? 'Đang gửi...' : 'Xác nhận tặng'}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}