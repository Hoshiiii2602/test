import React, { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function VoiceRecorder({ voiceUrl, onUpload }) {
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [duration, setDuration] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const audioRef = useRef(null);
  const MAX_DURATION = 60;

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Prefer audio/mp4 (iOS Safari native), then ogg, then browser default
      const mimeType = MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')
          ? 'audio/ogg;codecs=opus'
          : '';
      const mediaRecorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      const finalMime = mediaRecorder.mimeType || 'audio/webm';
      const ext = finalMime.includes('mp4') ? 'mp4' : finalMime.includes('ogg') ? 'ogg' : 'webm';

      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: finalMime });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        stream.getTracks().forEach(t => t.stop());

        setUploading(true);
        try {
          const file = new File([blob], `voice-${Date.now()}.${ext}`, { type: finalMime });
          const { file_url } = await base44.integrations.Core.UploadFile({ file });
          window.__GIFT_VOICE_URL__ = file_url;
          sessionStorage.setItem('giftVoiceUrl', file_url);
          window.dispatchEvent(new Event('giftVoiceUpdated'));
          onUpload(file_url);
          toast.success('🎙️ Giọng nói đã lưu thành công ✓');
        } catch {
          toast.error('Lưu giọng nói thất bại, thử lại');
        } finally {
          setUploading(false);
        }
      };

      mediaRecorder.start();
      setRecording(true);
      setDuration(0);

      timerRef.current = setInterval(() => {
        setDuration(d => {
          if (d >= MAX_DURATION - 1) {
            stopRecording();
            return MAX_DURATION;
          }
          return d + 1;
        });
      }, 1000);
    } catch {
      toast.error('Không thể truy cập microphone. Vui lòng cho phép quyền micro.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
    clearInterval(timerRef.current);
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play();
      setPlaying(true);
    }
  };

  const deleteRecording = () => {
    setAudioUrl(null);
    setDuration(0);
    setPlaying(false);
    window.__GIFT_VOICE_URL__ = null;
    sessionStorage.removeItem('giftVoiceUrl');
    window.dispatchEvent(new Event('giftVoiceUpdated'));
    onUpload(null);
  };

  const displayUrl = audioUrl || voiceUrl;

  return (
    <div style={{
      border: '1.5px solid #C47A2B',
      borderRadius: 12,
      padding: 16,
      background: '#FDF6EC',
      marginTop: 12,
    }}>
      <style>{`
        @keyframes wave {
          0%, 100% { transform: scaleY(0.5); }
          50% { transform: scaleY(1.5); }
        }
      `}</style>

      <div style={{ fontSize: 13, fontWeight: 600, color: '#3D1C02', marginBottom: 4 }}>
        🎙️ Ghi âm lời nhắn <span style={{ fontWeight: 400, color: '#9C7A5A', fontSize: 11 }}>(tuỳ chọn)</span>
      </div>
      <div style={{ fontSize: 11, color: '#888', marginBottom: 12 }}>
        Ghi lại giọng nói của bạn để gửi kèm thiệp · Tối đa 60 giây
      </div>

      {!displayUrl ? (
        <div style={{ textAlign: 'center' }}>
          {recording && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3, height: 40 }}>
                {[...Array(12)].map((_, i) => (
                  <div key={i} style={{
                    width: 4,
                    borderRadius: 2,
                    background: '#C47A2B',
                    height: 20,
                    animation: `wave 0.8s ease-in-out infinite`,
                    animationDelay: `${i * 0.07}s`,
                  }} />
                ))}
              </div>
              <div style={{ fontSize: 13, color: '#E24B4A', fontWeight: 600, marginTop: 8 }}>
                🔴 Đang ghi... {duration}s / {MAX_DURATION}s
              </div>
              <div style={{ height: 4, background: '#E0D0C0', borderRadius: 2, marginTop: 8 }}>
                <div style={{
                  height: 4, background: '#E24B4A', borderRadius: 2,
                  width: `${(duration / MAX_DURATION) * 100}%`,
                  transition: 'width 1s linear',
                }} />
              </div>
            </div>
          )}
          <button
            onClick={recording ? stopRecording : startRecording}
            style={{
              width: 64, height: 64, borderRadius: '50%',
              background: recording ? '#E24B4A' : '#3D1C02',
              border: 'none', cursor: 'pointer',
              color: '#E8B84B', fontSize: 24,
              display: 'flex', alignItems: 'center',
              justifyContent: 'center', margin: '0 auto',
              boxShadow: recording ? '0 0 0 8px rgba(226,75,74,0.2)' : 'none',
            }}
          >
            {recording ? '⏹' : '🎙️'}
          </button>
          <div style={{ fontSize: 12, color: '#888', marginTop: 8 }}>
            {recording ? 'Bấm để dừng ghi' : 'Bấm để bắt đầu ghi âm'}
          </div>
        </div>
      ) : (
        <div>
          <div style={{
            display: 'flex', alignItems: 'center',
            gap: 12, background: 'white',
            borderRadius: 10, padding: '10px 14px',
            border: '1px solid #E8D5C0',
          }}>
            <audio ref={audioRef} src={displayUrl} onEnded={() => setPlaying(false)} />
            <button onClick={togglePlay} style={{
              width: 40, height: 40, borderRadius: '50%',
              background: '#3D1C02', border: 'none',
              color: '#E8B84B', fontSize: 16, cursor: 'pointer',
              flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {playing ? '⏸' : '▶'}
            </button>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: '#3D1C02', fontWeight: 500 }}>🎙️ Lời nhắn giọng nói</div>
              <div style={{ fontSize: 11, color: uploading ? '#C47A2B' : '#888' }}>
                {uploading ? '⬆️ Đang lưu...' : `${duration > 0 ? duration + 's · ' : ''}✓ Đã lưu`}
              </div>
            </div>
            {!uploading && (
              <button onClick={deleteRecording} style={{
                background: 'none', border: 'none',
                color: '#E24B4A', cursor: 'pointer', fontSize: 18,
              }}>🗑️</button>
            )}
          </div>
          {!uploading && (
            <button
              onClick={deleteRecording}
              style={{
                marginTop: 8, width: '100%', padding: '8px',
                background: 'none', border: '1px solid #C47A2B',
                borderRadius: 8, color: '#C47A2B',
                cursor: 'pointer', fontSize: 12,
              }}
            >
              🔄 Ghi lại
            </button>
          )}
        </div>
      )}
    </div>
  );
}