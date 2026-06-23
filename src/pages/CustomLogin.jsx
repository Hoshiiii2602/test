import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Eye, EyeOff, Mail, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

export default function CustomLogin() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('form'); // 'form' | 'otp'
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const nextUrl = params.get('next') || '/';

  const handleLogin = async (e) => {
    e?.preventDefault();
    if (!email || !password) { toast.error('Vui lòng nhập email và mật khẩu'); return; }
    setLoading(true);
    try {
      await base44.auth.loginViaEmailPassword(email, password);
      toast.success('Đăng nhập thành công!');
      navigate(nextUrl);
      setTimeout(() => window.location.reload(), 300);
    } catch (err) {
      toast.error(err?.message || 'Email hoặc mật khẩu không đúng');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e?.preventDefault();
    if (!email || !password) { toast.error('Vui lòng nhập email và mật khẩu'); return; }
    if (password.length < 6) { toast.error('Mật khẩu phải có ít nhất 6 ký tự'); return; }
    setLoading(true);
    try {
      await base44.auth.register({ email, password });
      toast.success('Mã OTP đã được gửi đến email của bạn');
      setStep('otp');
    } catch (err) {
      toast.error(err?.message || 'Không thể đăng ký');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e?.preventDefault();
    if (!otp) { toast.error('Vui lòng nhập mã OTP'); return; }
    setLoading(true);
    try {
      await base44.auth.verifyOtp({ email, otpCode: otp });
      await base44.auth.loginViaEmailPassword(email, password);
      toast.success('Đăng ký thành công!');
      navigate(nextUrl);
      setTimeout(() => window.location.reload(), 300);
    } catch (err) {
      toast.error(err?.message || 'Mã OTP không đúng');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      await base44.auth.loginWithProvider('google', nextUrl);
    } catch (err) {
      toast.error(err?.message || 'Không thể đăng nhập bằng Google');
      setGoogleLoading(false);
    }
  };

  const switchMode = (m) => {
    setMode(m);
    setStep('form');
    setOtp('');
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'linear-gradient(160deg, #FDF6EC 0%, #F5E6D0 100%)' }}>
      {/* Logo / Header */}
      <div className="pt-12 pb-6 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-3 shadow-md" style={{ background: 'linear-gradient(135deg, #2E9E9A, #1E7A76)' }}>
          <span className="text-3xl">🍫</span>
        </div>
        <h1 className="font-heading text-2xl font-bold text-[#3D1C02]">SAYNAMA</h1>
        <p className="text-sm text-[#9C7A5A] mt-1">
          {mode === 'login' ? 'Đăng nhập để tiếp tục' : 'Tạo tài khoản mới'}
        </p>
      </div>

      {/* Form Card */}
      <div className="flex-1 px-6 pb-8">
        <div className="max-w-sm mx-auto bg-white rounded-3xl shadow-lg p-6 border border-[#EDD9C0]">
          {/* Tab switch */}
          {step === 'form' && (
            <div className="flex gap-2 mb-5 p-1 rounded-xl bg-[#FDF6EC]">
              <button
                onClick={() => switchMode('login')}
                className="flex-1 py-2 rounded-lg text-sm font-bold transition-all"
                style={mode === 'login' ? { background: '#2E9E9A', color: '#fff' } : { background: 'transparent', color: '#2E9E9A' }}
              >
                Đăng nhập
              </button>
              <button
                onClick={() => switchMode('register')}
                className="flex-1 py-2 rounded-lg text-sm font-bold transition-all"
                style={mode === 'register' ? { background: '#2E9E9A', color: '#fff' } : { background: 'transparent', color: '#2E9E9A' }}
              >
                Đăng ký
              </button>
            </div>
          )}

          {/* OTP step */}
          {step === 'otp' ? (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="text-center mb-2">
                <div className="inline-flex w-12 h-12 rounded-full bg-[#FDF6EC] items-center justify-center mb-2">
                  <ShieldCheck className="w-6 h-6 text-[#2E9E9A]" />
                </div>
                <p className="text-sm text-[#3D1C02] font-semibold">Xác nhận OTP</p>
                <p className="text-xs text-[#9C7A5A] mt-1">Nhập mã 6 số đã gửi đến {email}</p>
              </div>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Nhập mã OTP"
                className="w-full text-center tracking-[0.5em] font-bold text-lg rounded-xl border border-[#EDD9C0] py-3 focus:outline-none focus:border-[#2E9E9A]"
                autoFocus
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 disabled:opacity-60"
                style={{ background: '#2E9E9A' }}
              >
                {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <>Xác nhận <ArrowRight className="w-4 h-4" /></>}
              </button>
              <button type="button" onClick={() => setStep('form')} className="w-full text-xs text-[#9C7A5A] hover:underline">
                Quay lại
              </button>
            </form>
          ) : (
            <form onSubmit={mode === 'login' ? handleLogin : handleRegister} className="space-y-4">
              {/* Email */}
              <div>
                <label className="text-xs font-semibold text-[#3D1C02] mb-1.5 block">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9C7A5A]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full rounded-xl border border-[#EDD9C0] pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:border-[#2E9E9A]"
                    required
                  />
                </div>
              </div>

              {/* Password with eye toggle */}
              <div>
                <label className="text-xs font-semibold text-[#3D1C02] mb-1.5 block">Mật khẩu</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9C7A5A]" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#EDD9C0] pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:border-[#2E9E9A]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9C7A5A] hover:text-[#3D1C02]"
                    tabIndex={-1}
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 disabled:opacity-60 mt-2"
                style={{ background: '#2E9E9A' }}
              >
                {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (mode === 'login' ? 'Đăng nhập' : 'Đăng ký')}
              </button>
            </form>
          )}

          {/* Divider */}
          {step === 'form' && (
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-[#EDD9C0]" />
              <span className="text-xs text-[#9C7A5A]">hoặc</span>
              <div className="flex-1 h-px bg-[#EDD9C0]" />
            </div>
          )}

          {/* Google — bottom */}
          {step === 'form' && (
            <button
              onClick={handleGoogle}
              disabled={googleLoading}
              className="w-full py-3 rounded-xl font-bold border border-[#EDD9C0] bg-white text-[#3D1C02] flex items-center justify-center gap-2 hover:bg-[#FDF6EC] disabled:opacity-60"
            >
              {googleLoading ? (
                <div className="w-5 h-5 border-2 border-[#3D1C02] border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
              )}
              Đăng nhập với Google
            </button>
          )}
        </div>

        <p className="text-center text-xs text-[#9C7A5A] mt-5">
          Bằng việc tiếp tục, bạn đồng ý với{' '}
          <Link to="/privacy" className="text-[#2E9E9A] font-semibold hover:underline">Chính sách bảo mật</Link>
        </p>
      </div>
    </div>
  );
}