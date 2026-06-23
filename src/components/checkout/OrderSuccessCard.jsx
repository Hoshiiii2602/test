import React from 'react';
import { CheckCircle2, X } from 'lucide-react';
import GiftCardPreview from './GiftCardPreview';
import { buildGiftURL } from './GiftCardPreview';
import { Link } from 'react-router-dom';

export default function OrderSuccessCard({
  orderCode, orderType, recipientName, senderName,
  giftMessage, songTitle, songVideoId, includeCard, defaultSettings,
  giftVoiceUrl,
  giftPageUrl,   // pre-built short URL (from createGiftCardRecord)
  addOnGiftOrderCode, addOnRecipientName, addOnMessage, addOnSongTitle, addOnSongVideoId,
  onClose,
}) {
  const isGift = orderType === 'gift';
  const hasAddOn = !!addOnGiftOrderCode;

  const personalMessage = isGift ? giftMessage : defaultSettings?.personal_message || 'Cảm ơn bạn đã tin tưởng và lựa chọn Saynama! 🍫';
  const personalSong = isGift ? songTitle : defaultSettings?.default_song_title;
  const personalSongId = isGift ? songVideoId : defaultSettings?.default_song_id;

  // Use pre-built short URL if available (gift orders), otherwise fall back to long URL (personal)
  const personalUrl = giftPageUrl || buildGiftURL({
    sender: isGift ? senderName : 'Saynama',
    recipient: recipientName,
    message: personalMessage,
    songVideoId: personalSongId,
    voiceUrl: isGift ? giftVoiceUrl : null,
  });

  const addOnUrl = hasAddOn ? buildGiftURL({
    sender: senderName,
    recipient: addOnRecipientName,
    message: addOnMessage,
    songVideoId: addOnSongVideoId,
  }) : null;

  return (
    <div className="py-6 space-y-4">
      <div className="text-center relative">
        <button onClick={onClose} style={{ position: 'absolute', top: 0, right: 0, width: 32, height: 32, borderRadius: '50%', background: '#F3F4F6', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <X style={{ width: 16, height: 16, color: '#6B7280' }} />
        </button>
        <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-3">
          <CheckCircle2 className="w-8 h-8 text-green-500" />
        </div>
        <h3 className="font-heading text-xl font-bold text-[#3D1C02]">Đặt hàng thành công!</h3>
        <p className="text-sm text-[#9C7A5A] mt-0.5">
          {hasAddOn ? 'Cả 2 đơn đã được ghi nhận 🍫' : isGift ? `Quà tặng sẽ giao đến ${recipientName}` : 'Cảm ơn bạn đã mua hàng từ Saynama 🍫'}
        </p>
      </div>

      {/* Order codes */}
      <div className={`grid gap-2 ${hasAddOn ? 'grid-cols-2' : 'grid-cols-1'}`}>
        <div className="bg-[#F5E6D0] rounded-xl px-3 py-2.5 text-center">
          <p className="text-[10px] text-[#9C7A5A]">📦 {hasAddOn ? 'Đơn của bạn' : 'Mã đơn hàng'}</p>
          <p className="font-heading font-bold text-base text-[#C47A2B]">{orderCode}</p>
        </div>
        {hasAddOn && (
          <div className="bg-[#F5E6D0] rounded-xl px-3 py-2.5 text-center">
            <p className="text-[10px] text-[#9C7A5A]">🎁 Đơn quà ({addOnRecipientName})</p>
            <p className="font-heading font-bold text-base text-[#C47A2B]">{addOnGiftOrderCode}</p>
          </div>
        )}
      </div>

      {/* Personal card */}
      {(isGift || includeCard) && (
        <div>
          <p className="text-xs font-semibold text-[#3D1C02] mb-1.5">
            {isGift ? '💌 Thiệp quà tặng' : '💌 Thiệp của bạn'}
          </p>
          <GiftCardPreview
            sender={isGift ? senderName : 'Saynama'}
            recipient={recipientName}
            message={personalMessage}
            songTitle={personalSong}
            songVideoId={personalSongId}
            voiceUrl={isGift ? giftVoiceUrl : null}
            giftPageUrl={personalUrl}
            size="small"
          />
          <a href={personalUrl} target="_blank" rel="noopener noreferrer"
            className="mt-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-[#C47A2B] underline">
            👁️ Xem thiệp {isGift ? 'quà tặng' : 'của bạn'}
          </a>
        </div>
      )}

      {/* Add-on gift card */}
      {hasAddOn && (
        <div>
          <p className="text-xs font-semibold text-[#3D1C02] mb-1.5">🎁 Thiệp quà tặng thêm</p>
          <GiftCardPreview
            sender={senderName}
            recipient={addOnRecipientName}
            message={addOnMessage}
            songTitle={addOnSongTitle}
            songVideoId={addOnSongVideoId}
            size="small"
          />
          <a href={addOnUrl} target="_blank" rel="noopener noreferrer"
            className="mt-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-[#C47A2B] underline">
            👁️ Xem thiệp quà tặng
          </a>
        </div>
      )}

    </div>
  );
}