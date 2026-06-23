import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, ChevronRight, Tag, Check, X } from 'lucide-react';
import { isPast, parseISO, format } from 'date-fns';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const T = { gold: '#C8832A', dark: '#3D2010', text: '#1E0F00', eyebrow: '#B08D6A', border: '#EDE4D8', surface: '#F5EDE0', card: '#FFFFFF' };

export default function VoucherSelector({ userId, onApply, appliedCode, appliedDiscount, onRemove }) {
  const [manualCode, setManualCode] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [applying, setApplying] = useState(false);

  const { data: myVouchers = [] } = useQuery({
    queryKey: ['user-vouchers', userId],
    queryFn: () => base44.entities.UserVoucher.filter({ user_id: userId }, '-created_date'),
    enabled: !!userId,
  });

  const activeVouchers = myVouchers.filter(v => v.status === 'active' && (!v.expiry_date || !isPast(parseISO(v.expiry_date))));

  const applyManual = async () => {
    if (!manualCode.trim()) return;
    setApplying(true);
    // Check user vouchers first
    const uv = myVouchers.find(v => v.code === manualCode.toUpperCase() && v.status === 'active' && (!v.expiry_date || !isPast(parseISO(v.expiry_date))));
    if (uv) {
      onApply({ code: uv.code, discount_type: uv.discount_type, discount_value: uv.discount_value, source: 'user_voucher', voucherId: uv.id, name: uv.name });
      setApplying(false);
      setExpanded(false);
      return;
    }
    // Try global discount codes
    const codes = await base44.entities.DiscountCode.filter({ code: manualCode.toUpperCase(), is_active: true });
    if (!codes.length) { alert('Mã không hợp lệ'); setApplying(false); return; }
    const c = codes[0];
    if (c.expires_at && new Date(c.expires_at) < new Date()) { alert('Mã đã hết hạn'); setApplying(false); return; }
    if (c.usage_limit > 0 && c.usage_count >= c.usage_limit) { alert('Mã đã hết lượt dùng'); setApplying(false); return; }
    onApply({ code: c.code, discount_type: c.discount_type, discount_value: c.discount_value, source: 'discount_code', discountId: c.id, name: c.code });
    setApplying(false);
    setExpanded(false);
  };

  const selectVoucher = (v) => {
    onApply({ code: v.code, discount_type: v.discount_type, discount_value: v.discount_value, source: 'user_voucher', voucherId: v.id, name: v.name });
    setManualCode(v.code);
    setExpanded(false);
  };

  return (
    <div>
      <label className="text-xs font-semibold mb-1.5 block flex items-center gap-1.5" style={{ color: T.text }}>
        <Tag style={{ width: 12, height: 12 }} /> Mã giảm giá
      </label>

      {appliedCode ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 10, background: '#f0fdf4', border: '1.5px solid #86efac' }}>
          <Check style={{ width: 14, height: 14, color: '#22c55e', flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#15803d', fontFamily: 'monospace' }}>{appliedCode}</span>
            {appliedDiscount > 0 && <span style={{ fontSize: 12, color: '#16a34a', marginLeft: 8 }}>— Giảm {appliedDiscount.toLocaleString()}đ</span>}
          </div>
          <button onClick={onRemove} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}>
            <X style={{ width: 16, height: 16, color: '#9ca3af' }} />
          </button>
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Input
              value={manualCode}
              onChange={e => setManualCode(e.target.value.toUpperCase())}
              placeholder="Nhập mã giảm giá..."
              className="rounded-xl text-sm flex-1"
              onKeyDown={e => e.key === 'Enter' && applyManual()}
            />
            <Button onClick={applyManual} disabled={applying} variant="outline" className="rounded-xl shrink-0" style={{ fontSize: 13 }}>
              Áp dụng
            </Button>
            {activeVouchers.length > 0 && (
              <button
                type="button"
                onClick={() => setExpanded(v => !v)}
                style={{ width: 36, height: 36, borderRadius: 10, border: `1.5px solid ${T.border}`, background: expanded ? T.surface : T.card, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, transition: 'all 0.2s' }}
              >
                {expanded ? <ChevronDown style={{ width: 16, height: 16, color: T.gold }} /> : <ChevronRight style={{ width: 16, height: 16, color: T.gold }} />}
              </button>
            )}
          </div>

          {expanded && activeVouchers.length > 0 && (
            <div style={{ marginTop: 8, borderRadius: 12, border: `1.5px solid ${T.border}`, background: '#FFFCF8', overflow: 'hidden' }}>
              <div style={{ padding: '8px 12px', borderBottom: `1px solid ${T.border}`, background: T.surface }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: T.text, margin: 0 }}>Voucher của bạn ({activeVouchers.length})</p>
              </div>
              {activeVouchers.map((v, i) => (
                <div key={v.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderBottom: i < activeVouchers.length - 1 ? `1px solid ${T.border}` : 'none' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 700, color: T.dark, fontFamily: 'monospace', margin: 0, letterSpacing: 0.5 }}>{v.code}</p>
                    <p style={{ fontSize: 11, color: T.eyebrow, margin: '1px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {v.discount_type === 'percent' ? `Giảm ${v.discount_value}%` : `Giảm ${Number(v.discount_value).toLocaleString()}đ`}
                      {v.expiry_date && ` · HSD: ${format(parseISO(v.expiry_date), 'dd/MM')}`}
                    </p>
                  </div>
                  <button
                    onClick={() => selectVoucher(v)}
                    style={{ padding: '5px 12px', borderRadius: 99, fontSize: 11, fontWeight: 700, border: `1px solid ${T.dark}`, background: T.dark, color: '#FAF3EB', cursor: 'pointer', flexShrink: 0 }}
                  >
                    Chọn
                  </button>
                </div>
              ))}
            </div>
          )}

          {expanded && activeVouchers.length === 0 && (
            <p style={{ marginTop: 8, fontSize: 12, color: T.eyebrow, textAlign: 'center', fontStyle: 'italic' }}>
              Bạn chưa có voucher nào. Đổi điểm để nhận voucher!
            </p>
          )}
        </div>
      )}
    </div>
  );
}