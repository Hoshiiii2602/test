import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Eye, EyeOff, Save, Plus, Trash2, MapPin } from 'lucide-react';

// -- API Config Section --
const EMPTY_CONFIG = {
  ipos_gateway_url: '',
  ipos_access_token: '',
  dealer_app_api_key: '',
  vietqr_client_id: '',
  vietqr_api_key: '',
};

function ApiConfigSection() {
  const { toast } = useToast();
  const [config, setConfig] = useState(EMPTY_CONFIG);
  const [configId, setConfigId] = useState(null);
  const [show, setShow] = useState({});
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    base44.entities.VendingApiConfig.filter({ singleton_key: 'main' }).then(res => {
      if (res[0]) { setConfig(res[0]); setConfigId(res[0].id); }
    });
  }, []);

  const save = async () => {
    setSaving(true);
    const payload = { ...config, singleton_key: 'main', updated_at: new Date().toISOString() };
    if (configId) await base44.entities.VendingApiConfig.update(configId, payload);
    else { const r = await base44.entities.VendingApiConfig.create(payload); setConfigId(r.id); }
    toast({ title: '✅ Đã lưu cấu hình API', duration: 3000 });
    setSaving(false);
  };

  const testConnection = async () => {
    if (!config.ipos_gateway_url) {
      toast({ title: '⚠️ Vui lòng nhập iPOS Gateway URL trước', variant: 'destructive', duration: 3000 });
      return;
    }
    setTesting(true);
    try {
      const base = config.ipos_gateway_url.replace(/\/$/, '');
      const testUrl = `${base}/ipos/ws/partner/menu?pos_id=3160`;
      const res = await base44.functions.invoke('testIposConnection', {
        url: testUrl,
        token: config.ipos_access_token || '',
      });
      const d = res.data;
      if (d.status === 200) {
        toast({ title: '✅ Kết nối thành công (200 OK)', duration: 3000 });
      } else if (d.status) {
        toast({ title: `❌ Kết nối thất bại - Sai Endpoint (Mã lỗi: ${d.status})`, variant: 'destructive', duration: 3000 });
      } else {
        toast({ title: '❌ Không nhận được phản hồi từ iPOS', description: d.error, variant: 'destructive', duration: 3000 });
      }
    } catch (e) {
      toast({ title: '❌ Lỗi kết nối', description: e?.response?.data?.error || e.message, variant: 'destructive', duration: 3000 });
    }
    setTesting(false);
  };

  const textField = (label, key, placeholder, hint) => (
    <div className="mb-4">
      <label className="text-xs font-semibold text-gray-600 mb-1 block">{label}</label>
      {hint && <p className="text-xs text-gray-400 mb-1">{hint}</p>}
      <Input
        type="text"
        value={config[key] || ''}
        onChange={e => setConfig(c => ({ ...c, [key]: e.target.value }))}
        placeholder={placeholder}
        className="font-mono text-sm"
      />
    </div>
  );

  const secretField = (label, key, placeholder) => (
    <div className="mb-4">
      <label className="text-xs font-semibold text-gray-600 mb-1 block">{label}</label>
      <div className="flex gap-2">
        <Input
          type={show[key] ? 'text' : 'password'}
          value={config[key] || ''}
          onChange={e => setConfig(c => ({ ...c, [key]: e.target.value }))}
          placeholder={placeholder}
          className="font-mono text-sm flex-1"
        />
        <button
          onClick={() => setShow(s => ({ ...s, [key]: !s[key] }))}
          className="px-2 text-gray-400 hover:text-gray-700"
        >
          {show[key] ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="rounded-2xl border border-amber-100 shadow-sm mb-6 overflow-hidden" style={{ background: 'var(--t-card-bg,#FFFFFF)' }}>
      {/* Header */}
      <div className="px-5 py-4 border-b border-amber-50" style={{ background: 'var(--t-surface-color,#FDF6EC)' }}>
        <h2 className="font-bold text-base" style={{ color: '#3D1C02' }}>🔐 Cấu hình API</h2>
        <p className="text-xs text-gray-400 mt-0.5">Tất cả token được đọc động — không hardcode trong mã nguồn</p>
      </div>

      <div className="p-5">
        {/* iPOS Section */}
        <div className="mb-5 pb-5 border-b border-gray-100">
          <p className="text-xs font-bold text-blue-600 uppercase tracking-wide mb-3">iPOS Hub</p>
          {textField(
            'iPOS API Gateway URL',
            'ipos_gateway_url',
            'http://apitest.foodbook.vn',
            'Môi trường test: http://apitest.foodbook.vn'
          )}
          {secretField('iPOS Access Token', 'ipos_access_token', 'Nhập token kết nối iPOS...')}
          <button
            onClick={testConnection}
            disabled={testing}
            className="text-xs text-blue-500 hover:text-blue-700 flex items-center gap-1 font-medium"
          >
            {testing ? '⏳ Đang kiểm tra...' : '🔗 Kiểm tra kết nối iPOS'}
          </button>
        </div>

        {/* Dealer App Section */}
        <div className="mb-5 pb-5 border-b border-gray-100">
          <p className="text-xs font-bold text-purple-600 uppercase tracking-wide mb-3">🗄️ App Đại lý (Direct DB Access)</p>
          {secretField('API Key của App Đại lý', 'dealer_app_api_key', 'Nhập API Key để truy cập database App Đại lý...')}
          <div className="bg-purple-50 border border-purple-100 rounded-xl p-3 mt-1">
            <p className="text-xs text-gray-500">Dùng key này để đọc thẳng bảng <code className="bg-purple-100 px-1 rounded text-purple-700">VendingMachine</code> và <code className="bg-purple-100 px-1 rounded text-purple-700">PaymentConfig</code> từ database App Đại lý — không qua URL trung gian.</p>
          </div>
        </div>

        {/* VietQR Section */}
        <div className="mb-5">
          <p className="text-xs font-bold text-green-600 uppercase tracking-wide mb-3">VietQR / PayOS</p>
          {textField('VietQR Client ID', 'vietqr_client_id', 'Nhập Client ID...')}
          {secretField('VietQR API Key', 'vietqr_api_key', 'Nhập API Key...')}
        </div>

        <Button onClick={save} disabled={saving} className="w-full gap-2" style={{ background: 'var(--t-btn-primary-bg,#3D1C02)', color: 'var(--t-btn-primary-text,#E8B84B)' }}>
          <Save size={15} />{saving ? 'Đang lưu...' : 'Lưu tất cả cấu hình'}
        </Button>

        {config.updated_at && (
          <p className="text-xs text-gray-400 text-center mt-2">
            Cập nhật lần cuối: {new Date(config.updated_at).toLocaleString('vi-VN')}
          </p>
        )}
      </div>
    </div>
  );
}

// -- Vending Machine Management --
const EMPTY_MACHINE = { machine_name: '', address: '', latitude: '', longitude: '', pos_id: '', is_active: true, payment: { bank_code: '', bank_account_number: '', bank_account_name: '' } };

function MachineForm({ machine, onSave, onCancel }) {
  const [data, setData] = useState(machine);
  const set = (k, v) => setData(d => ({ ...d, [k]: v }));
  const setP = (k, v) => setData(d => ({ ...d, payment: { ...(d.payment || {}), [k]: v } }));

  return (
    <div className="bg-amber-50 rounded-xl p-4 border border-amber-200 mb-3">
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="col-span-2">
          <label className="text-xs font-semibold text-gray-500 mb-1 block">Tên máy *</label>
          <Input value={data.machine_name} onChange={e => set('machine_name', e.target.value)} placeholder="VD: Máy A1 - Tầng 1" />
        </div>
        <div className="col-span-2">
          <label className="text-xs font-semibold text-gray-500 mb-1 block">Địa chỉ *</label>
          <Input value={data.address} onChange={e => set('address', e.target.value)} placeholder="Số nhà, đường, quận..." />
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-500 mb-1 block">Latitude</label>
          <Input type="number" value={data.latitude} onChange={e => set('latitude', parseFloat(e.target.value))} placeholder="10.7769" />
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-500 mb-1 block">Longitude</label>
          <Input type="number" value={data.longitude} onChange={e => set('longitude', parseFloat(e.target.value))} placeholder="106.7009" />
        </div>
        <div className="col-span-2">
          <label className="text-xs font-semibold text-gray-500 mb-1 block">POS ID (iPOS)</label>
          <Input value={data.pos_id} onChange={e => set('pos_id', e.target.value)} placeholder="ID thiết bị trên iPOS Hub" />
        </div>
      </div>
      <div className="border-t border-amber-200 pt-3 mb-3">
        <p className="text-xs font-bold text-gray-600 mb-2">💳 Tài khoản nhận tiền</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Mã ngân hàng</label>
            <Input value={data.payment?.bank_code || ''} onChange={e => setP('bank_code', e.target.value)} placeholder="970436 (Vietcombank)" />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Số tài khoản</label>
            <Input value={data.payment?.bank_account_number || ''} onChange={e => setP('bank_account_number', e.target.value)} placeholder="1234567890" />
          </div>
          <div className="col-span-2">
            <label className="text-xs text-gray-500 mb-1 block">Tên chủ tài khoản</label>
            <Input value={data.payment?.bank_account_name || ''} onChange={e => setP('bank_account_name', e.target.value)} placeholder="NGUYEN VAN A" />
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        <Button onClick={() => onSave(data)} className="flex-1 text-sm" style={{ background: '#22c55e', color: 'white' }}>Lưu máy</Button>
        <Button variant="outline" onClick={onCancel} className="text-sm">Hủy</Button>
      </div>
    </div>
  );
}

function MachineList() {
  const [machines, setMachines] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => { base44.entities.VendingMachine.list().then(setMachines); }, []);

  const handleSave = async (data) => {
    if (editingId === 'new') {
      const r = await base44.entities.VendingMachine.create(data);
      setMachines(m => [...m, r]);
      setAdding(false);
    } else {
      await base44.entities.VendingMachine.update(editingId, data);
      setMachines(m => m.map(x => x.id === editingId ? { ...x, ...data } : x));
      setEditingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Xoá máy này?')) return;
    await base44.entities.VendingMachine.delete(id);
    setMachines(m => m.filter(x => x.id !== id));
  };

  return (
    <div className="rounded-2xl p-5 border border-amber-100 shadow-sm" style={{ background: 'var(--t-card-bg,#FFFFFF)' }}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-base" style={{ color: '#3D1C02' }}>🏧 Danh sách máy bán hàng</h2>
        <Button size="sm" onClick={() => { setAdding(true); setEditingId('new'); }} className="gap-1 text-xs" style={{ background: '#E8B84B', color: '#3D1C02' }}>
          <Plus size={13} />Thêm máy
        </Button>
      </div>
      {adding && editingId === 'new' && (
        <MachineForm machine={EMPTY_MACHINE} onSave={handleSave} onCancel={() => { setAdding(false); setEditingId(null); }} />
      )}
      {machines.length === 0 && !adding && (
        <p className="text-sm text-gray-400 text-center py-6">Chưa có máy nào. Thêm máy đầu tiên!</p>
      )}
      {machines.map(m => (
        editingId === m.id
          ? <MachineForm key={m.id} machine={m} onSave={handleSave} onCancel={() => setEditingId(null)} />
          : (
            <div key={m.id} className="flex items-start justify-between p-3 rounded-xl border border-gray-100 mb-2 bg-gray-50">
              <div>
                <p className="font-semibold text-sm" style={{ color: '#3D1C02' }}>{m.machine_name}</p>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><MapPin size={10} />{m.address}</p>
                {m.payment?.bank_account_number && (
                  <p className="text-xs text-gray-400 mt-0.5">💳 {m.payment.bank_account_number} · {m.payment.bank_account_name}</p>
                )}
                {m.pos_id && <p className="text-xs text-blue-400 mt-0.5">POS: {m.pos_id}</p>}
              </div>
              <div className="flex gap-1">
                <button onClick={() => setEditingId(m.id)} className="p-1.5 text-gray-400 hover:text-blue-500"><Save size={13} /></button>
                <button onClick={() => handleDelete(m.id)} className="p-1.5 text-gray-400 hover:text-red-500"><Trash2 size={13} /></button>
              </div>
            </div>
          )
      ))}
    </div>
  );
}

export default function VendingConfig() {
  const { data: me, isLoading } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });

  if (isLoading) return <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--t-app-bg,#FDF6EC)' }}><div className="w-8 h-8 border-4 border-amber-200 border-t-amber-700 rounded-full animate-spin" /></div>;
  if (!me || me.role !== 'admin') return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen p-4" style={{ background: 'var(--t-app-bg,#FDF6EC)' }}>
      <div className="max-w-lg mx-auto">
        <div className="mb-6 pt-4">
          <h1 className="font-heading text-2xl font-bold" style={{ color: '#3D1C02' }}>⚙️ Cấu hình Vending</h1>
          <p className="text-xs text-gray-400 mt-1">Trang nội bộ — không hiển thị với khách hàng</p>
        </div>
        <ApiConfigSection />
        <MachineList />
      </div>
    </div>
  );
}