import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Search, Plus, Minus, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { TIERS, calculateTier } from '@/lib/tierUtils';
import { format } from 'date-fns';

export default function MemberList({ users, onRefresh }) {
  const [search, setSearch] = useState('');
  const [adjustUser, setAdjustUser] = useState(null);
  const [adjustPoints, setAdjustPoints] = useState('');
  const [adjustType, setAdjustType] = useState('add');
  const [adjustReason, setAdjustReason] = useState('');
  const [isAdjusting, setIsAdjusting] = useState(false);
  const [promotingUser, setPromotingUser] = useState(null);

  const ROLE_LABEL = { customer: 'Khách hàng', ctv: 'CTV ⭐', staff: 'Nhân viên 👷', manager: 'Quản lý 📋', store_manager: 'Quản lý CH 🏪', admin: 'Admin 🛡️' };
  const ROLE_DISPLAY = { customer: 'Khách hàng', ctv: 'CTV', staff: 'Nhân viên', manager: 'Quản lý', store_manager: 'Quản lý cửa hàng', admin: 'Admin' };
  const ALL_ROLES = ['customer', 'ctv', 'staff', 'manager', 'store_manager', 'admin'];

  const handleChangeRole = async (u, newRole) => {
    await base44.entities.User.update(u.id, { role: newRole });
    // Send notification to user
    await base44.entities.Notification.create({
      title: '🛡️ Vai trò tài khoản đã thay đổi',
      content: `Tài khoản của bạn đã được cập nhật vai trò: ${ROLE_DISPLAY[newRole]}`,
    });
    toast.success(`Đã đổi ${u.full_name} thành ${ROLE_LABEL[newRole]}`);
    setPromotingUser(null);
    onRefresh();
  };

  const filtered = users.filter(
    (u) =>
      (u.full_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.phone || '').includes(search) ||
      (u.email || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleAdjust = async () => {
    if (!adjustPoints || !adjustUser) return;
    setIsAdjusting(true);

    const pts = parseInt(adjustPoints);
    const actualPoints = adjustType === 'add' ? pts : -pts;
    const newPoints = Math.max(0, (adjustUser.points || 0) + actualPoints);
    const newTotalEarned = adjustType === 'add'
      ? (adjustUser.total_points_earned || 0) + pts
      : adjustUser.total_points_earned || 0;
    // Khi trừ điểm: hạng dựa theo điểm hiện tại còn lại (newPoints), không phải total_points_earned
    const newTier = adjustType === 'add' ? calculateTier(newTotalEarned) : calculateTier(newPoints);

    await base44.entities.Transaction.create({
      user_id: adjustUser.id,
      type: 'admin_adjust',
      points: actualPoints,
      description: adjustReason || (adjustType === 'add' ? 'Admin cộng điểm' : 'Admin trừ điểm'),
      balance_after: newPoints,
    });

    await base44.entities.User.update(adjustUser.id, {
      points: newPoints,
      total_points_earned: newTotalEarned,
      tier: newTier,
    });

    toast.success(`Đã ${adjustType === 'add' ? 'cộng' : 'trừ'} ${pts} điểm cho ${adjustUser.full_name}`);
    setAdjustUser(null);
    setAdjustPoints('');
    setAdjustReason('');
    setIsAdjusting(false);
    onRefresh();
  };

  return (
    <div>
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Tìm theo tên, SĐT, email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 rounded-xl"
        />
      </div>

      <div className="space-y-2">
        {filtered.map((u) => {
          const tier = TIERS[u.tier || 'dong'];
          return (
            <div
              key={u.id}
              className="bg-card rounded-xl border border-border p-4 flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center shrink-0">
                <span className="text-sm font-bold text-secondary">
                  {(u.full_name || '?')[0].toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">{u.full_name || 'N/A'}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-muted-foreground">{u.phone || u.email}</span>
                  <span className="text-xs bg-muted px-1.5 py-0.5 rounded">{tier.icon} {tier.name}</span>
                </div>
              </div>
              <div className="text-right shrink-0 space-y-1">
                <p className="font-bold text-sm text-secondary">{(u.points || 0).toLocaleString()}</p>
                {u.role && u.role !== 'customer' && (
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium block ${u.role === 'admin' ? 'bg-primary/10 text-primary' : 'bg-amber-100 text-amber-700'}`}>
                    {ROLE_LABEL[u.role]}
                  </span>
                )}
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" className="text-xs h-7 rounded-lg" onClick={() => setAdjustUser(u)}>
                    Điểm
                  </Button>
                  <Button size="sm" variant="outline" className="text-xs h-7 rounded-lg" onClick={() => setPromotingUser(u)}>
                    <Shield className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Adjust Dialog */}
      <Dialog open={!!adjustUser} onOpenChange={() => setAdjustUser(null)}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading">Điều chỉnh điểm</DialogTitle>
          </DialogHeader>
          {adjustUser && (
            <div className="space-y-4 mt-2">
              <p className="text-sm">
                Thành viên: <span className="font-semibold">{adjustUser.full_name}</span>
              </p>
              <p className="text-sm">
                Điểm hiện tại: <span className="font-bold text-secondary">{(adjustUser.points || 0).toLocaleString()}</span>
              </p>
              <div className="flex gap-2">
                <Button
                  variant={adjustType === 'add' ? 'default' : 'outline'}
                  onClick={() => setAdjustType('add')}
                  className="flex-1 rounded-xl"
                >
                  <Plus className="w-4 h-4 mr-1" /> Cộng
                </Button>
                <Button
                  variant={adjustType === 'subtract' ? 'default' : 'outline'}
                  onClick={() => setAdjustType('subtract')}
                  className="flex-1 rounded-xl"
                >
                  <Minus className="w-4 h-4 mr-1" /> Trừ
                </Button>
              </div>
              <Input
                type="number"
                placeholder="Số điểm"
                value={adjustPoints}
                onChange={(e) => setAdjustPoints(e.target.value)}
                className="rounded-xl"
              />
              <Input
                placeholder="Lý do (tùy chọn)"
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                className="rounded-xl"
              />
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdjustUser(null)} className="rounded-xl">
              Hủy
            </Button>
            <Button
              onClick={handleAdjust}
              disabled={isAdjusting || !adjustPoints}
              className="rounded-xl bg-secondary hover:bg-secondary/90"
            >
              {isAdjusting ? 'Đang xử lý...' : 'Xác nhận'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Role Management Dialog */}
      <Dialog open={!!promotingUser} onOpenChange={() => setPromotingUser(null)}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading">Phân quyền thành viên</DialogTitle>
          </DialogHeader>
          {promotingUser && (
            <div className="space-y-4 mt-2">
              <p className="text-sm">Thành viên: <span className="font-semibold">{promotingUser.full_name}</span></p>
              <p className="text-sm">Quyền hiện tại: <span className="font-semibold">{ROLE_LABEL[promotingUser.role || 'customer']}</span></p>
              <div className="flex flex-col gap-2">
                {ALL_ROLES.map(role => (
                  <button
                    key={role}
                    disabled={promotingUser.role === role}
                    onClick={() => handleChangeRole(promotingUser, role)}
                    className={`w-full h-10 rounded-xl text-sm font-semibold border transition-colors ${promotingUser.role === role ? 'bg-primary text-primary-foreground border-transparent' : 'bg-card border-border text-foreground hover:bg-muted'}`}
                  >
                    {ROLE_LABEL[role]} {promotingUser.role === role && '✓'}
                  </button>
                ))}
              </div>
            </div>
          )}
          <DialogFooter className="mt-2">
            <Button variant="outline" onClick={() => setPromotingUser(null)} className="rounded-xl w-full">Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}