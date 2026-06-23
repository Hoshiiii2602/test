import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import SongPicker from '@/components/gift/SongPicker';
import GiftCardPreview from '@/components/checkout/GiftCardPreview';

export default function GiftAdd() {
  const navigate = useNavigate();
  const location = useLocation();

  // Pre-fill from navigation state (when editing existing gift)
  const prefill = location.state?.giftData || {};
  const returnPath = location.state?.returnPath || -1;
  const senderName = location.state?.senderName || '';

  const [name, setName] = useState(prefill.recipient?.name || '');
  const [phone, setPhone] = useState(prefill.recipient?.phone || '');
  const [address, setAddress] = useState(prefill.recipient?.address || '');
  const [saveAddr, setSaveAddr] = useState(false);
  const [message, setMessage] = useState(prefill.message || '');
  const [selectedSong, setSelectedSong] = useState(prefill.song || null);
  const [useNewAddr, setUseNewAddr] = useState(!prefill.recipient?.name);

  const { data: me } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  const { data: savedAddresses = [] } = useQuery({
    queryKey: ['saved-addresses', me?.id],
    queryFn: () => base44.entities.SavedAddress.filter({ user_id: me?.id }),
    enabled: !!me?.id,
  });

  // Auto-show address picker if no saved addresses
  useEffect(() => {
    if (savedAddresses.length === 0) setUseNewAddr(true);
  }, [savedAddresses]);

  const handleContinue = async () => {
    if (!name.trim() || !phone.trim() || !address.trim()) {
      toast.error('Vui lòng điền đầy đủ thông tin người nhận');
      return;
    }

    if (saveAddr && me?.id) {
      await base44.entities.SavedAddress.create({ user_id: me.id, name, phone, address, is_default: false });
    }

    const giftData = {
      recipient: { name: name.trim(), phone: phone.trim(), address: address.trim() },
      message: message.trim(),
      song: selectedSong,
    };

    // Store gift data so the checkout modal can read it on re-mount
    sessionStorage.setItem('pendingGiftData', JSON.stringify(giftData));

    // Navigate back to the page that launched us (product detail with checkout open)
    if (typeof returnPath === 'string' && returnPath !== '-1') {
      navigate(returnPath, { state: { giftData } });
    } else {
      navigate(-1);
    }
  };

  const handleBack = () => {
    sessionStorage.removeItem('pendingGiftData');
    if (typeof returnPath === 'string' && returnPath !== '-1') {
      navigate(returnPath);
    } else {
      navigate(-1);
    }
  };

  const displaySender = senderName || me?.full_name || '';

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div style={{ background: '#3D1C02', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={handleBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
          <ArrowLeft style={{ width: 20, height: 20, color: '#FAF3EB' }} />
        </button>
        <h1 style={{ fontSize: 16, fontWeight: 700, color: '#FAF3EB', margin: 0 }}>🎁 Thông tin quà tặng</h1>
      </div>

      <div style={{ padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 480, margin: '0 auto' }}>

        {/* Recipient info */}
        <div style={{ background: '#fff', border: '1px solid #EDE4D8', borderRadius: 16, padding: 16 }}>
          <p style={{ fontSize: 14, fontWeight: 700, color: '#3D1C02', marginBottom: 12 }}>📍 Thông tin người nhận</p>

          {savedAddresses.length > 0 && !useNewAddr ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {savedAddresses.map(addr => (
                <button
                  key={addr.id}
                  onClick={() => { setName(addr.name); setPhone(addr.phone); setAddress(addr.address); }}
                  style={{
                    textAlign: 'left', padding: '10px 12px', borderRadius: 12,
                    border: `2px solid ${phone === addr.phone ? '#3D1C02' : '#EDE4D8'}`,
                    background: phone === addr.phone ? '#FDF6EC' : '#fff',
                    cursor: 'pointer',
                  }}
                >
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#3D1C02', margin: 0 }}>{addr.name} · {addr.phone}</p>
                  <p style={{ fontSize: 12, color: '#9C7A5A', margin: '2px 0 0' }}>{addr.address}</p>
                </button>
              ))}
              <button
                onClick={() => { setUseNewAddr(true); setName(''); setPhone(''); setAddress(''); }}
                style={{ fontSize: 12, color: '#C47A2B', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', textDecoration: 'underline', marginTop: 2 }}
              >
                + Nhập địa chỉ mới
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {savedAddresses.length > 0 && (
                <button onClick={() => setUseNewAddr(false)} style={{ fontSize: 12, color: '#9C7A5A', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', textDecoration: 'underline' }}>
                  ← Chọn từ địa chỉ đã lưu
                </button>
              )}
              <Input placeholder="Tên người nhận *" value={name} onChange={e => setName(e.target.value)} className="rounded-xl" />
              <Input placeholder="Số điện thoại *" value={phone} onChange={e => setPhone(e.target.value)} className="rounded-xl" />
              <Input placeholder="Địa chỉ giao hàng *" value={address} onChange={e => setAddress(e.target.value)} className="rounded-xl" />
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#3D1C02', cursor: 'pointer' }}>
                <input type="checkbox" checked={saveAddr} onChange={e => setSaveAddr(e.target.checked)} />
                Lưu địa chỉ này
              </label>
            </div>
          )}
        </div>

        {/* Message */}
        <div style={{ background: '#fff', border: '1px solid #EDE4D8', borderRadius: 16, padding: 16 }}>
          <p style={{ fontSize: 14, fontWeight: 700, color: '#3D1C02', marginBottom: 12 }}>💌 Thiệp & Lời nhắn</p>
          <Textarea
            placeholder="Lời nhắn yêu thương (tuỳ chọn, tối đa 200 ký tự)"
            value={message}
            onChange={e => setMessage(e.target.value.slice(0, 200))}
            className="rounded-xl resize-none"
            style={{ height: 80 }}
          />
          <p style={{ fontSize: 11, color: '#9C7A5A', textAlign: 'right', marginTop: 4 }}>{message.length}/200</p>
        </div>

        {/* Song picker */}
        <div style={{ background: '#fff', border: '1px solid #EDE4D8', borderRadius: 16, padding: 16 }}>
          <p style={{ fontSize: 14, fontWeight: 700, color: '#3D1C02', marginBottom: 12 }}>🎵 Chọn bài hát tặng kèm (tuỳ chọn)</p>
          <SongPicker selectedSong={selectedSong} onSelect={setSelectedSong} />
        </div>

        {/* Preview */}
        {(name || message) && (
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#3D1C02', marginBottom: 8 }}>Preview thiệp:</p>
            <GiftCardPreview
              sender={displaySender}
              recipient={name}
              message={message}
              songTitle={selectedSong?.title}
              songVideoId={selectedSong?.videoId}
              size="small"
            />
          </div>
        )}

        {/* CTA */}
        <Button
          onClick={handleContinue}
          className="w-full h-12 rounded-xl text-sm font-bold"
          style={{ background: '#3D1C02', color: '#E8B84B' }}
        >
          Tiếp tục →
        </Button>
      </div>
    </div>
  );
}