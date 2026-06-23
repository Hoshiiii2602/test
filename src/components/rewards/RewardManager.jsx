import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

function RewardForm({ reward, onSave, onClose }) {
  const [form, setForm] = useState({
    name: reward?.name || '',
    description: reward?.description || '',
    points_required: reward?.points_required || '',
    icon: reward?.icon || '🎁',
    image_url: reward?.image_url || '',
    quantity: reward?.quantity || '',
    is_active: reward?.is_active !== false,
    reward_type: reward?.reward_type || 'voucher',
  });
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef();

  const handleImageUpload = async (file) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('Ảnh tối đa 2MB'); return; }
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm(p => ({ ...p, image_url: file_url, icon: '' }));
    setUploading(false);
  };

  const fields = [
    { label: 'Tên phần thưởng *', key: 'name', placeholder: 'VD: Voucher giảm 50k' },
    { label: 'Mô tả', key: 'description', placeholder: 'Mô tả ngắn về phần thưởng' },
    { label: 'Điểm cần đổi *', key: 'points_required', placeholder: 'VD: 500', type: 'number' },
    { label: 'Số lượng (bỏ trống = không giới hạn)', key: 'quantity', placeholder: 'VD: 100', type: 'number' },
  ];

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'flex-end' }}>
      <div style={{ background: 'white', borderRadius: '20px 20px 0 0', padding: 20, width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: '#3D1C02' }}>
            {reward ? '✏️ Sửa phần thưởng' : '➕ Thêm phần thưởng mới'}
          </span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#888' }}>✕</button>
        </div>

        {/* Image/Icon */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: '#3D1C02', display: 'block', marginBottom: 8 }}>🖼️ Hình ảnh / Icon</label>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div style={{ width: 80, height: 80, borderRadius: 12, background: '#FDF6EC', border: '2px dashed #C47A2B', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
              {form.image_url
                ? <img src={form.image_url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <span style={{ fontSize: 32 }}>{form.icon || '🎁'}</span>
              }
            </div>
            <div style={{ flex: 1 }}>
              <button onClick={() => inputRef.current?.click()} style={{ width: '100%', padding: '8px', background: '#3D1C02', color: '#E8B84B', border: 'none', borderRadius: 8, fontSize: 12, cursor: 'pointer', marginBottom: 8 }}>
                {uploading ? '⏳ Đang tải...' : '📷 Tải ảnh lên'}
              </button>
              <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => handleImageUpload(e.target.files[0])} />
              <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>Hoặc dùng emoji icon:</div>
              <input
                value={form.icon}
                onChange={e => setForm(p => ({ ...p, icon: e.target.value, image_url: '' }))}
                placeholder="🎁"
                style={{ width: '100%', padding: '8px', border: '1px solid #E8D5C0', borderRadius: 8, fontSize: 20, textAlign: 'center', boxSizing: 'border-box' }}
              />
              <div style={{ fontSize: 10, color: '#aaa', marginTop: 4 }}>Gợi ý: 🎁 🎀 🍫 🎂 💝 🎊 🏷️ 🚚 💰</div>
              {form.image_url && (
                <button onClick={() => setForm(p => ({ ...p, image_url: '' }))} style={{ background: '#FEE2E2', color: '#DC2626', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 11, cursor: 'pointer', marginTop: 6 }}>✕ Xóa ảnh</button>
              )}
            </div>
          </div>
        </div>

        {fields.map(field => (
          <div key={field.key} style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: '#3D1C02', display: 'block', marginBottom: 6 }}>{field.label}</label>
            <input
              type={field.type || 'text'}
              value={form[field.key]}
              onChange={e => setForm(p => ({ ...p, [field.key]: e.target.value }))}
              placeholder={field.placeholder}
              style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #E8D5C0', borderRadius: 10, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
        ))}

        {/* Type */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: '#3D1C02', display: 'block', marginBottom: 6 }}>Loại phần thưởng</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {[{ value: 'voucher', label: '🏷️ Voucher' }, { value: 'freeship', label: '🚚 Freeship' }, { value: 'product', label: '🍫 Sản phẩm' }, { value: 'other', label: '🎁 Khác' }].map(t => (
              <button key={t.value} onClick={() => setForm(p => ({ ...p, reward_type: t.value }))}
                style={{ flex: 1, padding: '8px 4px', background: form.reward_type === t.value ? '#3D1C02' : '#FDF6EC', color: form.reward_type === t.value ? '#E8B84B' : '#3D1C02', border: `1.5px solid ${form.reward_type === t.value ? '#3D1C02' : '#E8D5C0'}`, borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Active toggle */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: '#FDF6EC', borderRadius: 10, marginBottom: 20 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#3D1C02' }}>Hiển thị cho khách hàng</span>
          <div onClick={() => setForm(p => ({ ...p, is_active: !p.is_active }))}
            style={{ width: 44, height: 24, borderRadius: 12, background: form.is_active ? '#C47A2B' : '#CCC', position: 'relative', cursor: 'pointer', transition: 'background 0.2s' }}>
            <div style={{ position: 'absolute', top: 2, left: form.is_active ? 22 : 2, width: 20, height: 20, borderRadius: '50%', background: 'white', transition: 'left 0.2s' }} />
          </div>
        </div>

        <button onClick={() => onSave(form)}
          style={{ width: '100%', padding: '14px', background: '#3D1C02', color: '#E8B84B', border: 'none', borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
          💾 Lưu phần thưởng
        </button>
      </div>
    </div>
  );
}

export default function RewardManager({ onClose, onRefresh }) {
  const [rewards, setRewards] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingReward, setEditingReward] = useState(null);

  const loadRewards = async () => {
    const all = await base44.entities.Reward.list('-created_date');
    setRewards(all);
  };

  useEffect(() => { loadRewards(); }, []);

  const handleSave = async (formData) => {
    const data = {
      ...formData,
      points_required: Number(formData.points_required),
      quantity: formData.quantity !== '' ? Number(formData.quantity) : null,
    };
    if (editingReward) {
      await base44.entities.Reward.update(editingReward.id, data);
      toast.success('Đã cập nhật phần thưởng');
    } else {
      await base44.entities.Reward.create(data);
      toast.success('Đã thêm phần thưởng mới');
    }
    await loadRewards();
    onRefresh?.();
    setShowForm(false);
    setEditingReward(null);
  };

  const handleDelete = async (id) => {
    if (!confirm('Bạn có chắc muốn xóa phần thưởng này?')) return;
    await base44.entities.Reward.delete(id);
    setRewards(prev => prev.filter(r => r.id !== id));
    onRefresh?.();
    toast.success('Đã xóa phần thưởng');
  };

  const handleToggle = async (reward) => {
    await base44.entities.Reward.update(reward.id, { is_active: !reward.is_active });
    setRewards(prev => prev.map(r => r.id === reward.id ? { ...r, is_active: !r.is_active } : r));
    onRefresh?.();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#F9F4EF', zIndex: 1000, overflowY: 'auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: '#3D1C02', position: 'sticky', top: 0, zIndex: 10 }}>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#E8B84B', fontSize: 22, cursor: 'pointer', lineHeight: 1 }}>←</button>
        <span style={{ color: '#E8B84B', fontWeight: 700, fontSize: 16 }}>Quản lý đổi thưởng</span>
        <button onClick={() => { setEditingReward(null); setShowForm(true); }}
          style={{ background: '#E8B84B', color: '#3D1C02', border: 'none', borderRadius: 20, padding: '6px 14px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
          ➕ Thêm
        </button>
      </div>

      {/* List */}
      <div style={{ padding: 16 }}>
        {rewards.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#9C7A5A' }}>Chưa có phần thưởng nào</div>
        )}
        {rewards.map(reward => (
          <div key={reward.id} style={{ background: 'white', borderRadius: 12, padding: 14, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 2px 8px rgba(61,28,2,0.08)' }}>
            <div style={{ width: 56, height: 56, borderRadius: 10, overflow: 'hidden', flexShrink: 0, background: '#FDF6EC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {reward.image_url
                ? <img src={reward.image_url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <span style={{ fontSize: 28 }}>{reward.icon || '🎁'}</span>
              }
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#3D1C02', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{reward.name}</div>
              <div style={{ fontSize: 12, color: '#C47A2B', marginTop: 2 }}>{reward.points_required?.toLocaleString()} điểm</div>
              <div style={{ display: 'inline-block', background: reward.is_active ? '#DCFCE7' : '#FEE2E2', color: reward.is_active ? '#16A34A' : '#DC2626', fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 10, marginTop: 4 }}>
                {reward.is_active ? '✓ Đang hiện' : '✗ Đã ẩn'}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
              <button onClick={() => { setEditingReward(reward); setShowForm(true); }}
                style={{ background: '#3D1C02', color: '#E8B84B', border: 'none', borderRadius: 8, padding: '6px 12px', fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>✏️ Sửa</button>
              <button onClick={() => handleToggle(reward)}
                style={{ background: reward.is_active ? '#FEF3C7' : '#DCFCE7', color: reward.is_active ? '#B45309' : '#16A34A', border: 'none', borderRadius: 8, padding: '6px 12px', fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>
                {reward.is_active ? '👁 Ẩn' : '👁 Hiện'}
              </button>
              <button onClick={() => handleDelete(reward.id)}
                style={{ background: '#FEE2E2', color: '#DC2626', border: 'none', borderRadius: 8, padding: '6px 12px', fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>🗑️ Xóa</button>
            </div>
          </div>
        ))}
      </div>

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