import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { HelpCircle } from 'lucide-react';

export default function EarnPointsDialog({ open, onClose, user }) {
  const [showGuide, setShowGuide] = useState(false);

  const userId = user?.id || '';
  const qrData = `SAYNAMA-USER-${userId}`;
  const qrURL = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=3D1C02&bgcolor=FDF6EC&data=${encodeURIComponent(qrData)}`;

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl text-center">Tích điểm</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col items-center py-4 space-y-4">
            {/* QR Code */}
            <div className="p-4 rounded-2xl border-2 border-[#EDD9C0] bg-[#FDF6EC]">
              {userId ? (
                <img src={qrURL} alt="QR tích điểm" width={200} height={200} className="rounded-xl" />
              ) : (
                <div className="w-[200px] h-[200px] bg-muted rounded-xl flex items-center justify-center text-muted-foreground text-sm">
                  Đang tải...
                </div>
              )}
            </div>

            {/* User info */}
            <div className="text-center">
              <p className="font-heading font-bold text-lg text-[#3D1C02]">{user?.full_name || '—'}</p>
              <p className="text-2xl font-bold text-secondary mt-1">{(user?.points || 0).toLocaleString()} điểm</p>
            </div>

            {/* Instruction */}
            <p className="text-sm text-center text-muted-foreground px-4">
              Đưa mã này cho nhân viên cửa hàng để tích điểm
            </p>

            {/* Guide button */}
            <Button
              variant="outline"
              onClick={() => setShowGuide(true)}
              className="rounded-xl flex items-center gap-2 text-sm"
            >
              <HelpCircle className="w-4 h-4" /> 💡 Hướng dẫn
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Guide popup */}
      <Dialog open={showGuide} onOpenChange={setShowGuide}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading">Hướng dẫn tích điểm</DialogTitle>
          </DialogHeader>
          <div className="text-sm text-muted-foreground leading-relaxed mt-2">
            <p>Mở màn hình <span className="font-semibold text-foreground">Tích điểm</span> khi mua hàng và đưa cho nhân viên quét mã QR.</p>
            <p className="mt-2">Điểm sẽ được cộng <span className="font-semibold text-secondary">tự động</span> vào tài khoản của bạn ngay sau khi nhân viên xác nhận.</p>
            <p className="mt-2 text-xs">💡 10.000đ = 1 điểm thưởng</p>
          </div>
          <Button onClick={() => setShowGuide(false)} className="mt-4 w-full rounded-xl" style={{ background: '#3D1C02', color: '#E8B84B' }}>
            Đã hiểu
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}