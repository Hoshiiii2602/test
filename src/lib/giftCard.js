import { base44 } from '@/api/base44Client';

const GIFT_BASE = 'https://saynama-gift-message-y9cu.bolt.host';

/**
 * Creates a GiftCard record in the database and returns a short URL.
 * Short URL format: https://saynama-gift-message-y9cu.bolt.host/?id=<record_id>
 */
export async function createGiftCardRecord({ senderName, recipientName, message, selectedSong, voiceUrl } = {}) {
  const resolvedVoice = voiceUrl || window.__GIFT_VOICE_URL__ || sessionStorage.getItem('giftVoiceUrl') || null;

  console.log('=== SAVING GIFT CARD ===');
  console.log('sender:', senderName);
  console.log('recipient:', recipientName);
  console.log('message:', message);
  console.log('songId:', selectedSong?.videoId);
  console.log('voiceUrl (resolved):', resolvedVoice);
  console.log('voiceUrl (param):', voiceUrl);
  console.log('voiceUrl (window):', window.__GIFT_VOICE_URL__);
  console.log('voiceUrl (session):', sessionStorage.getItem('giftVoiceUrl'));

  const record = await base44.entities.GiftCard.create({
    sender_name: senderName || '',
    recipient_name: recipientName || '',
    message: message || '',
    song_video_id: selectedSong?.videoId || null,
    song_title: selectedSong?.title || null,
    song_artist: selectedSong?.artist || null,
    voice_url: resolvedVoice,
  });

  console.log('Gift card saved with ID:', record.id);
  console.log('voice_url saved:', record.voice_url);
  const shortUrl = `${GIFT_BASE}/?id=${record.id}`;
  console.log('Short URL:', shortUrl);

  return shortUrl;
}