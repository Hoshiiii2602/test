import React, { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Gift, ArrowLeft, Star, ChevronRight, History } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import RewardCard from '@/components/rewards/RewardCard';
import EmptyState from '@/components/shared/EmptyState';
import { format } from 'date-fns';
import { useAuth } from '@/lib/AuthContext';

const T = {
  bg: '#DEF6F5', text: '#000000ff', eyebrow: '#B08D6A', gold: '#2E9E9A',
  card: '#FFFFFF', border: '#5CC8C4', surface: '#FFFFFF', dark: '#2E9E9A ',
};

const TABS = [
  { id: 'rewards', label: 'Phần thưởng' },
  { id: 'history', label: 'Đã đổi' },
];

function RewardForm({ reward, onSave, onClose }) {
  const fileRef = useRef();
  const [form, setForm] = useState({
    name: reward?.name || '',
    description: reward?.description || '',
    applicable_for: reward?.applicable_for || '',
    points_required: reward?.points_required || '',
    icon: reward?.icon || '🎁',
    image_url: reward?.image_url || '',
    quantity: reward?.quantity || '',
    is_active: reward?.is_active !== false,
  });
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (file) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('Ảnh tối đa 2MB'); return; }
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm(p => ({ ...p, image_url: file_url, icon: '' }));
    setUploading(false);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 2000, display: 'flex', alignItems: 'flex-end' }}>
      <div style={{ background: 'white', borderRadius: '20px 20px 0 0', padding: 20, width: '100%', maxHeight: '90vh', overflowY: 'auto', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: '#3D1C02' }}>{reward ? '✏️ Sửa phần thưởng' : '➕ Thêm phần thưởng'}</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#888' }}>✕</button>
        </div>

        {/* Image/Icon */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: '#3D1C02', display: 'block', marginBottom: 8 }}>🖼️ Hình ảnh / Icon</label>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div style={{ width: 72, height: 72, borderRadius: 12, background: '#FDF6EC', border: '2px dashed #C47A2B', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
              {form.image_url ? <img src={form.image_url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 32 }}>{form.icon || '🎁'}</span>}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, color: '#888', background: '#FDF6EC', padding: '6px 10px', borderRadius: 6, marginBottom: 8, border: '1px dashed #C47A2B' }}>
                Kích thước: <strong>400x400px</strong> · Tỷ lệ: <strong>1:1</strong> · Tối đa: <strong>2MB</strong><br />
                <span style={{ color: '#C47A2B' }}>App tự cắt ảnh về đúng tỷ lệ 1:1</span>
              </div>
              <button onClick={() => fileRef.current?.click()} disabled={uploading} style={{ width: '100%', padding: '8px', background: '#3D1C02', color: '#E8B84B', border: 'none', borderRadius: 8, fontSize: 12, cursor: 'pointer', marginBottom: 8 }}>
                {uploading ? '⏳ Đang tải...' : '📷 Tải ảnh lên'}
              </button>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => handleUpload(e.target.files[0])} />
              <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>Hoặc nhập emoji icon:</div>
              <input value={form.icon} onChange={e => setForm(p => ({ ...p, icon: e.target.value, image_url: '' }))}
                placeholder="🎁" style={{ width: '100%', padding: '8px', border: '1px solid #E8D5C0', borderRadius: 8, fontSize: 20, textAlign: 'center', boxSizing: 'border-box' }} />
              <div style={{ fontSize: 10, color: '#aaa', marginTop: 4 }}>🎁 🎀 🍫 🎂 💝 🎊 🏷️ 🚚 💰</div>
            </div>
          </div>
        </div>

        {[
          { label: 'Tên phần thưởng *', key: 'name', placeholder: 'VD: Voucher giảm 50k' },
          { label: 'Mô tả', key: 'description', placeholder: 'Mô tả ngắn' },
          { label: 'Điểm cần đổi *', key: 'points_required', placeholder: 'VD: 500', type: 'number' },
          { label: 'Số lượng (trống = không giới hạn)', key: 'quantity', placeholder: 'VD: 100', type: 'number' },
          { label: 'Có thể áp dụng cho', key: 'applicable_for', placeholder: 'VD: Tất cả sản phẩm, Đơn hàng trên 200k...' },
        ].map(f => (
          <div key={f.key} style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: '#3D1C02', display: 'block', marginBottom: 6 }}>{f.label}</label>
            <input type={f.type || 'text'} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
              placeholder={f.placeholder} style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #E8D5C0', borderRadius: 10, fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
          </div>
        ))}

        {/* Active toggle */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: '#FDF6EC', borderRadius: 10, marginBottom: 20 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#3D1C02' }}>Hiển thị cho khách hàng</span>
          <div onClick={() => setForm(p => ({ ...p, is_active: !p.is_active }))}
            style={{ width: 44, height: 24, borderRadius: 12, background: form.is_active ? '#C47A2B' : '#CCC', position: 'relative', cursor: 'pointer', transition: 'background 0.2s' }}>
            <div style={{ position: 'absolute', top: 2, left: form.is_active ? 22 : 2, width: 20, height: 20, borderRadius: '50%', background: 'white', transition: 'left 0.2s' }} />
          </div>
        </div>

        <button onClick={() => onSave(form)} style={{ width: '100%', padding: 14, background: '#3D1C02', color: '#E8B84B', border: 'none', borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
          💾 Lưu phần thưởng
        </button>
      </div>
    </div>
  );
}

export default function Rewards() {
  const { user: authUser } = useAuth();
  const [activeTab, setActiveTab] = useState('rewards');
  const [confirmReward, setConfirmReward] = useState(null);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [manageMode, setManageMode] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingReward, setEditingReward] = useState(null);

  const { data: me, refetch: refetchMe } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  const { data: allRewards = [], refetch: refetchRewards } = useQuery({
    queryKey: ['rewards-all'],
    queryFn: () => base44.entities.Reward.list('-created_date'),
  });
  const { data: redemptions = [], refetch: refetchRedemptions } = useQuery({
    queryKey: ['redemptions', me?.id],
    queryFn: () => base44.entities.Redemption.filter({ user_id: me?.id }, '-created_date'),
    enabled: !!me?.id,
  });

  const userRole = authUser?.role || me?.role || '';
  const canManage = ['admin', 'manager', 'store_manager'].includes(userRole);
  console.log('[Rewards] role:', userRole, 'canManage:', canManage);

  const rewards = manageMode ? allRewards : allRewards.filter(r => r.is_active);

  const handleRedeem = async () => {
    if (!confirmReward || !me) return;
    setIsRedeeming(true);
    const newPoints = me.points - confirmReward.points_required;
    await base44.entities.Redemption.create({ user_id: me.id, reward_id: confirmReward.id, reward_name: confirmReward.name, points_spent: confirmReward.points_required, status: 'completed' });
    await base44.entities.Transaction.create({ user_id: me.id, type: 'redeem', points: -confirmReward.points_required, description: `Đổi thưởng: ${confirmReward.name}`, balance_after: newPoints });
    if (confirmReward.quantity != null) await base44.entities.Reward.update(confirmReward.id, { quantity: confirmReward.quantity - 1 });
    await base44.auth.updateMe({ points: newPoints });
    await refetchMe(); await refetchRedemptions();
    setConfirmReward(null); setIsRedeeming(false);
    toast.success(`Đã đổi "${confirmReward.name}"!`);
  };

  const handleSave = async (formData) => {
    const data = { ...formData, points_required: Number(formData.points_required), quantity: formData.quantity !== '' ? Number(formData.quantity) : null };
    if (editingReward?.id) {
      await base44.entities.Reward.update(editingReward.id, data);
      toast.success('Đã cập nhật phần thưởng');
    } else {
      await base44.entities.Reward.create(data);
      toast.success('Đã thêm phần thưởng mới');
    }
    await refetchRewards();
    setShowForm(false); setEditingReward(null);
  };

  const handleDelete = async (id) => {
    if (!confirm('Bạn có chắc muốn xóa phần thưởng này?')) return;
    await base44.entities.Reward.delete(id);
    await refetchRewards();
    toast.success('Đã xóa phần thưởng');
  };

  const handleToggleActive = async (reward) => {
    await base44.entities.Reward.update(reward.id, { is_active: !reward.is_active });
    await refetchRewards();
    toast.success(reward.is_active ? 'Đã ẩn phần thưởng' : 'Đã hiện phần thưởng');
  };

  return (
    <div style={{ background: T.bg, minHeight: '100vh', maxWidth: 480, margin: '0 auto', paddingBottom: 100 }} className="page-enter">

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '40px 24px 0' }}>
        <Link to="/" style={{ width: 40, height: 40, borderRadius: '50%', background: T.card, border: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', flexShrink: 0 }}>
          <ArrowLeft style={{ width: 16, height: 16, color: T.text }} />
        </Link>
        <div style={{ flex: 1 }}>
          <p style={{ margin: 0, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: T.eyebrow }}>ĐỔI THƯỞNG</p>
          <h1 style={{ margin: '4px 0 0', fontSize: 22, fontWeight: 800, color: T.text, fontFamily: 'var(--font-heading)', lineHeight: 1.0 }}>Phần thưởng</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: T.surface, padding: '6px 12px', borderRadius: 99, border: `1px solid ${T.border}`, flexShrink: 0 }}>
          <Star style={{ width: 12, height: 12, color: T.gold, fill: T.gold }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: T.gold }}>{(me?.points || 0).toLocaleString()}</span>
        </div>
      </div>

      {/* Manager banner */}
      {canManage && (
        <div style={{ margin: '20px 24px 0', background: 'linear-gradient(135deg, #3D1C02, #6B3A1F)', borderRadius: 12, padding: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ color: '#E8B84B', fontSize: 13, fontWeight: 700 }}>⚙️ Chế độ quản lý</div>
            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, marginTop: 2 }}>Thêm, sửa, xóa phần thưởng</div>
          </div>
          <button onClick={() => setManageMode(m => !m)}
            style={{ background: manageMode ? '#E8B84B' : 'rgba(255,255,255,0.15)', color: manageMode ? '#3D1C02' : '#E8B84B', border: '1.5px solid #E8B84B', borderRadius: 20, padding: '8px 16px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
            {manageMode ? '✓ Đang quản lý' : 'Bật quản lý'}
          </button>
        </div>
      )}

      {/* Tab bar */}
      <div style={{ paddingInline: 24, marginTop: 24, marginBottom: 28 }}>
        <div style={{ display: 'flex', gap: 3, padding: 3, background: T.surface, borderRadius: 99 }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              style={{ flex: 1, paddingBlock: 9, borderRadius: 99, fontSize: 13, fontWeight: 700, border: 'none', cursor: 'pointer', transition: 'background 0.2s, color 0.2s', background: activeTab === t.id ? T.dark : 'transparent', color: activeTab === t.id ? '#FAF3EB' : T.eyebrow }}
            >{t.label}</button>
          ))}
        </div>
      </div>

      {activeTab === 'rewards' && (
        <div style={{ paddingInline: 24 }}>
          {/* Gift banner */}
          <Link to="/gift-order" className="active:scale-[0.98] transition-transform"
            style={{ display: 'flex', alignItems: 'center', gap: 14, borderRadius: 16, padding: '14px 16px', textDecoration: 'none', background: T.surface, border: `1px solid ${T.border}`, marginBottom: 20 }}
          >
            <Gift style={{ width: 28, height: 28, color: T.gold, flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: T.text, margin: 0 }}>Tặng quà cho người thân</p>
              <p style={{ fontSize: 12, color: T.eyebrow, margin: '2px 0 0' }}>Gửi chocolate Saynama ngọt ngào</p>
            </div>
            <ChevronRight style={{ width: 16, height: 16, color: T.eyebrow, flexShrink: 0 }} />
          </Link>

          {/* Add new reward button */}
          {canManage && manageMode && (
            <button onClick={() => { setEditingReward(null); setShowForm(true); }}
              style={{ width: '100%', padding: '12px', background: '#FDF6EC', border: '2px dashed #C47A2B', borderRadius: 12, fontSize: 14, color: '#C47A2B', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 16 }}>
              ➕ Thêm phần thưởng mới
            </button>
          )}

          {rewards.length === 0
            ? <EmptyState icon={Gift} title="Chưa có phần thưởng" description="Phần thưởng sẽ sớm được cập nhật" />
            : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {rewards.map((reward, i) => (
                  <div key={reward.id} className="stagger-item" style={{ animationDelay: `${i * 55}ms` }}>
                    <div style={{ background: T.card, borderRadius: 16, border: `1px solid ${T.border}`, overflow: 'hidden', opacity: !reward.is_active && manageMode ? 0.6 : 1 }}>
                      <RewardCard reward={reward} userPoints={me?.points || 0} onRedeem={setConfirmReward} />
                      {canManage && manageMode && (
                        <div style={{ display: 'flex', gap: 5, padding: '8px 10px 10px', borderTop: `1px solid ${T.border}` }}>
                          <button onClick={() => { setEditingReward(reward); setShowForm(true); }}
                            style={{ flex: 1, padding: '6px', background: '#3D1C02', color: '#E8B84B', border: 'none', borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>✏️</button>
                          <button onClick={() => handleToggleActive(reward)}
                            style={{ flex: 1, padding: '6px', background: reward.is_active ? '#FEF3C7' : '#DCFCE7', color: reward.is_active ? '#B45309' : '#16A34A', border: 'none', borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
                            {reward.is_active ? '👁' : '👁‍🗨'}</button>
                          <button onClick={() => handleDelete(reward.id)}
                            style={{ flex: 1, padding: '6px', background: '#FEE2E2', color: '#DC2626', border: 'none', borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>🗑️</button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          }
        </div>
      )}

      {activeTab === 'history' && (
        <div style={{ paddingInline: 24 }}>
          {redemptions.length === 0
            ? <EmptyState icon={History} title="Chưa đổi thưởng nào" description="Hãy đổi điểm để nhận quà yêu thích" />
            : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {redemptions.map(r => (
                  <div key={r.id} style={{ background: T.card, borderRadius: 12, border: `1px solid ${T.border}`, padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 600, color: T.text, margin: 0 }}>{r.reward_name}</p>
                      <p style={{ fontSize: 11, color: T.eyebrow, marginTop: 3 }}>{format(new Date(r.created_date), 'dd/MM/yyyy HH:mm')}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Star style={{ width: 11, height: 11, color: T.gold, fill: T.gold }} />
                      <span style={{ fontSize: 13, fontWeight: 700, color: T.gold }}>−{r.points_spent}</span>
                    </div>
                  </div>
                ))}
              </div>
            )
          }
        </div>
      )}

      <Dialog open={!!confirmReward} onOpenChange={() => setConfirmReward(null)}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: 'var(--font-heading)', color: T.text }}>Xác nhận đổi thưởng</DialogTitle>
          </DialogHeader>
          {confirmReward && (
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: T.surface, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                <Gift style={{ width: 24, height: 24, color: T.gold }} />
              </div>
              <p style={{ fontWeight: 600, color: T.text, margin: 0 }}>{confirmReward.name}</p>
              <p style={{ fontSize: 13, color: T.eyebrow, marginTop: 4 }}>Dùng <span style={{ fontWeight: 700, color: T.gold }}>{confirmReward.points_required.toLocaleString()}</span> điểm</p>
              <p style={{ fontSize: 12, color: T.eyebrow, marginTop: 2 }}>Số dư sau: {((me?.points || 0) - confirmReward.points_required).toLocaleString()} điểm</p>
            </div>
          )}
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setConfirmReward(null)} className="flex-1 rounded-xl">Hủy</Button>
            <Button onClick={handleRedeem} disabled={isRedeeming} className="flex-1 rounded-xl" style={{ background: T.dark, color: '#FAF3EB' }}>
              {isRedeeming ? 'Đang xử lý...' : 'Đổi ngay'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {showForm && (
        <RewardForm
          reward={editingReward}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditingReward(null); }}
        />
      )}
    </div>
  );
}