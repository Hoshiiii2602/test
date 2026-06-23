import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import LoginPromptSheet from '@/components/shared/LoginPromptSheet';
import { useNavigate } from 'react-router-dom';
import { User, Phone, Mail, Calendar, MapPin, Pencil, LogOut, Shield, Users, Clock, Moon, Sun, ChevronRight, History, MapPinned, Settings, Camera, ArrowUpCircle } from 'lucide-react';
import UpgradeRequestSection from '@/components/profile/UpgradeRequestSection';
import SavedAddressManager from '@/components/profile/SavedAddressManager';
import ReferralSection from '@/components/profile/ReferralSection';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { TIERS } from '@/lib/tierUtils';

function useDarkMode() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('saynama-dark', next ? '1' : '0');
  };
  useEffect(() => {
    const saved = localStorage.getItem('saynama-dark');
    const prefersDark = saved !== null ? saved === '1' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    setDark(prefersDark);
    document.documentElement.classList.toggle('dark', prefersDark);
  }, []);
  return [dark, toggle];
}

const TIER_ACCENT = { dong: '#CD7F32', bac: '#C0C0C0', vang: '#FFD700', kim_cuong: '#B9F2FF' };

function MenuItem({ icon: Icon, label, sublabel, to, onClick, danger }) {
  const content = (
    <div className={`flex items-center gap-3 px-4 py-3.5 w-full text-left`} style={{ color: danger ? '#ef4444' : 'var(--t-text-primary,#3D1C02)' }}>
      <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: danger ? '#fef2f2' : 'var(--t-surface-color,#F5E6D0)' }}>
        <Icon className="w-4 h-4" style={{ color: danger ? '#ef4444' : 'var(--t-gold-color,#C47A2B)' }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold">{label}</p>
        {sublabel && <p className="text-[10px]" style={{ color: 'var(--t-text-secondary,#9C7A5A)' }}>{sublabel}</p>}
      </div>
      {!danger && <ChevronRight className="w-4 h-4" style={{ color: 'var(--t-text-secondary,#C4A882)' }} />}
    </div>
  );

  if (onClick) return <button onClick={onClick} className="w-full">{content}</button>;
  if (to) return <Link to={to} className="block">{content}</Link>;
  return <div>{content}</div>;
}

export default function Profile() {
  const [editOpen, setEditOpen] = useState(false);
  const [addrOpen, setAddrOpen] = useState(false);
  const [formData, setFormData] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [dark, toggleDark] = useDarkMode();
  const [avatarUploading, setAvatarUploading] = useState(false);
  const avatarInputRef = useRef(null);
  const navigate = useNavigate();

  const queryClient = useQueryClient();
  const { data: me, isLoading, refetch } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me(), retry: false });
  const { data: myAffiliate } = useQuery({
    queryKey: ['my-affiliate', me?.id],
    queryFn: () => base44.entities.Affiliate.filter({ user_id: me?.id }),
    enabled: !!me?.id,
    select: (data) => data[0] || null,
  });

  const openEdit = () => {
    setFormData({ full_name: me?.full_name || '', phone: me?.phone || '', birthday: me?.birthday || '', address: me?.address || '' });
    setEditOpen(true);
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Reset input so same file can be picked again
    e.target.value = '';
    setAvatarUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await base44.auth.updateMe({ avatar_url: file_url });
      await refetch();
      toast.success('Đã cập nhật ảnh đại diện!');
    } catch (err) {
      toast.error('Không thể tải ảnh lên, thử lại');
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // full_name is read-only via updateMe(), must use backend function
      if (formData.full_name && formData.full_name !== me?.full_name) {
        await base44.functions.invoke('updateUserName', { full_name: formData.full_name });
      }
      const { full_name, ...rest } = formData;
      await base44.auth.updateMe(rest);
      await refetch();
      queryClient.invalidateQueries({ queryKey: ['me'] });
      setEditOpen(false);
      toast.success('Đã cập nhật thông tin!');
    } catch (err) {
      toast.error('Cập nhật thất bại, thử lại');
    } finally {
      setIsSaving(false);
    }
  };

  const tierKey = me?.tier || 'dong';
  const tier = TIERS[tierKey];
  const accent = TIER_ACCENT[tierKey];
  const firstName = me?.full_name?.split(' ').pop() || '?';

  if (!isLoading && !me) {
    return (
      <LoginPromptSheet
        open={true}
        onClose={() => navigate(-1)}
        message="Đăng nhập để xem hồ sơ, điểm tích lũy và cài đặt tài khoản của bạn"
      />
    );
  }

  return (
    <div className="max-w-lg mx-auto pb-24" style={{ background: 'var(--t-app-bg,#FDF6EC)', minHeight: '100vh' }}>
      {/* Header */}
      <div
        className="px-4 pt-12 pb-6 relative"
        style={{ background: 'linear-gradient(180deg, var(--t-btn-primary-bg,#42DAD5) 0%, var(--t-profile-header-end,#DEF6F5) 100%)' }}
      >
        <div className="flex items-center gap-4">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div
              className="w-16 h-16 rounded-full overflow-hidden flex items-center justify-center text-2xl font-heading font-bold text-white shadow-lg cursor-pointer"
              style={{ background: `${accent}40`, border: `2px solid ${accent}60` }}
              onClick={() => avatarInputRef.current?.click()}
            >
              {me?.avatar_url ? (
                <img src={me.avatar_url} alt="" className="w-full h-full object-cover" />
              ) : (
                firstName[0]?.toUpperCase()
              )}
            </div>
            <button
              onClick={() => avatarInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white flex items-center justify-center shadow border border-[#EDD9C0]"
            >
              {avatarUploading ? <div className="w-3 h-3 border-2 border-[#C47A2B] border-t-transparent rounded-full animate-spin" /> : <Camera className="w-3 h-3 text-[#C47A2B]" />}
            </button>
            <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-heading text-lg font-bold text-white truncate">{me?.full_name || 'Thành viên'}</p>
            <p className="text-xs text-white/60 truncate mt-0.5">{me?.email}</p>
            <div
              className="inline-flex items-center gap-1.5 mt-1.5 px-2.5 py-0.5 rounded-full"
              style={{ background: `${accent}25`, border: `1px solid ${accent}50` }}
            >
              <span className="text-[10px] font-bold" style={{ color: accent }}>{tier?.icon} {tier?.name}</span>
            </div>
          </div>
          <button onClick={openEdit} className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
            <Pencil className="w-4 h-4 text-white/70" />
          </button>
        </div>

        {/* Points summary */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-3 text-center">
            <p className="text-xl font-heading font-bold" style={{ color: '#2E9E9A' }}>{(me?.points || 0).toLocaleString()}</p>
            <p className="text-[10px] text-gray-500">điểm hiện có</p>
          </div>
          <div className="bg-white rounded-xl p-3 text-center">
            <p className="text-xl font-heading font-bold" style={{ color: '#2E9E9A' }}>{(me?.total_points_earned || 0).toLocaleString()}</p>
            <p className="text-[10px] text-gray-500">tổng tích lũy</p>
          </div>
        </div>
      </div>

      {/* Menu sections */}
      <div className="px-4 mt-4 space-y-3">
      {/* Account section */}
      <div className="rounded-2xl overflow-hidden shadow-sm divide-y" style={{ background: 'var(--t-card-bg,#FFFFFF)', border: '1px solid var(--t-border-color,#EDD9C0)', borderColor: 'var(--t-border-color,#EDD9C0)' }}>
        <div className="px-4 py-2.5">
          <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--t-text-secondary,#9C7A5A)' }}>Tài khoản</p>
        </div>
          <MenuItem icon={User} label="Hồ sơ cá nhân" sublabel="Cập nhật thông tin" onClick={openEdit} />
          <MenuItem icon={MapPinned} label="Địa chỉ của tôi" sublabel="Quản lý địa chỉ giao hàng" onClick={() => setAddrOpen(true)} />
          <Link to="/member-card" className="block">
            <div className="flex items-center gap-3 px-4 py-3.5 text-[#3D1C02]">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: '#F5E6D0' }}>
                <span className="text-sm">{tier?.icon}</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">Thẻ thành viên</p>
                <p className="text-[10px] text-[#9C7A5A]">QR code, quyền lợi, tiến độ</p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#C4A882]" />
            </div>
          </Link>
        </div>

        {/* Ưu đãi & Sự kiện */}
        <div className="rounded-2xl overflow-hidden shadow-sm divide-y" style={{ background: 'var(--t-card-bg,#FFFFFF)', border: '1px solid var(--t-border-color,#EDD9C0)' }}>
          <div className="px-4 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--t-text-secondary,#9C7A5A)' }}>Ưu đãi</p>
          </div>
          <Link to="/rewards" className="block">
            <div className="flex items-center gap-3 px-4 py-3.5 text-[#3D1C02]">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: '#F5E6D0' }}>
                <span className="text-sm">🎁</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">Ưu đãi & Đổi thưởng</p>
                <p className="text-[10px] text-[#9C7A5A]">Đổi điểm lấy quà</p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#C4A882]" />
            </div>
          </Link>
          <Link to="/events" className="block">
            <div className="flex items-center gap-3 px-4 py-3.5 text-[#3D1C02]">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: '#F5E6D0' }}>
                <span className="text-sm">🎉</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">Sự kiện</p>
                <p className="text-[10px] text-[#9C7A5A]">Sự kiện đang diễn ra</p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#C4A882]" />
            </div>
          </Link>
        </div>

        {/* Referral section */}
        <ReferralSection me={me} />

        {/* History section */}
        <div className="rounded-2xl overflow-hidden shadow-sm divide-y" style={{ background: 'var(--t-card-bg,#FFFFFF)', border: '1px solid var(--t-border-color,#EDD9C0)' }}>
          <div className="px-4 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--t-text-secondary,#9C7A5A)' }}>Hoạt động</p>
          </div>
          <MenuItem icon={History} label="Lịch sử đơn hàng" sublabel="Xem các đơn đã đặt" to="/history" />
          <MenuItem icon={Clock} label="Lịch sử điểm" sublabel="Xem giao dịch điểm" to="/history" />
        </div>

        {/* CTV / Role section */}
        {(me?.role === 'ctv' || me?.role === 'admin' || myAffiliate?.status === 'approved') && (
          <div className="rounded-2xl overflow-hidden shadow-sm divide-y" style={{ background: 'var(--t-card-bg,#FFFFFF)', border: '1px solid var(--t-border-color,#EDD9C0)' }}>
            <div className="px-4 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--t-text-secondary,#9C7A5A)' }}>Cộng tác viên</p>
            </div>
            <MenuItem icon={Users} label="CTV Dashboard" sublabel="Mã, hoa hồng, rút tiền" to="/affiliate" />
          </div>
        )}

        {/* CTV application banner */}
        {me?.role === 'customer' && !myAffiliate && (
          <div style={{ borderRadius: 16, overflow: 'hidden', border: '1.5px solid #C8832A', background: '#FFFCF5' }}>
            <div style={{ padding: '16px 16px 12px', background: 'linear-gradient(135deg,#3D1C02 0%,#7B3F10 100%)' }}>
              <p style={{ fontSize: 16, fontWeight: 800, color: '#FAF3EB', margin: 0, fontFamily: 'var(--font-heading)' }}>💼 Trở thành Cộng tác viên</p>
              <p style={{ fontSize: 12, color: 'rgba(250,243,235,0.7)', margin: '3px 0 0' }}>Kiếm hoa hồng khi giới thiệu bạn bè</p>
            </div>
            <div style={{ padding: '12px 16px' }}>
              {['Mã giới thiệu riêng', 'Hoa hồng 5% mỗi đơn hàng', 'Dashboard theo dõi thu nhập'].map(b => (
                <p key={b} style={{ fontSize: 13, color: '#3D1C02', margin: '4px 0', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ color: '#22c55e', fontWeight: 700 }}>✓</span> {b}
                </p>
              ))}
              <Link to="/affiliate" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 12, padding: '10px 0', borderRadius: 10, background: '#2E9E9A', color: '#ffffff', fontSize: 14, fontWeight: 700, textDecoration: 'none' }}>
                📝 Đăng ký ngay
              </Link>
            </div>
          </div>
        )}

        {me?.role === 'customer' && myAffiliate?.status === 'pending' && (
          <div className="flex items-center gap-3 rounded-2xl p-4 bg-white border border-[#EDD9C0]">
            <Clock className="w-5 h-5 text-[#C47A2B]" />
            <div>
              <p className="font-semibold text-sm text-[#3D1C02]">⏳ Đơn CTV đang chờ duyệt</p>
              <p className="text-xs text-[#9C7A5A]">Phản hồi trong 1–3 ngày làm việc</p>
            </div>
          </div>
        )}

        {me?.role === 'customer' && myAffiliate?.status === 'rejected' && (
          <div style={{ borderRadius: 12, padding: '12px 16px', background: '#FEF2F2', border: '1px solid #FECACA' }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: '#991B1B', margin: 0 }}>❌ Đơn CTV bị từ chối</p>
            {myAffiliate.reject_reason && <p style={{ fontSize: 12, color: '#DC2626', margin: '3px 0 6px' }}>{myAffiliate.reject_reason}</p>}
            <Link to="/affiliate" style={{ fontSize: 12, fontWeight: 700, color: '#C8832A', textDecoration: 'underline' }}>Đăng ký lại</Link>
          </div>
        )}

        {/* Staff / Store Manager / Manager / Admin */}
        {(['staff', 'store_manager', 'manager', 'admin'].includes(me?.role)) && (
          <div className="rounded-2xl overflow-hidden shadow-sm divide-y" style={{ background: 'var(--t-card-bg,#FFFFFF)', border: '1px solid var(--t-border-color,#EDD9C0)' }}>
            <div className="px-4 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--t-text-secondary,#9C7A5A)' }}>Quản lý</p>
            </div>
            {me?.role === 'staff' && <MenuItem icon={Shield} label="Nhân viên" sublabel="Quét QR tích điểm khách" to="/staff" />}
            {me?.role === 'store_manager' && (
              <>
                <MenuItem icon={Shield} label="Nhân viên" sublabel="Quét QR tích điểm" to="/staff" />
                <MenuItem icon={Shield} label="Quản lý cửa hàng" sublabel="KPI, CTV, Duyệt nâng cấp" to="/store-manager" />
              </>
            )}
            {me?.role === 'manager' && <MenuItem icon={Shield} label="Bảng quản lý" sublabel="Tin tức, Sự kiện, Sản phẩm" to="/manager" />}
            {me?.role === 'admin' && (
              <>
                <MenuItem icon={Shield} label="Admin Dashboard" sublabel="Quản lý toàn hệ thống" to="/admin" />
                <MenuItem icon={Shield} label="Manager Dashboard" sublabel="Quản lý nội dung" to="/manager" />
                <MenuItem icon={Shield} label="Store Manager" sublabel="KPI, CTV, Duyệt nâng cấp" to="/store-manager" />
                <MenuItem icon={Shield} label="Nhân viên" sublabel="Quét QR tích điểm" to="/staff" />
              </>
            )}
          </div>
        )}

        {/* Upgrade request */}
        <div className="rounded-2xl overflow-hidden shadow-sm divide-y" style={{ background: 'var(--t-card-bg,#FFFFFF)', border: '1px solid var(--t-border-color,#EDD9C0)' }}>
          <div className="px-4 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--t-text-secondary,#9C7A5A)' }}>Tài khoản</p>
          </div>
          <UpgradeRequestSection me={me} />
        </div>

        {/* Settings */}
        <div className="rounded-2xl overflow-hidden shadow-sm divide-y" style={{ background: 'var(--t-card-bg,#FFFFFF)', border: '1px solid var(--t-border-color,#EDD9C0)' }}>
          <div className="px-4 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--t-text-secondary,#9C7A5A)' }}>Cài đặt</p>
          </div>
          <button onClick={toggleDark} className="w-full flex items-center gap-3 px-4 py-3.5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: '#F5E6D0' }}>
              {dark ? <Moon className="w-4 h-4 text-[#C47A2B]" /> : <Sun className="w-4 h-4 text-[#C47A2B]" />}
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-semibold text-[#3D1C02]">{dark ? 'Chế độ tối' : 'Chế độ sáng'}</p>
              <p className="text-[10px] text-[#9C7A5A]">Đổi giao diện</p>
            </div>
            <div className={`w-10 h-5.5 rounded-full transition-colors flex items-center px-0.5 ${dark ? 'bg-[#3D1C02]' : 'bg-[#EDD9C0]'}`}>
              <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${dark ? 'translate-x-4' : 'translate-x-0'}`} />
            </div>
          </button>
          <MenuItem icon={LogOut} label="Đăng xuất" onClick={() => base44.auth.logout('/')} danger />
        </div>

        <p className="text-center text-[10px] text-[#C4A882] pb-2">Saynama v2.0 · Mỗi miếng chocolate, một điểm yêu thương 🍫</p>
      </div>

      {/* Address manager sheet-like dialog */}
      <Dialog open={addrOpen} onOpenChange={setAddrOpen}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-[#3D1C02]">Địa chỉ của tôi</DialogTitle>
          </DialogHeader>
          <SavedAddressManager userId={me?.id} />
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-[#3D1C02]">Chỉnh sửa thông tin</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <label className="text-sm font-medium mb-1.5 block text-[#3D1C02]">Họ và tên</label>
              <Input value={formData.full_name} onChange={e => setFormData({ ...formData, full_name: e.target.value })} className="rounded-xl" placeholder="Nguyễn Văn A" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block text-[#3D1C02]">Số điện thoại</label>
              <Input value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="rounded-xl" placeholder="0912 345 678" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block text-[#3D1C02]">Ngày sinh</label>
              <Input type="date" value={formData.birthday} onChange={e => setFormData({ ...formData, birthday: e.target.value })} className="rounded-xl" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block text-[#3D1C02]">Địa chỉ</label>
              <Input value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} className="rounded-xl" placeholder="Quận, TP..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)} className="rounded-xl flex-1">Hủy</Button>
            <Button onClick={handleSave} disabled={isSaving} className="rounded-xl flex-1" style={{ background: '#2E9E9A', color: '#ffffff' }}>
              {isSaving ? 'Đang lưu...' : 'Lưu'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}