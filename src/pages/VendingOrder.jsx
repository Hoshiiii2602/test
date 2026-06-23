import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { MapPin, ChevronRight, ArrowLeft, Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

// ---- Step 1: Chọn máy ----
function MachineSelector({ onSelect }) {
  const { data: machines = [], isLoading } = useQuery({
    queryKey: ['vending-machines'],
    queryFn: () => base44.entities.VendingMachine.filter({ is_active: true }),
  });

  if (isLoading) return (
    <div className="flex justify-center py-16"><Loader2 className="animate-spin" style={{ color: 'var(--t-gold-color,#C47A2B)' }} /></div>
  );

  if (machines.length === 0) return (
    <div className="text-center py-16 text-gray-400">
      <p className="text-4xl mb-3">🏧</p>
      <p className="text-sm">Chưa có máy nào hoạt động</p>
    </div>
  );

  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">Chọn máy gần bạn để mua hàng</p>
      <div className="space-y-3">
        {machines.map(m => (
          <button
            key={m.id}
            onClick={() => onSelect(m)}
            className="w-full text-left rounded-2xl p-4 border border-amber-100 shadow-sm flex items-center justify-between hover:border-amber-400 transition-all"
            style={{ background: 'var(--t-card-bg,#FFFFFF)' }}
          >
            <div>
              <p className="font-bold text-sm" style={{ color: 'var(--t-text-primary,#3D1C02)' }}>{m.machine_name}</p>
              <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                <MapPin size={11} />{m.address}
              </p>
            </div>
            <ChevronRight size={18} className="text-gray-300" />
          </button>
        ))}
      </div>
    </div>
  );
}

// ---- Step 2: Nhập số tiền + sinh QR ----
function QRPayment({ machine, onBack }) {
  const [amount, setAmount] = useState('');
  const [qrUrl, setQrUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState('');

  const PRESET_AMOUNTS = [10000, 20000, 50000, 100000];

  const generateQR = async (amt) => {
    const a = parseInt(amt);
    if (!a || a <= 0) return;

    const p = machine.payment;
    if (!p?.bank_code || !p?.bank_account_number) {
      alert('Máy này chưa cấu hình tài khoản nhận tiền.');
      return;
    }

    setLoading(true);
    setQrUrl(null);

    const orderRef = `SNM${Date.now()}`;
    const content = note || `Thanh toan ${machine.machine_name} ${orderRef}`;

    // VietQR public API (không cần key cho mã QR tĩnh)
    const url = `https://img.vietqr.io/image/${p.bank_code}-${p.bank_account_number}-compact2.png?amount=${a}&addInfo=${encodeURIComponent(content)}&accountName=${encodeURIComponent(p.bank_account_name || '')}`;

    setQrUrl(url);
    setLoading(false);
  };

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-1 text-sm text-gray-500 mb-4 hover:text-gray-800">
        <ArrowLeft size={15} /> Chọn máy khác
      </button>

      {/* Machine info */}
      <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100 mb-4">
        <p className="font-bold text-sm" style={{ color: 'var(--t-text-primary,#3D1C02)' }}>🏧 {machine.machine_name}</p>
        <p className="text-xs text-gray-500 flex items-center gap-1 mt-1"><MapPin size={10} />{machine.address}</p>
        {machine.payment?.bank_account_name && (
          <p className="text-xs text-gray-400 mt-1">💳 {machine.payment.bank_account_name} · {machine.payment.bank_code}</p>
        )}
      </div>

      {/* Amount picker */}
      <div className="mb-4">
        <p className="text-sm font-semibold mb-2" style={{ color: 'var(--t-text-primary,#3D1C02)' }}>Chọn số tiền thanh toán</p>
        <div className="grid grid-cols-4 gap-2 mb-3">
          {PRESET_AMOUNTS.map(a => (
            <button
              key={a}
              onClick={() => setAmount(String(a))}
              className={`py-2 text-xs font-semibold rounded-xl border transition-all ${amount === String(a) ? 'border-amber-500 bg-amber-50 text-amber-800' : 'border-gray-200 bg-white text-gray-600'}`}
            >
              {a.toLocaleString()}đ
            </button>
          ))}
        </div>
        <div className="flex gap-2 items-center">
          <input
            type="number"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            placeholder="Hoặc nhập số tiền khác..."
            className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-amber-400"
          />
          <span className="text-sm text-gray-500">đ</span>
        </div>
      </div>

      {/* Note */}
      <div className="mb-4">
        <p className="text-xs text-gray-500 mb-1">Nội dung chuyển khoản (tuỳ chọn)</p>
        <input
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="Tự động điền nếu để trống"
          className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-amber-400"
        />
      </div>

      <Button
        onClick={() => generateQR(amount)}
        disabled={loading || !amount}
        className="w-full mb-5 gap-2 h-12 text-base font-bold"
        style={{ background: '#E8B84B', color: '#3D1C02' }}
      >
        {loading ? <Loader2 size={18} className="animate-spin" /> : '📱 Tạo mã QR thanh toán'}
      </Button>

      {/* QR Display */}
      {qrUrl && (
        <div className="bg-white rounded-2xl p-5 border border-amber-100 shadow text-center">
          <p className="text-xs text-gray-500 mb-1">Quét mã QR bằng app ngân hàng</p>
          <p className="font-bold text-lg mb-4" style={{ color: '#3D1C02' }}>
            {parseInt(amount).toLocaleString()}đ
          </p>
          <img
            src={qrUrl}
            alt="VietQR"
            className="w-56 h-56 mx-auto rounded-xl border border-gray-100"
            onError={e => { e.target.style.display = 'none'; }}
          />
          <div className="mt-4 text-xs text-gray-400 space-y-0.5">
            <p>🏦 {machine.payment?.bank_account_name}</p>
            <p>STK: {machine.payment?.bank_account_number}</p>
          </div>
          <button
            onClick={() => generateQR(amount)}
            className="mt-4 flex items-center gap-1 mx-auto text-xs text-amber-600 hover:text-amber-800"
          >
            <RefreshCw size={12} /> Tạo lại mã
          </button>
        </div>
      )}
    </div>
  );
}

// ---- Main Page ----
export default function VendingOrder() {
  const [selectedMachine, setSelectedMachine] = useState(null);

  return (
    <div className="min-h-screen pb-8" style={{ background: '#FDF6EC' }}>
      {/* Header */}
      <div className="sticky top-0 z-10 px-4 pt-10 pb-4" style={{ background: '#FDF6EC' }}>
        <h1 className="font-heading text-2xl font-bold" style={{ color: '#3D1C02' }}>
          🏧 Mua hàng tại máy
        </h1>
        <p className="text-xs text-gray-400 mt-0.5">Thanh toán nhanh qua QR Code</p>
      </div>

      <div className="px-4">
        {!selectedMachine
          ? <MachineSelector onSelect={setSelectedMachine} />
          : <QRPayment machine={selectedMachine} onBack={() => setSelectedMachine(null)} />
        }
      </div>
    </div>
  );
}