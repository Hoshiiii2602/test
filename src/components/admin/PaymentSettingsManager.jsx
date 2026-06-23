import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { uploadImageFile } from '@/components/shared/ImageUpload';
import { Loader2 } from 'lucide-react';

const BANKS = [
  { name: 'Vietcombank', id: '970436' },
  { name: 'Techcombank', id: '970407' },
  { name: 'MB Bank', id: '970422' },
  { name: 'Agribank', id: '970405' },
  { name: 'BIDV', id: '970418' },
  { name: 'VPBank', id: '970432' },
  { name: 'ACB', id: '970416' },
  { name: 'TPBank', id: '970423' },
  { name: 'Sacombank', id: '970403' },
  { name: 'VietinBank', id: '970415' },
  { name: 'HDBank', id: '970437' },
  { name: 'SHB', id: '970443' },
  { name: 'Khác', id: '' },
];

const PAYMENT_METHODS = [
  { type: 'cod', label: '💵 COD – Thanh toán khi nhận hàng', configurable: false },
  { type: 'bank', label: '🏦 Chuyển khoản ngân hàng', configurable: false },
  { type: 'vietqr', label: '📱 Quét mã VietQR', configurable: false },
  { type: 'momo', label: '💜 MoMo', configurable: true },
  { type: 'zalopay', label: '🔵 ZaloPay', configurable: true },
  { type: 'shopee', label: '🟠 ShopeePay', configurable: true },
  { type: 'napas', label: '🟢 Thẻ NAPAS', configurable: false, soon: true },
  { type: 'visa', label: '💳 Visa/Mastercard/JCB', configurable: false, soon: true },
];

function UploadButton({ currentUrl, onUrl, maxMB = 2, label = 'Tải logo lên', previewSize = 60, previewFit = 'contain' }) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');
  const handle = async (file) => {
    if (!file) return;
    setErr(''); setUploading(true);
    try {
      const url = await uploadImageFile(file, maxMB, 800);
      onUrl(url);
    } catch (e) { setErr(e.message || 'Lỗi'); }
    finally { setUploading(false); }
  };
  return (
    <div className="flex items-center gap-3">
      {currentUrl ? (
        <div style={{ position: 'relative' }}>
          <img src={currentUrl} alt="preview" style={{ width: previewSize, height: previewSize, objectFit: previewFit, borderRadius: 8, border: '1px solid #EDD9C0', background: '#fff' }} />
          <button onClick={() => onUrl('')} style={{ position: 'absolute', top: -6, right: -6, width: 18, height: 18, borderRadius: '50%', background: '#EF4444', color: '#fff', border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
        </div>
      ) : (
        <div style={{ width: previewSize, height: previewSize, borderRadius: 8, background: '#F5F5F5', border: '1px solid #EDD9C0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>🖼️</div>
      )}
      <label className="cursor-pointer text-xs bg-[#FDF6EC] border border-[#C47A2B] text-[#C47A2B] rounded-lg px-3 py-2 font-semibold hover:bg-[#F5EDE4] flex items-center gap-1">
        {uploading ? <><Loader2 className="w-3 h-3 animate-spin" /> Đang tải...</> : `📁 ${currentUrl ? 'Đổi ảnh' : label}`}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={uploading} onChange={e => handle(e.target.files[0])} />
      </label>
      {err && <p className="text-[10px] text-red-500">{err}</p>}
    </div>
  );
}

function BankForm({ bank, onSave, onCancel }) {
  const [form, setForm] = useState(bank || {
    bank_name: 'Vietcombank',
    bank_id: '970436',
    account_number: '',
    account_name: '',
    branch: '',
    is_default: false,
    show_vietqr: true,
    is_active: true,
    logo_url: '',
  });

  const handleBankChange = (name) => {
    const found = BANKS.find(b => b.name === name);
    setForm(f => ({ ...f, bank_name: name, bank_id: found?.id || '' }));
  };

  return (
    <div className="bg-white rounded-2xl border border-[#EDD9C0] p-5 space-y-4">
      <h3 className="font-semibold text-[#3D1C02]">{bank ? 'Sửa tài khoản' : 'Thêm tài khoản mới'}</h3>
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Tên ngân hàng</label>
        <Select value={form.bank_name} onValueChange={handleBankChange}>
          <SelectTrigger className="rounded-xl h-9 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>
            {BANKS.map(b => <SelectItem key={b.id + b.name} value={b.name}>{b.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Logo ngân hàng</label>
        <UploadButton currentUrl={form.logo_url} onUrl={url => setForm(f => ({ ...f, logo_url: url }))} maxMB={2} label="Tải logo lên" />
      </div>
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Số tài khoản *</label>
        <Input value={form.account_number} onChange={e => setForm(f => ({ ...f, account_number: e.target.value }))} placeholder="0123456789" className="rounded-xl h-9 text-sm" />
      </div>
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Tên chủ tài khoản * (IN HOA)</label>
        <Input value={form.account_name} onChange={e => setForm(f => ({ ...f, account_name: e.target.value.toUpperCase() }))} placeholder="NGUYEN VAN A" className="rounded-xl h-9 text-sm" />
      </div>
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Chi nhánh</label>
        <Input value={form.branch || ''} onChange={e => setForm(f => ({ ...f, branch: e.target.value }))} placeholder="TP.HCM" className="rounded-xl h-9 text-sm" />
      </div>
      <div className="flex gap-4">
        <label className="flex items-center gap-2 cursor-pointer text-sm">
          <input type="checkbox" checked={form.show_vietqr} onChange={e => setForm(f => ({ ...f, show_vietqr: e.target.checked }))} className="rounded" />
          Hiển thị mã VietQR
        </label>
        <label className="flex items-center gap-2 cursor-pointer text-sm">
          <input type="checkbox" checked={form.is_default} onChange={e => setForm(f => ({ ...f, is_default: e.target.checked }))} className="rounded" />
          Đặt làm mặc định
        </label>
        <label className="flex items-center gap-2 cursor-pointer text-sm">
          <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} className="rounded" />
          Đang dùng
        </label>
      </div>
      <div className="flex gap-2 pt-1">
        <Button onClick={() => onSave(form)} className="flex-1 rounded-xl h-9 text-sm" style={{ background: '#3D1C02', color: '#E8B84B' }}>Lưu</Button>
        <Button variant="outline" onClick={onCancel} className="rounded-xl h-9 text-sm">Hủy</Button>
      </div>
    </div>
  );
}

function WalletConfigForm({ method, config, onSave, onCancel }) {
  const [form, setForm] = useState(config || { phone: '', name: '', logo_url: '', qr_url: '' });
  const walletShortName = method.label.split(' ')[1] || '';

  return (
    <div className="bg-white rounded-2xl border border-[#EDD9C0] p-4 space-y-4 mt-2">
      <p className="text-xs font-semibold text-[#3D1C02]">Cài đặt {method.label}</p>

      <div>
        <label className="text-xs text-gray-500 mb-1 block">Số điện thoại ví</label>
        <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="0901234567" className="h-8 text-sm rounded-xl" />
      </div>
      <div>
        <label className="text-xs text-gray-500 mb-1 block">Tên tài khoản ví</label>
        <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Nguyen Van A" className="h-8 text-sm rounded-xl" />
      </div>

      <div>
        <label className="text-xs text-gray-500 mb-2 block">Logo hiển thị</label>
        <UploadButton currentUrl={form.logo_url} onUrl={url => setForm(f => ({ ...f, logo_url: url }))} maxMB={2} label="Tải logo lên" />
      </div>

      <div>
        <label className="text-xs text-gray-500 mb-2 block">Mã QR thanh toán</label>
        {form.qr_url ? (
          <div className="flex items-start gap-3">
            <div style={{ position: 'relative' }}>
              <img src={form.qr_url} alt="qr" style={{ width: 150, height: 150, objectFit: 'contain', borderRadius: 8, border: '1px solid #EDD9C0', background: '#fff' }} />
              <button onClick={() => setForm(f => ({ ...f, qr_url: '' }))} style={{ position: 'absolute', top: -6, right: -6, width: 20, height: 20, borderRadius: '50%', background: '#EF4444', color: '#fff', border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
            </div>
            <UploadButton currentUrl="" onUrl={url => setForm(f => ({ ...f, qr_url: url }))} maxMB={2} label="Đổi QR" />
          </div>
        ) : (
          <UploadButton currentUrl="" onUrl={url => setForm(f => ({ ...f, qr_url: url }))} maxMB={2} label={`Tải QR lên (app ${walletShortName} → Nhận tiền)`} previewSize={150} />
        )}
      </div>

      <div className="flex gap-2">
        <Button onClick={() => onSave(form)} className="flex-1 h-8 text-xs rounded-xl" style={{ background: '#3D1C02', color: '#E8B84B' }}>Lưu</Button>
        <Button variant="outline" onClick={onCancel} className="h-8 text-xs rounded-xl">Hủy</Button>
      </div>
    </div>
  );
}

export default function PaymentSettingsManager() {
  const qc = useQueryClient();
  const [showBankForm, setShowBankForm] = useState(false);
  const [editingBank, setEditingBank] = useState(null);
  const [editingWallet, setEditingWallet] = useState(null);

  const { data: banks = [], refetch: refetchBanks } = useQuery({
    queryKey: ['admin-bank-accounts'],
    queryFn: () => base44.entities.BankAccount.list('-created_date'),
  });

  const { data: paymentSettings = [], refetch: refetchSettings } = useQuery({
    queryKey: ['admin-payment-settings'],
    queryFn: () => base44.entities.PaymentSettings.list(),
  });

  const getMethodSetting = (type) => paymentSettings.find(s => s.method_type === type);
  const isMethodEnabled = (type) => getMethodSetting(type)?.is_enabled ?? (type === 'cod' || type === 'bank' || type === 'vietqr');

  const toggleMethod = async (type, enabled) => {
    const existing = getMethodSetting(type);
    if (existing) {
      await base44.entities.PaymentSettings.update(existing.id, { is_enabled: enabled, updated_at: new Date().toISOString() });
    } else {
      await base44.entities.PaymentSettings.create({ method_type: type, is_enabled: enabled, updated_at: new Date().toISOString() });
    }
    refetchSettings();
  };

  const saveWalletConfig = async (type, config) => {
    const existing = getMethodSetting(type);
    const configStr = JSON.stringify(config);
    if (existing) {
      await base44.entities.PaymentSettings.update(existing.id, { config_json: configStr, is_enabled: true, updated_at: new Date().toISOString() });
    } else {
      await base44.entities.PaymentSettings.create({ method_type: type, is_enabled: true, config_json: configStr, updated_at: new Date().toISOString() });
    }
    refetchSettings();
    setEditingWallet(null);
  };

  const saveBank = async (form) => {
    if (editingBank?.id) {
      await base44.entities.BankAccount.update(editingBank.id, form);
    } else {
      await base44.entities.BankAccount.create(form);
    }
    refetchBanks();
    setShowBankForm(false);
    setEditingBank(null);
  };

  const deleteBank = async (id) => {
    if (confirm('Xóa tài khoản này?')) {
      await base44.entities.BankAccount.delete(id);
      refetchBanks();
    }
  };

  return (
    <div className="space-y-8">
      {/* Bank Accounts */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading text-lg font-bold text-[#3D1C02]">🏦 Tài khoản ngân hàng</h2>
          <Button
            onClick={() => { setEditingBank(null); setShowBankForm(true); }}
            className="h-8 text-xs rounded-xl px-3"
            style={{ background: '#3D1C02', color: '#E8B84B' }}
          >
            ➕ Thêm tài khoản mới
          </Button>
        </div>

        {(showBankForm && !editingBank) && (
          <div className="mb-4">
            <BankForm onSave={saveBank} onCancel={() => setShowBankForm(false)} />
          </div>
        )}

        {banks.length === 0 && !showBankForm && (
          <div className="bg-white rounded-2xl border border-dashed border-[#EDD9C0] p-8 text-center text-gray-400 text-sm">
            Chưa có tài khoản nào. Thêm tài khoản để khách có thể chuyển khoản.
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {banks.map(bank => (
            <div key={bank.id}>
              {editingBank?.id === bank.id ? (
                <BankForm bank={editingBank} onSave={saveBank} onCancel={() => setEditingBank(null)} />
              ) : (
                <div className="bg-white rounded-2xl border border-[#EDD9C0] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {(bank.logo_url || bank.bank_id) && (
                        <img
                          src={bank.logo_url || `https://img.vietqr.io/img/${bank.bank_id}-nocards.png`}
                          alt={bank.bank_name}
                          className="w-10 h-10 object-contain rounded-lg bg-gray-50"
                          onError={e => e.target.style.display = 'none'}
                        />
                      )}
                      <div>
                        <p className="font-bold text-sm text-[#3D1C02]">{bank.bank_name}</p>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${bank.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {bank.is_active ? 'Đang dùng' : 'Tắt'}
                        </span>
                        {bank.is_default && <span className="ml-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FFF3CD] text-[#C47A2B]">Mặc định</span>}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => setEditingBank(bank)} className="text-xs px-2 py-1 rounded-lg border border-gray-200 hover:bg-gray-50">✏️</button>
                      <button onClick={() => deleteBank(bank.id)} className="text-xs px-2 py-1 rounded-lg border border-red-100 hover:bg-red-50 text-red-500">🗑️</button>
                    </div>
                  </div>
                  <div className="text-sm space-y-1 bg-[#FDF6EC] rounded-xl p-3">
                    <p><span className="text-xs text-gray-500">STK:</span> <span className="font-mono font-bold">{bank.account_number}</span></p>
                    <p><span className="text-xs text-gray-500">Tên:</span> <span className="font-semibold">{bank.account_name}</span></p>
                    {bank.branch && <p><span className="text-xs text-gray-500">Chi nhánh:</span> {bank.branch}</p>}
                    {bank.show_vietqr && bank.bank_id && (
                      <p className="text-[10px] text-blue-500 mt-1">📱 VietQR: Bật</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Payment Methods Toggle */}
      <div>
        <h2 className="font-heading text-lg font-bold text-[#3D1C02] mb-4">💳 Phương thức thanh toán</h2>
        <div className="space-y-3">
          {PAYMENT_METHODS.map(method => {
            const enabled = isMethodEnabled(method.type);
            const setting = getMethodSetting(method.type);
            const config = setting?.config_json ? JSON.parse(setting.config_json) : null;
            return (
              <div key={method.type} className="bg-white rounded-2xl border border-[#EDD9C0] p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm text-[#3D1C02]">{method.label}</p>
                    {method.soon && !enabled && (
                      <span className="text-[10px] text-orange-500 font-medium">Sắp ra mắt</span>
                    )}
                    {method.configurable && config && (
                      <p className="text-[10px] text-gray-500 mt-0.5">SĐT: {config.phone} · {config.name}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {method.configurable && enabled && (
                      <button
                        onClick={() => setEditingWallet(editingWallet === method.type ? null : method.type)}
                        className="text-xs px-2 py-1 rounded-lg border border-gray-200 hover:bg-gray-50"
                      >
                        ⚙️ Cài đặt
                      </button>
                    )}
                    <button
                      onClick={() => toggleMethod(method.type, !enabled)}
                      disabled={method.soon}
                      style={{
                        width: 44,
                        height: 24,
                        borderRadius: 12,
                        background: enabled ? '#3D1C02' : '#E5E7EB',
                        position: 'relative',
                        border: 'none',
                        cursor: method.soon ? 'not-allowed' : 'pointer',
                        transition: 'background 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{
                        position: 'absolute',
                        top: 2,
                        left: enabled ? 22 : 2,
                        width: 20,
                        height: 20,
                        background: 'white',
                        borderRadius: '50%',
                        transition: 'left 0.2s',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                      }} />
                    </button>
                  </div>
                </div>
                {editingWallet === method.type && (
                  <WalletConfigForm
                    method={method}
                    config={config}
                    onSave={(cfg) => saveWalletConfig(method.type, cfg)}
                    onCancel={() => setEditingWallet(null)}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}