import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Copy, Ticket, Check } from 'lucide-react';
import { toast } from 'sonner';
import { format, addHours } from 'date-fns';

function generateCode() {
  return 'SAY' + Math.random().toString(36).substring(2, 8).toUpperCase();
}

export default function PointsToDiscount({ me, onRefresh }) {
  const [points, setPoints] = useState('');
  const [generated, setGenerated] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const discountValue = points ? Math.floor(parseInt(points) / 100) * 10000 : 0;
  const canGenerate = points && parseInt(points) >= 100 && parseInt(points) <= (me?.points || 0);

  const handleGenerate = async () => {
    if (!canGenerate || !me) return;
    setIsLoading(true);
    const pts = parseInt(points);
    const code = generateCode();
    const expiresAt = addHours(new Date(), 24).toISOString();

    await base44.entities.DiscountCode.create({
      user_id: me.id,
      code,
      points_used: pts,
      discount_value: discountValue,
      expires_at: expiresAt,
      is_used: false,
    });

    const newPoints = (me.points || 0) - pts;
    await base44.entities.Transaction.create({
      user_id: me.id,
      type: 'redeem',
      points: -pts,
      description: `Tạo mã giảm giá ${code} (${discountValue.toLocaleString()}đ)`,
      balance_after: newPoints,
    });
    await base44.auth.updateMe({ points: newPoints });

    setGenerated({ code, discountValue, expiresAt });
    setIsLoading(false);
    setPoints('');
    onRefresh();
    toast.success('Tạo mã giảm giá thành công!');
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generated.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Đã sao chép mã!');
  };

  return (
    <div className="bg-card rounded-2xl border border-border p-4">
      <div className="flex items-center gap-2 mb-3">
        <Ticket className="w-5 h-5 text-secondary" />
        <h3 className="font-heading font-semibold text-sm">Dùng điểm như mã giảm giá</h3>
      </div>
      <p className="text-xs text-muted-foreground mb-3">100 điểm = 10.000đ · Hiệu lực 24 giờ</p>

      <div className="flex gap-2 mb-2">
        <Input
          type="number"
          placeholder="Số điểm muốn đổi (tối thiểu 100)"
          value={points}
          onChange={(e) => setPoints(e.target.value)}
          className="rounded-xl flex-1"
        />
        <Button
          onClick={handleGenerate}
          disabled={!canGenerate || isLoading}
          className="rounded-xl bg-secondary hover:bg-secondary/90 shrink-0"
        >
          {isLoading ? '...' : 'Tạo mã'}
        </Button>
      </div>

      {points && parseInt(points) > 0 && (
        <p className="text-xs text-secondary font-medium">
          = {discountValue.toLocaleString()}đ giảm giá
        </p>
      )}

      {/* Generated code dialog */}
      <Dialog open={!!generated} onOpenChange={() => setGenerated(null)}>
        <DialogContent className="max-w-sm rounded-2xl text-center">
          <DialogHeader>
            <DialogTitle className="font-heading text-center">Mã giảm giá của bạn</DialogTitle>
          </DialogHeader>
          {generated && (
            <div className="py-4 space-y-4">
              <div className="bg-secondary/10 border-2 border-dashed border-secondary/40 rounded-xl py-5 px-4">
                <p className="font-heading text-3xl font-bold tracking-widest text-secondary">{generated.code}</p>
              </div>
              <p className="text-sm text-muted-foreground">
                Giảm <span className="font-bold text-foreground">{generated.discountValue.toLocaleString()}đ</span>
              </p>
              <p className="text-xs text-muted-foreground">
                Hết hạn: {format(new Date(generated.expiresAt), 'dd/MM/yyyy HH:mm')}
              </p>
              <Button
                onClick={handleCopy}
                className="w-full rounded-xl bg-secondary hover:bg-secondary/90"
              >
                {copied ? <><Check className="w-4 h-4 mr-2" /> Đã sao chép!</> : <><Copy className="w-4 h-4 mr-2" /> Sao chép mã</>}
              </Button>
              <p className="text-xs text-muted-foreground">Dán mã khi thanh toán trên website Saynama</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}