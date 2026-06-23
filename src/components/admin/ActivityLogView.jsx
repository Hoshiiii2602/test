import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import moment from 'moment';

const ACTION_LABELS = {
  create: { label: 'Thêm mới', color: '#22C55E', icon: '➕' },
  update: { label: 'Chỉnh sửa', color: '#F59E0B', icon: '✏️' },
  delete: { label: 'Xóa', color: '#EF4444', icon: '🗑️' },
  cancel: { label: 'Hủy đơn', color: '#EF4444', icon: '❌' },
  add_points: { label: 'Cộng điểm', color: '#2E9E9A', icon: '⭐' },
  subtract_points: { label: 'Trừ điểm', color: '#F59E0B', icon: '➖' },
  approve: { label: 'Duyệt', color: '#22C55E', icon: '✅' },
  reject: { label: 'Từ chối', color: '#EF4444', icon: '🚫' },
};

const ROLE_LABELS = {
  admin: 'Admin',
  manager: 'Quản lý',
  store_manager: 'QLCH',
  staff: 'Nhân viên',
};

export default function ActivityLogView() {
  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['activity-logs'],
    queryFn: () => base44.entities.ActivityLog.list('-created_date', 100),
  });

  if (isLoading) return (
    <div className="flex items-center justify-center py-8">
      <div className="w-5 h-5 border-2 border-[#2E9E9A] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!logs.length) return (
    <div className="text-center py-8 text-sm text-gray-400">Chưa có hoạt động nào được ghi lại</div>
  );

  return (
    <div>
      <h3 className="font-heading font-bold text-[#3D1C02] mb-3 text-sm">📋 Nhật ký hoạt động gần đây</h3>
      <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
        {logs.map(log => {
          const act = ACTION_LABELS[log.action] || { label: log.action, color: '#888', icon: '•' };
          return (
            <div key={log.id} className="bg-white rounded-xl border border-[#EDD9C0] p-3 flex gap-3 items-start">
              <span className="text-base shrink-0 mt-0.5">{act.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-[#3D1C02]">{log.actor_name}</span>
                  {log.actor_role && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold" style={{ background: '#F5E6D0', color: '#9C7A5A' }}>
                      {ROLE_LABELS[log.actor_role] || log.actor_role}
                    </span>
                  )}
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: `${act.color}18`, color: act.color }}>
                    {act.label}
                  </span>
                </div>
                <p className="text-xs text-[#3D1C02] mt-0.5 leading-snug">{log.description}</p>
                <p className="text-[10px] text-gray-400 mt-1">{moment(log.created_date).fromNow()}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}