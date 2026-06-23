import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { X, Copy, Check, Star, Gift } from 'lucide-react';
import { format, parseISO, isPast } from 'date-fns';
import { toast } from 'sonner';

const T = { bg: '#FDF8F3', text: '#1E0F00', eyebrow: '#B08D6A', gold: '#C8832A', card: '#FFFFFF', border: '#EDE4D8', surface: '#F5EDE0', dark: '#3D2010' };

function genVoucherCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'SNM-';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

function VoucherCard({ v, onCopy, copied }) {
  const isActive = v.status === 'active';
  const expired = v.expiry_date && isPast(parseISO(v.expiry_date));
  const statusColor = !isActive || expired ? '#9C7A5A' : '#22c55e';
  const statusText = expired ? 'Hết hạn' : v.status === 'used' ? 'Đã dùng' : 'Còn hiệu lực';

  return (
    <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, overflow: 'hidden', opacity: !isActive || expired ? 0.6 : 1 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderBottom: `1px dashed ${T.border}` }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 16, fontWeight: 800, color: T.dark, fontFamily: 'monospace', margin: 0, letterSpacing: 1 }}>{v.code}</p>
          <p style={{ fontSize: 12, fontWeight: 600, color: T.text, margin: '2px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.name}</p>
        </div>
        <button
          onClick={() => onCopy(v.code)}
          style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 8, border: `1px solid ${T.gold}`, background: 'transparent', color: T.gold, fontSize: 11, fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}
        >
          {copied === v.code ? <Check style={{ width: 12, height: 12 }} /> : <Copy style={{ width: 12, height: 12 }} />}
          {copied === v.code ? 'Đã copy' : 'Copy'}
        </button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 14px' }}>
        <div>
          <p style={{ fontSize: 13, fontWeight: 700, color: T.gold, margin: 0 }}>
            {v.discount_type === 'percent' ? `Giảm ${v.discount_value}%` : `Giảm ${Number(v.discount_value).toLocaleString()}đ`}
          </p>
          {v.min_order_value > 0 && <p style={{ fontSize: 10, color: T.eyebrow, margin: '1px 0 0' }}>Đơn tối thiểu {Number(v.min_order_value).toLocaleString()}đ</p>}
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: 10, color: statusColor, fontWeight: 600, margin: 0 }}>{statusText}</p>
          {v.expiry_date && <p style={{ fontSize: 10, color: T.eyebrow, margin: '1px 0 0' }}>HSD: {format(parseISO(v.expiry_date), 'dd/MM/yyyy')}</p>}
        </div>
      </div>
    </div>
  );
}

export default function VoucherSheet({ open, onClose, userId, userPoints }) {
  const [tab, setTab] = useState('mine');
  const [copied, setCopied] = useState(null);
  const [redeeming, setRedeeming] = useState(null);
  const qc = useQueryClient();

  const { data: myVouchers = [], refetch: refetchVouchers } = useQuery({
    queryKey: ['user-vouchers', userId],
    queryFn: () => base44.entities.UserVoucher.filter({ user_id: userId }, '-created_date'),
    enabled: !!userId && open,
  });

  const { data: rewards = [] } = useQuery({
    queryKey: ['rewards-voucher'],
    queryFn: () => base44.entities.Reward.filter({ is_active: true }),
    enabled: open,
  });

  const { data: me, refetch: refetchMe } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me(), enabled: open });

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(code);
      setTimeout(() => setCopied(null), 2000);
      toast.success('Đã copy mã!');
    });
  };

  const handleRedeem = async (reward) => {
    if ((me?.points || 0) < reward.points_required) { toast.error('Không đủ điểm'); return; }
    setRedeeming(reward.id);
    const code = genVoucherCode();
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 90);
    const newPoints = (me.points || 0) - reward.points_required;

    await base44.entities.UserVoucher.create({
      user_id: userId, code, name: reward.name,
      discount_type: 'fixed', discount_value: reward.points_required >= 500 ? 100000 : reward.points_required >= 200 ? 50000 : 20000,
      expiry_date: expiryDate.toISOString().split('T')[0],
      status: 'active', source: 'redeemed',
    });
    await base44.entities.Redemption.create({ user_id: userId, reward_id: reward.id, reward_name: reward.name, points_spent: reward.points_required, status: 'completed' });
    await base44.entities.Transaction.create({ user_id: userId, type: 'redeem', points: -reward.points_required, description: `Đổi voucher: ${reward.name}`, balance_after: newPoints });
    if (reward.quantity != null) await base44.entities.Reward.update(reward.id, { quantity: reward.quantity - 1 });
    await base44.auth.updateMe({ points: newPoints });
    await refetchMe();
    await refetchVouchers();
    qc.invalidateQueries({ queryKey: ['rewards-voucher'] });
    setRedeeming(null);
    toast.success(`Voucher ${code} đã được thêm vào ví!`);
    setTab('mine');
  };

  if (!open) return null;

  const activeVouchers = myVouchers.filter(v => v.status === 'active' && (!v.expiry_date || !isPast(parseISO(v.expiry_date))));
  const usedOrExpired = myVouchers.filter(v => v.status !== 'active' || (v.expiry_date && isPast(parseISO(v.expiry_date))));

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)' }} />
      <div style={{ position: 'relative', background: '#DEF6F5', borderRadius: '20px 20px 0 0', maxHeight: '85vh', display: 'flex', flexDirection: 'column', width: '100%', maxWidth: 480, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px 12px', borderBottom: `1px solid ${T.border}`, flexShrink: 0 }}>
          <div>
            <p style={{ margin: 0, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: T.eyebrow }}>VÍ ĐIỆN TỬ</p>
            <h2 style={{ margin: '2px 0 0', fontSize: 18, fontWeight: 800, color: T.text, fontFamily: 'var(--font-heading)' }}>🎟️ Voucher của tôi</h2>
          </div>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: '50%', border: `1px solid ${T.border}`, background: T.card, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <X style={{ width: 16, height: 16, color: T.text }} />
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 3, padding: '12px 20px 0', flexShrink: 0 }}>
          {[{ id: 'mine', label: `Voucher của tôi (${activeVouchers.length})` }, { id: 'redeem', label: 'Có thể nhận' }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, padding: '9px 0', borderRadius: 99, fontSize: 12, fontWeight: 700, border: 'none', cursor: 'pointer', background: tab === t.id ? '#2E9E9A' : '#ffffff', color: tab === t.id ? '#ffffff' : '#2E9E9A', transition: 'all 0.2s' }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px 24px' }}>
          {tab === 'mine' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {activeVouchers.length === 0 && usedOrExpired.length === 0 && (
                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                  <p style={{ fontSize: 32 }}>🎟️</p>
                  <p style={{ fontSize: 14, fontWeight: 600, color: T.text, marginTop: 8 }}>Chưa có voucher nào</p>
                  <p style={{ fontSize: 12, color: '#2E9E9A', marginTop: 4 }}>Đổi điểm để nhận voucher!</p>
                  <button onClick={() => setTab('redeem')} style={{ marginTop: 12, padding: '8px 20px', borderRadius: 99, background: '#2E9E9A', color: '#ffffff', fontSize: 13, fontWeight: 700, border: 'none', cursor: 'pointer' }}>
                    Xem voucher có thể nhận
                  </button>
                </div>
              )}
              {activeVouchers.map(v => <VoucherCard key={v.id} v={v} onCopy={handleCopy} copied={copied} />)}
              {usedOrExpired.length > 0 && (
                <>
                  <p style={{ fontSize: 11, fontWeight: 700, color: T.eyebrow, marginTop: 8, textTransform: 'uppercase', letterSpacing: 1 }}>Đã dùng / Hết hạn</p>
                  {usedOrExpired.map(v => <VoucherCard key={v.id} v={v} onCopy={handleCopy} copied={copied} />)}
                </>
              )}
            </div>
          )}
          {tab === 'redeem' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', borderRadius: 10, background: '#ffffff', border: `1px solid ${T.border}`, marginBottom: 4 }}>
                <Star style={{ width: 13, height: 13, color: T.gold, fill: T.gold }} />
                <span style={{ fontSize: 13, fontWeight: 700, color: T.gold }}>{(me?.points || userPoints || 0).toLocaleString()} điểm</span>
                <span style={{ fontSize: 12, color: T.eyebrow }}>· điểm hiện có</span>
              </div>
              {rewards.length === 0 && (
                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                  <p style={{ fontSize: 14, color: T.eyebrow }}>Chưa có phần thưởng nào</p>
                </div>
              )}
              {rewards.map(reward => {
                const canAfford = (me?.points || userPoints || 0) >= reward.points_required;
                const outOfStock = reward.quantity != null && reward.quantity <= 0;
                return (
                  <div key={reward.id} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px' }}>
                    <div style={{ width: 44, height: 44, borderRadius: 8, overflow: 'hidden', background: T.surface, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {reward.image_url ? <img src={reward.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Gift style={{ width: 20, height: 20, color: T.gold }} />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 600, color: T.text, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{reward.name}</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 2 }}>
                        <Star style={{ width: 10, height: 10, color: T.gold, fill: T.gold }} />
                        <span style={{ fontSize: 12, fontWeight: 700, color: T.gold }}>{reward.points_required.toLocaleString()} điểm</span>
                      </div>
                    </div>
                    <button
                      onClick={() => !outOfStock && canAfford && handleRedeem(reward)}
                      disabled={outOfStock || !canAfford || redeeming === reward.id}
                      style={{ padding: '7px 14px', borderRadius: 99, fontSize: 11, fontWeight: 700, border: 'none', cursor: outOfStock || !canAfford ? 'not-allowed' : 'pointer', background: outOfStock || !canAfford ? T.border : '#2E9E9A', color: outOfStock || !canAfford ? T.eyebrow : '#FAF3EB', flexShrink: 0, whiteSpace: 'nowrap' }}
                    >
                      {redeeming === reward.id ? '...' : outOfStock ? 'Hết' : !canAfford ? 'Chưa đủ' : 'Đổi ngay'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}