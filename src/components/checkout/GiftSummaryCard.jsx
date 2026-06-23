import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import GiftCardPreview from './GiftCardPreview';

export default function GiftSummaryCard({ giftData, senderName, subtotal, shippingFee, onRemove, onEdit, onAddressChange }) {
  const [expanded, setExpanded] = useState(false);
  const [editingAddr, setEditingAddr] = useState(false);
  const [addrDraft, setAddrDraft] = useState(giftData?.recipient?.address || '');

  if (!giftData) return null;
  const { recipient, message, song } = giftData;

  const handleAddrSave = () => {
    onAddressChange(addrDraft);
    setEditingAddr(false);
  };

  return (
    <div style={{ border: '1.5px solid #E8B84B', borderRadius: 16, overflow: 'hidden', background: '#FFFCF5' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: '#FDF6EC', borderBottom: '1px solid #EDE4D8' }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: '#3D1C02' }}>🎁 Quà tặng thêm</span>
        <button onClick={onRemove} style={{ fontSize: 16, color: '#9C7A5A', background: 'none', border: 'none', cursor: 'pointer', lineHeight: 1 }}>✕</button>
      </div>

      {/* Compact view */}
      <div style={{ padding: '10px 14px' }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: '#3D1C02', margin: 0 }}>👤 {recipient.name}</p>
        {!expanded && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 3 }}>
            <p style={{ fontSize: 12, color: '#9C7A5A', margin: 0, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: 8 }}>📍 {recipient.address}</p>
            <button
              onClick={() => setExpanded(true)}
              style={{ fontSize: 18, color: '#C8832A', background: 'none', border: 'none', cursor: 'pointer', lineHeight: 1, flexShrink: 0 }}
            >›</button>
          </div>
        )}
      </div>

      {/* Expanded view */}
      {expanded && (
        <div style={{ padding: '0 14px 14px', borderTop: '1px dashed #EDE4D8', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Address (editable) */}
          <div style={{ marginTop: 10 }}>
            {editingAddr ? (
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <Input
                  value={addrDraft}
                  onChange={e => setAddrDraft(e.target.value)}
                  className="rounded-xl text-xs h-9 flex-1"
                />
                <button onClick={handleAddrSave} style={{ fontSize: 18, color: '#22c55e', background: 'none', border: 'none', cursor: 'pointer' }}>✓</button>
                <button onClick={() => { setAddrDraft(recipient.address); setEditingAddr(false); }} style={{ fontSize: 16, color: '#9C7A5A', background: 'none', border: 'none', cursor: 'pointer' }}>✕</button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <p style={{ fontSize: 12, color: '#9C7A5A', margin: 0, flex: 1 }}>📍 {recipient.address}</p>
                <button onClick={() => setEditingAddr(true)} style={{ fontSize: 14, background: 'none', border: 'none', cursor: 'pointer' }}>✏️</button>
              </div>
            )}
          </div>

          {/* Message */}
          {message && (
            <div style={{ background: '#FDF6EC', borderRadius: 10, padding: '8px 10px' }}>
              <p style={{ fontSize: 11, color: '#9C7A5A', margin: '0 0 2px' }}>💌 Lời nhắn:</p>
              <p style={{ fontSize: 13, color: '#3D1C02', margin: 0, fontStyle: 'italic' }}>"{message}"</p>
            </div>
          )}

          {/* Song */}
          {song && (
            <p style={{ fontSize: 12, color: '#3D1C02', margin: 0 }}>🎵 Nhạc: {song.title}{song.artist ? ` - ${song.artist}` : ''}</p>
          )}

          {/* Preview */}
          {(recipient.name || message) && (
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, color: '#3D1C02', marginBottom: 6 }}>Preview thiệp:</p>
              <GiftCardPreview
                sender={senderName}
                recipient={recipient.name}
                message={message}
                songTitle={song?.title}
                songVideoId={song?.videoId}
                size="small"
              />
            </div>
          )}

          {/* Edit + collapse */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
            <button
              onClick={onEdit}
              style={{ fontSize: 13, fontWeight: 600, color: '#C8832A', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
            >
              ✏️ Chỉnh sửa thông tin quà
            </button>
            <button
              onClick={() => setExpanded(false)}
              style={{ fontSize: 18, color: '#C8832A', background: 'none', border: 'none', cursor: 'pointer', lineHeight: 1 }}
            >∧</button>
          </div>
        </div>
      )}
    </div>
  );
}