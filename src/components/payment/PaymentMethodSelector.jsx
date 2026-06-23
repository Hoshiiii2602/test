import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ChevronDown, ChevronUp } from 'lucide-react';

const DEFAULT_ENABLED = ['cod', 'bank', 'vietqr'];

function copyToClipboard(text, message) {
  navigator.clipboard.writeText(text).then(() => toast.success(message));
}

function BankTransferCard({ bank, orderCode }) {
  return (
    <div className="mt-3 bg-[#FDF6EC] rounded-xl border border-[#EDD9C0] p-4 space-y-2 text-sm">
      <div className="flex items-center gap-2 mb-2">
        {(bank.logo_url || bank.bank_id) && (
          <img
            src={bank.logo_url || `https://img.vietqr.io/img/${bank.bank_id}-nocards.png`}
            alt={bank.bank_name}
            className="w-8 h-8 object-contain rounded-md"
            onError={e => e.target.style.display = 'none'}
          />
        )}
        <span className="font-bold text-[#3D1C02]">🏦 {bank.bank_name}</span>
      </div>
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-gray-500 text-xs">STK:</span>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold">{bank.account_number}</span>
            <button
              onClick={() => copyToClipboard(bank.account_number, 'Đã copy STK ✓')}
              className="text-[10px] bg-white border border-[#EDD9C0] rounded px-1.5 py-0.5 text-[#C47A2B] font-semibold"
            >Copy</button>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-500 text-xs">Tên:</span>
          <span className="font-semibold">{bank.account_name}</span>
        </div>
        {bank.branch && (
          <div className="flex items-center justify-between">
            <span className="text-gray-500 text-xs">Chi nhánh:</span>
            <span>{bank.branch}</span>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-[#EDD9C0] pt-2 mt-1">
          <span className="text-gray-500 text-xs">Nội dung CK:</span>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-[#3D1C02]">{orderCode}</span>
            <button
              onClick={() => copyToClipboard(orderCode, 'Đã copy nội dung ✓')}
              className="text-[10px] bg-white border border-[#EDD9C0] rounded px-1.5 py-0.5 text-[#C47A2B] font-semibold"
            >Copy</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function VietQRCard({ bank, orderCode, amount }) {
  const qrUrl = bank?.bank_id
    ? `https://img.vietqr.io/image/${bank.bank_id}-${bank.account_number}-compact2.png?amount=${amount}&addInfo=${encodeURIComponent(orderCode)}&accountName=${encodeURIComponent(bank.account_name)}`
    : null;

  const handleDownload = () => {
    if (!qrUrl) return;
    const link = document.createElement('a');
    link.href = qrUrl;
    link.download = `VietQR-${orderCode}.png`;
    link.target = '_blank';
    link.click();
  };

  return (
    <div className="mt-3 flex flex-col items-center gap-3">
      {qrUrl ? (
        <>
          <img src={qrUrl} alt="VietQR" className="w-48 h-48 rounded-xl border border-[#EDD9C0]" />
          <p className="text-xs text-gray-500 text-center">Quét bằng app ngân hàng bất kỳ để chuyển khoản</p>
          <button onClick={handleDownload} className="text-xs bg-[#3D1C02] text-[#E8B84B] rounded-xl px-4 py-2 font-semibold">
            ⬇️ Tải QR
          </button>
        </>
      ) : (
        <p className="text-xs text-gray-400">Chưa có thông tin ngân hàng để tạo VietQR</p>
      )}
    </div>
  );
}

function WalletCard({ methodType, config, orderCode, amount }) {
  const walletNames = { momo: 'MoMo', zalopay: 'ZaloPay', shopee: 'ShopeePay' };
  const walletName = walletNames[methodType] || '';
  const deepLinks = { momo: 'momo://', zalopay: 'zalopay://', shopee: 'shopeepay://' };
  const qrSrc = config?.qr_url || config?.qr_image;

  return (
    <div className="mt-3 bg-[#FDF6EC] rounded-xl border border-[#EDD9C0] p-4 space-y-3">
      {config?.phone && (
        <div className="text-sm space-y-1">
          <p><span className="text-gray-500 text-xs">Số điện thoại ví:</span> <span className="font-bold">{config.phone}</span></p>
          <p><span className="text-gray-500 text-xs">Tên TK:</span> <span className="font-medium">{config.name}</span></p>
        </div>
      )}
      {qrSrc ? (
        <div className="flex justify-center">
          <img src={qrSrc} alt="QR" className="w-48 h-48 object-contain rounded-xl border border-[#EDD9C0]" />
        </div>
      ) : (
        <div className="flex justify-center">
          <div className="w-48 h-48 rounded-xl border border-dashed border-[#EDD9C0] flex items-center justify-center text-center p-4">
            <p className="text-xs text-gray-400">Admin chưa cấu hình mã QR</p>
          </div>
        </div>
      )}
      <p className="text-xs text-gray-500 text-center">
        Chuyển đúng <span className="font-bold text-[#3D1C02]">{amount.toLocaleString()}đ</span> · Ghi nội dung: <span className="font-mono font-bold">{orderCode}</span>
      </p>
      {deepLinks[methodType] && (
        <a href={deepLinks[methodType]} className="block text-center text-xs bg-[#3D1C02] text-[#E8B84B] rounded-xl py-2 font-semibold">
          Mở app {walletName}
        </a>
      )}
    </div>
  );
}

// ─── Method row ──────────────────────────────────────────────
function MethodRow({ type, meta, isSelected, logoSrc, onSelect, children, noBorder }) {
  return (
    <div>
      <button
        onClick={() => onSelect(type)}
        className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors ${isSelected ? 'bg-[#FDF6EC]' : 'hover:bg-gray-50'} ${noBorder ? '' : 'border-t border-border'}`}
      >
        {/* Radio */}
        <div style={{
          width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
          border: `2px solid ${isSelected ? '#C47A2B' : '#CCC'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {isSelected && <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#C47A2B' }} />}
        </div>

        {/* Icon or logo */}
        {logoSrc ? (
          <img src={logoSrc} alt={type} className="w-8 h-8 object-contain rounded-md bg-white" onError={e => { e.target.style.display = 'none'; }} />
        ) : (
          <span className="text-xl">{meta.icon}</span>
        )}

        {/* Labels */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-[#3D1C02]">{meta.label}</p>
          {meta.sublabel && <p className="text-xs text-gray-400 mt-0.5">{meta.sublabel}</p>}
        </div>

        {isSelected && <span className="text-[#C47A2B] text-base font-bold shrink-0">✓</span>}
      </button>
      {isSelected && children && <div className="px-4 pb-4">{children}</div>}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────
const PRIMARY_TYPES = ['cod', 'bank'];

const METHOD_META = {
  cod:     { label: 'Thanh toán khi nhận hàng (COD)', icon: '💵', sublabel: 'Trả tiền mặt khi nhận hàng' },
  bank:    { label: 'Chuyển khoản ngân hàng', icon: '🏦', sublabel: 'VietQR · Chuyển khoản thủ công' },
  vietqr:  { label: 'Quét mã VietQR', icon: '📱', sublabel: 'Quét mã bằng app ngân hàng' },
  momo:    { label: 'MoMo', icon: '💜', sublabel: 'Ví điện tử MoMo' },
  zalopay: { label: 'ZaloPay', icon: '🔵', sublabel: 'Ví điện tử ZaloPay' },
  shopee:  { label: 'ShopeePay', icon: '🟠', sublabel: 'Ví điện tử ShopeePay' },
};

export default function PaymentMethodSelector({ value, onChange, orderCode, amount }) {
  const [showMore, setShowMore] = useState(false);

  const { data: paymentSettings = [] } = useQuery({
    queryKey: ['payment-settings-public'],
    queryFn: () => base44.entities.PaymentSettings.list(),
  });

  const { data: banks = [] } = useQuery({
    queryKey: ['bank-accounts-public'],
    queryFn: () => base44.entities.BankAccount.filter({ is_active: true }),
  });

  const isEnabled = (type) => {
    const s = paymentSettings.find(p => p.method_type === type);
    if (s) return s.is_enabled;
    return DEFAULT_ENABLED.includes(type);
  };

  const getConfig = (type) => {
    const s = paymentSettings.find(p => p.method_type === type);
    if (s?.config_json) { try { return JSON.parse(s.config_json); } catch { return null; } }
    return null;
  };

  const getLogo = (type) => {
    if (type === 'bank' || type === 'vietqr') return banks.find(b => b.is_default || b.is_active)?.logo_url || null;
    return getConfig(type)?.logo_url || null;
  };

  const defaultBank = banks.find(b => b.is_default) || banks[0];

  const enabledPrimary = PRIMARY_TYPES.filter(isEnabled);
  const enabledSecondary = Object.keys(METHOD_META).filter(t => !PRIMARY_TYPES.includes(t) && isEnabled(t));

  const selectedSecondary = enabledSecondary.find(t => t === value);

  const renderMethodDetails = (type) => {
    if (type === 'bank' && defaultBank) return <BankTransferCard bank={defaultBank} orderCode={orderCode || ''} />;
    if (type === 'vietqr' && defaultBank) return <VietQRCard bank={defaultBank} orderCode={orderCode || ''} amount={amount || 0} />;
    if (['momo', 'zalopay', 'shopee'].includes(type)) return <WalletCard methodType={type} config={getConfig(type)} orderCode={orderCode || ''} amount={amount || 0} />;
    return null;
  };

  return (
    <div style={{ background: 'white', borderRadius: 12, overflow: 'hidden', border: '1px solid #EDE4D8' }}>
      {/* Header */}
      <div style={{ padding: '10px 16px', fontSize: 13, fontWeight: 600, color: '#3D1C02', background: '#FDF6EC', borderBottom: '1px solid #EDE4D8' }}>
        Phương thức thanh toán
      </div>

      {/* Primary methods — always visible */}
      {enabledPrimary.map((type, i) => (
        <MethodRow
          key={type}
          type={type}
          meta={METHOD_META[type]}
          isSelected={value === type}
          logoSrc={getLogo(type)}
          onSelect={onChange}
          noBorder={i === 0}
        >
          {renderMethodDetails(type)}
        </MethodRow>
      ))}

      {/* Selected secondary indicator (collapsed state) */}
      {!showMore && selectedSecondary && (
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-border bg-[#FDF6EC]">
          <span className="text-sm text-[#3D1C02]">✓ {METHOD_META[selectedSecondary]?.label} đã chọn</span>
          <button onClick={() => setShowMore(true)} className="text-xs text-[#C47A2B] font-semibold">Đổi →</button>
        </div>
      )}

      {/* Expand/collapse toggle */}
      {enabledSecondary.length > 0 && (
        <button
          onClick={() => setShowMore(v => !v)}
          className="w-full flex items-center justify-center gap-1.5 py-3 border-t border-border text-[#C47A2B] text-xs font-medium hover:bg-gray-50 transition-colors"
          style={{ background: '#FDFAF7' }}
        >
          {showMore ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          {showMore ? 'Ẩn bớt' : `Xem thêm phương thức khác (${enabledSecondary.length})`}
        </button>
      )}

      {/* Secondary methods — collapsible */}
      {showMore && (
        <div style={{ borderTop: '1px dashed #E8B84B' }}>
          {enabledSecondary.map(type => (
            <MethodRow
              key={type}
              type={type}
              meta={METHOD_META[type]}
              isSelected={value === type}
              logoSrc={getLogo(type)}
              onSelect={onChange}
            >
              {renderMethodDetails(type)}
            </MethodRow>
          ))}
        </div>
      )}
    </div>
  );
}