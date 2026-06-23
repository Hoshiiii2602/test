import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import SongPicker from '@/components/gift/SongPicker';
import GiftCardPreview from './GiftCardPreview';

function GiftProductPicker({ giftItems, setGiftItems, allProducts }) {
  const addedIds = new Set(giftItems.map(i => i.product.id));

  const handleAdd = (product) => {
    setGiftItems(prev => [...prev, { product, qty: 1 }]);
  };
  const handleQty = (productId, delta) => {
    setGiftItems(prev => {
      const next = prev.map(i => i.product.id === productId ? { ...i, qty: Math.max(1, i.qty + delta) } : i);
      return next;
    });
  };
  const handleRemove = (productId) => {
    setGiftItems(prev => prev.filter(i => i.product.id !== productId));
  };

  return (
    <div>
      <p className="text-xs font-semibold text-[#3D1C02] mb-2">📦 Sản phẩm tặng:</p>

      {/* Selected gift items */}
      {giftItems.length > 0 && (
        <div className="space-y-2 mb-3">
          {giftItems.map(({ product, qty }) => (
            <div key={product.id} className="flex items-center gap-2 bg-white rounded-xl border border-[#EDD9C0] p-2">
              <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                {product.thumbnail_url || product.image_url
                  ? <img src={product.thumbnail_url || product.image_url} alt={product.name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full bg-[#f5e6d0] flex items-center justify-center text-sm">🍫</div>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold line-clamp-1">{product.name}</p>
                <p className="text-[11px] text-[#C47A2B] font-bold">{(product.price * qty).toLocaleString()}đ</p>
              </div>
              <div className="flex items-center gap-1 border border-[#EDD9C0] rounded-lg overflow-hidden">
                <button onClick={() => handleQty(product.id, -1)} className="w-6 h-6 flex items-center justify-center text-[#9C7A5A] hover:bg-[#f5e6d0] text-sm font-bold">−</button>
                <span className="w-5 text-center text-xs font-bold">{qty}</span>
                <button onClick={() => handleQty(product.id, 1)} className="w-6 h-6 flex items-center justify-center text-[#9C7A5A] hover:bg-[#f5e6d0] text-sm font-bold">+</button>
              </div>
              <button onClick={() => handleRemove(product.id)} className="text-[#9C7A5A] hover:text-red-500 text-xs ml-1 font-bold">✕</button>
            </div>
          ))}
        </div>
      )}

      {/* Product scroll */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {allProducts.filter(p => p.status !== 'out_of_stock').map(product => {
          const inCart = addedIds.has(product.id);
          return (
            <div key={product.id} className="shrink-0 w-24 bg-white rounded-xl border border-[#EDD9C0] overflow-hidden flex flex-col">
              <div className="w-full aspect-square overflow-hidden">
                {(product.thumbnail_url || product.image_url)
                  ? <img src={product.thumbnail_url || product.image_url} alt={product.name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full bg-[#f5e6d0] flex items-center justify-center text-xl">🍫</div>}
              </div>
              <div className="p-1.5 flex flex-col flex-1">
                <p className="text-[9px] font-semibold leading-tight line-clamp-2 flex-1">{product.name}</p>
                <p className="text-[9px] text-[#C47A2B] font-bold mt-0.5">{Number(product.price).toLocaleString()}đ</p>
                <button
                  onClick={() => inCart ? null : handleAdd(product)}
                  disabled={inCart}
                  className="mt-1 w-6 h-6 rounded-full flex items-center justify-center mx-auto"
                  style={{ background: inCart ? '#EDD9C0' : '#3D1C02' }}
                >
                  <Plus className="w-3 h-3" style={{ color: inCart ? '#9C7A5A' : '#E8B84B' }} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function GiftAddressInput({ userId, recipient, onChange }) {
  const { data: savedAddresses = [] } = useQuery({
    queryKey: ['saved-addresses', userId],
    queryFn: () => base44.entities.SavedAddress.filter({ user_id: userId }),
    enabled: !!userId,
  });
  const [useNew, setUseNew] = useState(false);

  return (
    <div>
      <p className="text-xs font-semibold text-[#3D1C02] mb-2">📍 Địa chỉ người nhận:</p>
      {savedAddresses.length > 0 && !useNew ? (
        <div className="space-y-1.5">
          {savedAddresses.map(addr => (
            <button key={addr.id} type="button" onClick={() => onChange({ name: addr.name, phone: addr.phone, address: addr.address })}
              className="w-full text-left p-2.5 rounded-xl border-2 transition-all text-xs"
              style={{ borderColor: recipient.phone === addr.phone ? '#3D1C02' : '#EDD9C0', background: recipient.phone === addr.phone ? '#FDF6EC' : '#fff' }}>
              <p className="font-bold text-[#3D1C02]">{addr.name} · {addr.phone}</p>
              <p className="text-[#9C7A5A] mt-0.5">{addr.address}</p>
            </button>
          ))}
          <button type="button" onClick={() => { setUseNew(true); onChange({ name: '', phone: '', address: '' }); }}
            className="text-xs text-[#C47A2B] underline">+ Nhập địa chỉ mới</button>
        </div>
      ) : (
        <div className="space-y-2">
          {useNew && <button type="button" onClick={() => setUseNew(false)} className="text-xs text-[#9C7A5A] underline">← Địa chỉ đã lưu</button>}
          <Input placeholder="Tên người nhận *" value={recipient.name} onChange={e => onChange({ ...recipient, name: e.target.value })} className="rounded-xl text-xs h-9" />
          <Input placeholder="Số điện thoại *" value={recipient.phone} onChange={e => onChange({ ...recipient, phone: e.target.value })} className="rounded-xl text-xs h-9" />
          <Input placeholder="Địa chỉ giao hàng *" value={recipient.address} onChange={e => onChange({ ...recipient, address: e.target.value })} className="rounded-xl text-xs h-9" />
        </div>
      )}
    </div>
  );
}

export default function AddOnGiftSection({ userId, senderName, allProducts, giftItems, setGiftItems, recipient, setRecipient, giftMessage, setGiftMessage, selectedSong, setSelectedSong }) {
  const [expanded, setExpanded] = useState(false);

  const toggle = () => {
    setExpanded(v => !v);
    if (expanded) {
      // reset when closing
      setGiftItems([]);
      setRecipient({ name: '', phone: '', address: '' });
      setGiftMessage('');
      setSelectedSong(null);
    }
  };

  return (
    <div className="rounded-2xl border border-[#EDD9C0] overflow-hidden bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-[#3D1C02]">🎁 Tặng thêm cho người thân?</p>
          <p className="text-[11px] text-[#9C7A5A]">Gửi cùng 1 lần thanh toán</p>
        </div>
        <button
          type="button"
          onClick={toggle}
          className="text-xs font-bold px-3 py-1.5 rounded-xl transition-all"
          style={expanded
            ? { border: '1.5px solid #EF4444', color: '#EF4444', background: '#fff' }
            : { background: '#3D1C02', color: '#E8B84B', border: 'none' }
          }
        >
          {expanded ? 'Bỏ tặng quà ✕' : 'Thêm +'}
        </button>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="border-t border-[#EDD9C0] px-4 py-4 space-y-4" style={{ background: '#FDF6EC' }}>
          <GiftProductPicker giftItems={giftItems} setGiftItems={setGiftItems} allProducts={allProducts} />

          <div className="border-t border-[#EDD9C0] pt-4">
            <GiftAddressInput userId={userId} recipient={recipient} onChange={setRecipient} />
          </div>

          <div className="border-t border-[#EDD9C0] pt-4 space-y-3">
            <p className="text-xs font-semibold text-[#3D1C02]">💌 Thiệp & Nhạc:</p>
            <div>
              <Textarea
                placeholder="Lời nhắn yêu thương... (tối đa 200 ký tự)"
                value={giftMessage}
                onChange={e => setGiftMessage(e.target.value.slice(0, 200))}
                className="rounded-xl h-16 resize-none text-xs"
              />
              <p className="text-[10px] text-[#9C7A5A] mt-1 text-right">{giftMessage.length}/200</p>
            </div>

            <SongPicker selectedSong={selectedSong} onSelect={setSelectedSong} />

            {(recipient.name || giftMessage) && (
              <div>
                <p className="text-[11px] font-semibold text-[#3D1C02] mb-1.5">Preview thiệp:</p>
                <GiftCardPreview
                  sender={senderName}
                  recipient={recipient.name}
                  message={giftMessage}
                  songTitle={selectedSong?.title}
                  songVideoId={selectedSong?.videoId}
                  size="small"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}