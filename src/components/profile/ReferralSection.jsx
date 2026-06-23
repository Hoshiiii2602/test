import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Copy, Check, Gift } from 'lucide-react';
import { toast } from 'sonner';

function generateCode(userId) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'SNM-';
  const seed = userId.slice(-6);
  for (let i = 0; i < 6; i++) {
    code += chars[(seed.charCodeAt(i % seed.length) + i * 7) % chars.length];
  }
  return code;
}

export default function ReferralSection({ me }) {
  const [copied, setCopied] = useState(false);
  const [inputCode, setInputCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const queryClient = useQueryClient();

  const { data: myRef, refetch } = useQuery({
    queryKey: ['my-referral', me?.id],
    queryFn: () => base44.entities.ReferralCode.filter({ user_id: me?.id }),
    enabled: !!me?.id,
    select: d => d[0] || null,
  });

  // Auto-create referral code on first load if not exists
  useEffect(() => {
    if (me?.id && myRef === null) {
      const code = generateCode(me.id);
      base44.entities.ReferralCode.create({
        user_id: me.id,
        user_name: me.full_name || '',
        user_email: me.email || '',
        code,
        total_referrals: 0,
      }).then(() => refetch());
    }
  }, [me?.id, myRef]);

  const handleCopy = () => {
    if (!myRef?.code) return;
    navigator.clipboard.writeText(myRef.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Đã sao chép mã giới thiệu!');
  };

  const handleSubmitReferral = async () => {
    const code = inputCode.trim().toUpperCase();
    if (!code) { toast.error('Vui lòng nhập mã giới thiệu'); return; }
    if (myRef?.referred_by_code) { toast.error('Bạn đã nhập mã giới thiệu rồi'); return; }
    if (code === myRef?.code) { toast.error('Không thể dùng mã của chính mình'); return; }

    setSubmitting(true);
    try {
      // Find owner of this referral code
      const refs = await base44.entities.ReferralCode.filter({ code });
      if (!refs.length) { toast.error('Mã giới thiệu không hợp lệ'); setSubmitting(false); return; }

      const refOwner = refs[0];
      // Update my record with who referred me
      await base44.entities.ReferralCode.update(myRef.id, {
        referred_by_code: code,
        referred_by_user_id: refOwner.user_id,
        referred_by_name: refOwner.user_name || '',
      });
      // Increment referral owner's count
      await base44.entities.ReferralCode.update(refOwner.id, {
        total_referrals: (refOwner.total_referrals || 0) + 1,
      });
      toast.success(`Đã nhập mã của ${refOwner.user_name || 'người dùng'} thành công! Admin sẽ xử lý ưu đãi.`);
      setInputCode('');
      refetch();
      queryClient.invalidateQueries({ queryKey: ['my-referral'] });
    } catch {
      toast.error('Có lỗi, thử lại nhé');
    } finally {
      setSubmitting(false);
    }
  };

  if (!me) return null;

  return (
    <div className="rounded-2xl overflow-hidden shadow-sm" style={{ background: '#ffffff', border: '1px solid #EDD9C0' }}>
      {/* Header */}
      <div className="px-4 py-2.5 border-b border-[#EDD9C0]">
        <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#9C7A5A' }}>Mã giới thiệu</p>
      </div>

      <div className="p-4 space-y-4">
        {/* My code */}
        <div>
          <p className="text-xs font-semibold text-[#3D1C02] mb-1.5 flex items-center gap-1.5">
            <Gift className="w-3.5 h-3.5 text-[#2E9E9A]" /> Mã của bạn — chia sẻ để nhận ưu đãi
          </p>
          <div className="flex gap-2 items-center">
            <div className="flex-1 rounded-xl border border-[#EDD9C0] bg-[#F5FFFE] px-3 py-2.5 text-center">
              <span className="font-heading font-bold text-lg tracking-widest text-[#2E9E9A]">
                {myRef?.code || '...'}
              </span>
            </div>
            <button
              onClick={handleCopy}
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all"
              style={{ background: copied ? '#22C55E' : '#2E9E9A' }}
            >
              {copied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4 text-white" />}
            </button>
          </div>
          <p className="text-[10px] text-gray-400 mt-1.5">
            Đã có <span className="font-bold text-[#2E9E9A]">{myRef?.total_referrals || 0}</span> người dùng mã của bạn
          </p>
        </div>

        {/* Input someone else's code */}
        <div>
          <p className="text-xs font-semibold text-[#3D1C02] mb-1.5">Nhập mã của người giới thiệu</p>
          {myRef?.referred_by_code ? (
            <div className="rounded-xl bg-[#F0FFF9] border border-[#A7F3D0] px-3 py-2.5">
              <p className="text-xs text-green-700 font-semibold">
                ✅ Đã nhập mã: <span className="font-bold">{myRef.referred_by_code}</span>
              </p>
              {myRef.referred_by_name && (
                <p className="text-[11px] text-green-600 mt-0.5">Người giới thiệu: {myRef.referred_by_name}</p>
              )}
            </div>
          ) : (
            <div className="flex gap-2">
              <Input
                value={inputCode}
                onChange={e => setInputCode(e.target.value.toUpperCase())}
                placeholder="VD: SNM-ABCD12"
                className="rounded-xl flex-1 font-mono text-sm"
                maxLength={12}
              />
              <Button
                onClick={handleSubmitReferral}
                disabled={submitting}
                className="rounded-xl shrink-0 px-4"
                style={{ background: '#2E9E9A', color: '#fff' }}
              >
                {submitting ? '...' : 'Áp dụng'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}