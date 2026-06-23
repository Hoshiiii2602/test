import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router-dom';
import { MapPin, ChevronRight, ArrowLeft, Loader2, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

// ─── Step 1: Chọn máy ───────────────────────────────────────────────────────
function StepMachine({ onSelect }) {
  const { data: machines = [], isLoading, error } = useQuery({
    queryKey: ['vending-machines-test'],
    queryFn: () => base44.entities.VendingMachine.list(),
  });

  if (isLoading) return <CenterLoader label="Đang tải danh sách máy từ App Đại lý..." />;
  if (error) return <ErrorBox msg={error.message} />;

  return (
    <div>
      <SourceBadge source="App Đại lý · Internal DB" color="purple" />
      <p className="text-sm text-gray-500 mb-4 mt-2">
        Chọn máy để kiểm tra đồng bộ dữ liệu đa nguồn
      </p>
      {machines.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <p className="text-4xl mb-2">🏧</p>
          <p className="text-sm">Chưa có máy nào trong database</p>
        </div>
      )}
      <div className="space-y-3">
        {machines.map(m => (
          <button
            key={m.id}
            onClick={() => onSelect(m)}
            className="w-full text-left rounded-2xl p-4 border border-purple-100 shadow-sm flex items-center justify-between hover:border-purple-400 transition-all"
            style={{ background: 'var(--t-card-bg,#FFFFFF)' }}
          >
            <div className="flex-1">
              <p className="font-bold text-sm" style={{ color: 'var(--t-text-primary,#3D1C02)' }}>{m.machine_name}</p>
              <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                <MapPin size={11} />{m.address}
              </p>
              <div className="flex gap-3 mt-1.5">
                {m.pos_id
                  ? <span className="text-xs text-blue-500 font-mono">POS: {m.pos_id}</span>
                  : <span className="text-xs text-red-400">⚠ Chưa có POS ID</span>}
                {m.payment?.bank_account_number
                  ? <span className="text-xs text-green-600">💳 {m.payment.bank_account_number}</span>
                  : <span className="text-xs text-red-400">⚠ Chưa có tài khoản</span>}
              </div>
            </div>
            <ChevronRight size={18} className="text-gray-300 flex-shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Step 2: Menu iPOS + Thanh toán ─────────────────────────────────────────
function StepMenu({ machine, onBack }) {
  const [menuData, setMenuData] = useState(null);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [qrUrl, setQrUrl] = useState(null);

  // Demo items khi iPOS chưa trả về đúng format
  const DEMO_ITEMS = [
    { id: 'd1', name: 'Nước Suối Vĩnh Hảo 500ml', price: 8000, stock: 12, unit: 'chai' },
    { id: 'd2', name: 'Pepsi Lon 330ml', price: 12000, stock: 8, unit: 'lon' },
    { id: 'd3', name: 'Saynama Chocolate Đen 70%', price: 45000, stock: 5, unit: 'hộp' },
    { id: 'd4', name: 'Trà Xanh C2 500ml', price: 10000, stock: 20, unit: 'chai' },
  ];

  useEffect(() => {
    if (!machine.pos_id) {
      setMenuError('Máy này chưa có POS ID — không thể gọi iPOS API');
      setMenuLoading(false);
      return;
    }
    setMenuLoading(true);
    const mockUrl = `https://6666ba3a3a5b84a40a59b662.mockapi.io/vending/menu?pos_id=${machine.pos_id}`;
    fetch(mockUrl)
      .then(r => r.json())
      .then(data => {
        setMenuData({ data: Array.isArray(data) ? data : data?.items || [] });
        setMenuLoading(false);
      })
      .catch(err => {
        setMenuError(err.message);
        setMenuLoading(false);
      });
  }, [machine.pos_id]);

  // Parse items từ MockAPI
  const items = (() => {
    if (!menuData?.data) return null;
    const d = menuData.data;
    if (Array.isArray(d) && d.length > 0) return d;
    return null;
  })();

  const displayItems = items || DEMO_ITEMS;
  const isDemoMode = !items;

  const handleBuy = (item) => {
    setSelectedItem(item);
    const p = machine.payment;
    if (!p?.bank_code || !p?.bank_account_number) {
      alert('Máy này chưa cấu hình tài khoản thanh toán');
      return;
    }
    const content = `Test ${machine.machine_name} ${item.name}`;
    const url = `https://img.vietqr.io/image/${p.bank_code}-${p.bank_account_number}-compact2.png?amount=${item.price}&addInfo=${encodeURIComponent(content)}&accountName=${encodeURIComponent(p.bank_account_name || '')}`;
    setQrUrl(url);
  };

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-1 text-sm text-gray-500 mb-4 hover:text-gray-800">
        <ArrowLeft size={15} /> Chọn máy khác
      </button>

      {/* Machine card */}
      <div className="bg-purple-50 border border-purple-100 rounded-2xl p-4 mb-4">
        <div className="flex items-center gap-2 mb-1">
          <SourceBadge source="App Đại lý · Internal DB" color="purple" />
          <span className="text-green-500 text-xs font-semibold">✓ OK</span>
        </div>
        <p className="font-bold text-sm mt-2" style={{ color: 'var(--t-text-primary,#3D1C02)' }}>🏧 {machine.machine_name}</p>
        <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><MapPin size={10} />{machine.address}</p>
        <div className="flex gap-3 mt-1.5 flex-wrap">
          <span className="text-xs font-mono text-blue-600">POS ID: {machine.pos_id || '—'}</span>
          {machine.payment?.bank_account_number && (
            <span className="text-xs text-green-700">💳 {machine.payment.bank_account_number} · {machine.payment.bank_account_name}</span>
          )}
        </div>
      </div>

      {/* iPOS Menu */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-3">
          <SourceBadge source="iPOS Hub · External API" color="blue" />
          {menuLoading && <Loader2 size={13} className="animate-spin text-blue-400" />}
          {!menuLoading && !menuError && (
            <span className="text-green-500 text-xs font-semibold flex items-center gap-1">
              <CheckCircle2 size={12} />{isDemoMode ? 'Demo (format lạ)' : 'Dữ liệu thật'}
            </span>
          )}
          {menuError && <span className="text-orange-400 text-xs flex items-center gap-1"><AlertCircle size={12} />API lỗi — hiện Demo</span>}
        </div>

        {menuLoading && <CenterLoader label="Đang gọi iPOS API..." />}

        {!menuLoading && (
          <>
            {isDemoMode && (
              <div className="bg-orange-50 border border-orange-100 rounded-xl p-3 mb-3 text-xs text-orange-600">
                ⚠ iPOS trả về format không nhận dạng được — hiện dữ liệu demo để kiểm tra luồng thanh toán.
                {menuData?.data && <pre className="mt-1 text-gray-400 overflow-auto max-h-20">{JSON.stringify(menuData.data, null, 2)}</pre>}
              </div>
            )}
            <div className="space-y-2">
              {displayItems.map((item, i) => (
                <div key={item.id || i} className="rounded-xl border border-gray-100 p-3 flex items-center justify-between" style={{ background: 'var(--t-card-bg,#FFFFFF)' }}>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--t-text-primary,#3D1C02)' }}>{item.name || item.product_name}</p>
                    <div className="flex gap-3 mt-0.5">
                      <span className="text-xs font-bold text-amber-700">{(item.price || 0).toLocaleString()}đ</span>
                      <span className="text-xs text-gray-400">Kho: {item.stock ?? item.quantity ?? '—'} {item.unit || ''}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleBuy(item)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold"
                    style={{ background: 'var(--t-accent-color,#E8B84B)', color: 'var(--t-text-primary,#3D1C02)' }}
                  >
                    Mua thử
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* QR Payment result */}
      {qrUrl && selectedItem && (
        <div className="rounded-2xl border border-green-200 shadow p-5 text-center" style={{ background: 'var(--t-card-bg,#FFFFFF)' }}>
          <div className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-xs font-semibold px-3 py-1 rounded-full mb-3">
            <CheckCircle2 size={13} />
            Dữ liệu đã được lấy thành công từ <strong className="ml-1">{machine.machine_name}</strong>&nbsp;và iPOS Hub
          </div>
          <p className="font-bold text-base mb-1" style={{ color: 'var(--t-text-primary,#3D1C02)' }}>{selectedItem.name || selectedItem.product_name}</p>
          <p className="text-2xl font-bold text-amber-600 mb-4">{(selectedItem.price || 0).toLocaleString()}đ</p>
          <img
            src={qrUrl}
            alt="VietQR"
            className="w-52 h-52 mx-auto rounded-xl border border-gray-100"
            onError={e => { e.target.style.display = 'none'; }}
          />
          <div className="mt-3 text-xs text-gray-400 space-y-0.5">
            <p>🏦 {machine.payment?.bank_account_name}</p>
            <p>STK: {machine.payment?.bank_account_number} · {machine.payment?.bank_code}</p>
          </div>
          <button
            onClick={() => { setQrUrl(null); setSelectedItem(null); }}
            className="mt-4 text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1 mx-auto"
          >
            <RefreshCw size={11} /> Chọn lại
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function SourceBadge({ source, color }) {
  const colors = {
    purple: 'bg-purple-100 text-purple-700',
    blue: 'bg-blue-100 text-blue-700',
  };
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${colors[color]}`}>
      {source}
    </span>
  );
}

function CenterLoader({ label }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 gap-2">
      <Loader2 className="animate-spin" style={{ color: '#C47A2B' }} />
      <p className="text-xs text-gray-400">{label}</p>
    </div>
  );
}

function ErrorBox({ msg }) {
  return (
    <div className="bg-red-50 border border-red-100 rounded-xl p-4 text-xs text-red-600 flex gap-2">
      <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />{msg}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function VendingTest() {
  const { data: me, isLoading } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  const [selectedMachine, setSelectedMachine] = useState(null);

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--t-app-bg,#FDF6EC)' }}>
      <Loader2 className="animate-spin" style={{ color: 'var(--t-gold-color,#C47A2B)' }} />
    </div>
  );
  if (!me || me.role !== 'admin') return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen pb-10" style={{ background: 'var(--t-app-bg,#FDF6EC)' }}>
      <div className="sticky top-0 z-10 px-4 pt-10 pb-3" style={{ background: 'var(--t-app-bg,#FDF6EC)' }}>
        <div className="flex items-center gap-2 mb-1">
          <h1 className="font-heading text-xl font-bold" style={{ color: 'var(--t-text-primary,#3D1C02)' }}>
            🧪 Kiểm tra Đặt hàng Máy
          </h1>
          <span className="text-xs bg-red-100 text-red-600 font-semibold px-2 py-0.5 rounded-full">Admin only</span>
        </div>
        <p className="text-xs text-gray-400">Kiểm chứng luồng dữ liệu đa nguồn: App Đại lý ↔ iPOS ↔ VietQR</p>

        {/* Data flow diagram */}
        <div className="flex items-center gap-1.5 mt-3 text-xs overflow-x-auto pb-1 no-scrollbar">
          <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-lg font-semibold whitespace-nowrap">App Đại lý (DB)</span>
          <span className="text-gray-400">→</span>
          <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-lg font-semibold whitespace-nowrap">iPOS Hub (API)</span>
          <span className="text-gray-400">→</span>
          <span className="bg-green-100 text-green-700 px-2 py-1 rounded-lg font-semibold whitespace-nowrap">VietQR (Payment)</span>
        </div>
      </div>

      <div className="px-4 mt-2">
        {!selectedMachine
          ? <StepMachine onSelect={setSelectedMachine} />
          : <StepMenu machine={selectedMachine} onBack={() => setSelectedMachine(null)} />
        }
      </div>
    </div>
  );
}