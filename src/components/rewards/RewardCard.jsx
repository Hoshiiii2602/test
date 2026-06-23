import React from 'react';
import { Gift, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const T = {
  text: '#1E0F00', eyebrow: '#B08D6A', gold: '#C8832A',
  card: '#FFFFFF', border: '#EDE4D8', surface: '#F5EDE0', dark: '#3D2010',
};

export default function RewardCard({ reward, userPoints, onRedeem }) {
  const navigate = useNavigate();
  const canAfford = userPoints >= reward.points_required;
  const outOfStock = reward.quantity !== undefined && reward.quantity !== null && reward.quantity <= 0;
  const disabled = !canAfford || outOfStock;

  return (
    <div
      className="active:scale-[0.97] transition-transform"
      onClick={() => navigate(`/rewards/${reward.id}`)}
      style={{
        background: T.card, border: `1px solid ${T.border}`,
        borderRadius: 16, display: 'flex', flexDirection: 'column',
        height: '100%', width: '100%', overflow: 'hidden', cursor: 'pointer',
      }}
    >
      {/* Image zone — responsive 4:3 */}
      <div style={{ width: '100%', aspectRatio: '4/3', background: T.surface, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {reward.image_url
          ? <img src={reward.image_url} alt={reward.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          : <div style={{ width: 40, height: 40, borderRadius: '50%', background: T.border, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Gift style={{ width: 20, height: 20, color: T.gold }} />
            </div>
        }
      </div>

      {/* Body — fixed height so all cards uniform */}
      <div style={{ padding: '10px', display: 'flex', flexDirection: 'column', height: 100 }}>
        <p style={{ fontSize: 12, fontWeight: 700, color: T.text, lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', margin: 0, flexShrink: 0 }}>
          {reward.name}
        </p>
        {reward.description && (
          <p style={{ fontSize: 10, color: T.eyebrow, lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden', margin: '3px 0 0', flexShrink: 0 }}>
            {reward.description}
          </p>
        )}
        {/* Points + button pushed to bottom */}
        <div style={{ marginTop: 'auto', paddingTop: 6, borderTop: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
            <Star style={{ width: 10, height: 10, color: '#2E9E9A', fill: '#2E9E9A' }} />
            <span style={{ fontSize: 11, fontWeight: 700, color: '#2E9E9A', whiteSpace: 'nowrap' }}>{reward.points_required.toLocaleString()}</span>
          </div>
          <button
            disabled={disabled}
            onClick={e => { e.stopPropagation(); !disabled && onRedeem(reward); }}
            style={{
              padding: '5px 10px', borderRadius: 99, fontSize: 10, fontWeight: 700,
              border: disabled ? `1px solid ${T.border}` : 'none',
              cursor: disabled ? 'not-allowed' : 'pointer',
              background: disabled ? T.border : '#2E9E9A',
              color: disabled ? T.eyebrow : '#ffffff',
              flexShrink: 0, whiteSpace: 'nowrap',
              transition: 'background 0.15s',
            }}
          >
            {outOfStock ? 'Hết' : !canAfford ? 'Chưa đủ' : 'Đổi ngay'}
          </button>
        </div>
      </div>
    </div>
  );
}