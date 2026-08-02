import { useState, useEffect, useCallback } from 'react';
import { X, Mail, Lock, User, Phone, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

interface AuthModalProps {
  mode: 'login' | 'signup';
  onClose: () => void;
  onSwitchMode: (mode: 'login' | 'signup') => void;
}

const SAUDI_PHONE_REGEX = /^\+9665\d{8}$/;

export default function AuthModal({ mode, onClose, onSwitchMode }: AuthModalProps) {
  const { signIn, signUp } = useAuth();

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Signup state
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupPasswordConfirm, setSignupPasswordConfirm] = useState('');
  const [signupPhone, setSignupPhone] = useState('+9665');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupPasswordConfirm, setShowSignupPasswordConfirm] = useState(false);

  // Shared
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot password
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<'email' | 'code' | 'reset'>('email');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotCode, setForgotCode] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');

  useEffect(() => {
    setError('');
    setSuccess('');
  }, [mode, forgotStep]);

  const validatePhone = (phone: string) => SAUDI_PHONE_REGEX.test(phone.replace(/\s/g, ''));

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await signIn(loginEmail, loginPassword);
    setLoading(false);
    if (error) {
      setError(error);
    } else {
      onClose();
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validatePhone(signupPhone)) {
      setError('رقم الهاتف يجب أن يكون سعودياً ويبدأ بـ +9665 متبوعاً بـ 8 أرقام');
      return;
    }
    if (signupPassword.length < 6) {
      setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }
    if (signupPassword !== signupPasswordConfirm) {
      setError('كلمتا المرور غير متطابقتين — يوجد خطأ في كلمة المرور');
      return;
    }

    setLoading(true);
    const { error } = await signUp(signupEmail, signupPassword, signupPhone);
    setLoading(false);
    if (error) {
      setError(error);
    } else {
      setSuccess('تم إنشاء حسابك بنجاح! مرحباً بك في متجر العنود');
      setTimeout(onClose, 1500);
    }
  };

  const handleForgotRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/password-reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` },
        body: JSON.stringify({ action: 'request-reset', email: forgotEmail }),
      });
      const data = await res.json();
      setLoading(false);
      if (!res.ok || data.error) {
        setError(data.error || 'حدث خطأ');
        return;
      }
      setSuccess('تم إرسال رمز التحقق إلى بريدك الإلكتروني');
      setForgotStep('code');
    } catch {
      setLoading(false);
      setError('تعذر الاتصال بالخادم');
    }
  };

  const handleForgotVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (forgotCode.length !== 6) {
      setError('رمز التحقق يجب أن يكون 6 أرقام');
      return;
    }
    setForgotStep('reset');
  };

  const handleForgotReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (forgotNewPassword.length < 6) {
      setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/password-reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` },
        body: JSON.stringify({
          action: 'verify-and-reset',
          email: forgotEmail,
          code: forgotCode,
          newPassword: forgotNewPassword,
        }),
      });
      const data = await res.json();
      setLoading(false);
      if (!res.ok || data.error) {
        setError(data.error || 'حدث خطأ');
        return;
      }
      setSuccess('تم تحديث كلمة المرور بنجاح! يمكنك تسجيل الدخول الآن');
      setTimeout(() => {
        setForgotOpen(false);
        setForgotStep('email');
        setForgotEmail('');
        setForgotCode('');
        setForgotNewPassword('');
      }, 1500);
    } catch {
      setLoading(false);
      setError('تعذر الاتصال بالخادم');
    }
  };

  if (forgotOpen) {
    return (
      <AuthShell onClose={onClose} title="نسيت كلمة المرور" icon={<KeyRound className="h-5 w-5 text-gold-400" />}>
        {forgotStep === 'email' && (
          <form onSubmit={handleForgotRequest} className="space-y-4">
            <p className="text-sm text-noir-400">أدخلي بريدك الإلكتروني لإرسال رمز التحقق</p>
            <FormInput
              icon={<Mail className="h-4 w-4" />}
              type="email"
              placeholder="البريد الإلكتروني"
              value={forgotEmail}
              onChange={setForgotEmail}
              required
            />
            {error && <ErrorAlert msg={error} />}
            {success && <SuccessAlert msg={success} />}
            <button type="submit" disabled={loading} className="btn-gold w-full disabled:opacity-50">
              {loading ? 'جاري الإرسال...' : 'إرسال رمز التحقق'}
            </button>
            <button type="button" onClick={() => setForgotOpen(false)} className="btn-ghost w-full">
              رجوع لتسجيل الدخول
            </button>
          </form>
        )}

        {forgotStep === 'code' && (
          <form onSubmit={handleForgotVerify} className="space-y-4">
            <p className="text-sm text-noir-400">أدخلي رمز التحقق المرسل إلى بريدك الإلكتروني</p>
            <FormInput
              icon={<KeyRound className="h-4 w-4" />}
              type="text"
              placeholder="رمز التحقق (6 أرقام)"
              value={forgotCode}
              onChange={setForgotCode}
              maxLength={6}
              required
            />
            {error && <ErrorAlert msg={error} />}
            {success && <SuccessAlert msg={success} />}
            <button type="submit" className="btn-gold w-full">تحقق</button>
          </form>
        )}

        {forgotStep === 'reset' && (
          <form onSubmit={handleForgotReset} className="space-y-4">
            <p className="text-sm text-noir-400">أدخلي كلمة المرور الجديدة</p>
            <FormInput
              icon={<Lock className="h-4 w-4" />}
              type="password"
              placeholder="كلمة المرور الجديدة"
              value={forgotNewPassword}
              onChange={setForgotNewPassword}
              required
            />
            {error && <ErrorAlert msg={error} />}
            {success && <SuccessAlert msg={success} />}
            <button type="submit" disabled={loading} className="btn-gold w-full disabled:opacity-50">
              {loading ? 'جاري التحديث...' : 'تحديث كلمة المرور'}
            </button>
          </form>
        )}
      </AuthShell>
    );
  }

  if (mode === 'login') {
    return (
      <AuthShell onClose={onClose} title="تسجيل الدخول" icon={<User className="h-5 w-5 text-gold-400" />}>
        <form onSubmit={handleLogin} className="space-y-4">
          <FormInput
            icon={<Mail className="h-4 w-4" />}
            type="email"
            placeholder="البريد الإلكتروني أو اسم المستخدم"
            value={loginEmail}
            onChange={setLoginEmail}
            required
          />
          <FormInput
            icon={<Lock className="h-4 w-4" />}
            type={showPassword ? 'text' : 'password'}
            placeholder="كلمة المرور"
            value={loginPassword}
            onChange={setLoginPassword}
            required
            trailingIcon={
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-noir-500 hover:text-gold-300">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />
          <div className="flex justify-end">
            <button type="button" onClick={() => setForgotOpen(true)} className="text-xs text-gold-400/80 hover:text-gold-300 transition-colors">
              نسيت كلمة المرور؟
            </button>
          </div>
          {error && <ErrorAlert msg={error} />}
          {success && <SuccessAlert msg={success} />}
          <button type="submit" disabled={loading} className="btn-gold w-full disabled:opacity-50">
            {loading ? 'جاري الدخول...' : 'دخول'}
          </button>
          <div className="text-center text-sm text-noir-400">
            ليس لديك حساب؟{' '}
            <button type="button" onClick={() => onSwitchMode('signup')} className="text-gold-400 hover:text-gold-300 font-medium">
              أنشئ حساباً جديداً
            </button>
          </div>
        </form>
      </AuthShell>
    );
  }

  // Signup
  return (
    <AuthShell onClose={onClose} title="حساب جديد" icon={<User className="h-5 w-5 text-gold-400" />}>
      <form onSubmit={handleSignup} className="space-y-4">
        <FormInput
          icon={<Mail className="h-4 w-4" />}
          type="email"
          placeholder="البريد الإلكتروني"
          value={signupEmail}
          onChange={setSignupEmail}
          required
        />
        <div className="relative">
          <Phone className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-noir-500 z-10" />
          <input
            type="tel"
            placeholder="+966 5x xxx xxxx"
            value={signupPhone}
            onChange={(e) => setSignupPhone(e.target.value)}
            className="input-luxury text-sm pl-4 pr-10"
            dir="ltr"
            style={{ textAlign: 'left' }}
            required
          />
        </div>
        <FormInput
          icon={<Lock className="h-4 w-4" />}
          type={showSignupPassword ? 'text' : 'password'}
          placeholder="كلمة المرور"
          value={signupPassword}
          onChange={setSignupPassword}
          required
          trailingIcon={
            <button type="button" onClick={() => setShowSignupPassword(!showSignupPassword)} className="text-noir-500 hover:text-gold-300">
              {showSignupPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />
        <FormInput
          icon={<Lock className="h-4 w-4" />}
          type={showSignupPasswordConfirm ? 'text' : 'password'}
          placeholder="إعادة كتابة كلمة المرور"
          value={signupPasswordConfirm}
          onChange={setSignupPasswordConfirm}
          required
          trailingIcon={
            <button type="button" onClick={() => setShowSignupPasswordConfirm(!showSignupPasswordConfirm)} className="text-noir-500 hover:text-gold-300">
              {showSignupPasswordConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />
        {signupPasswordConfirm && signupPassword !== signupPasswordConfirm && (
          <p className="text-xs text-red-400 flex items-center gap-1">
            <X className="h-3 w-3" />
            هناك خطأ في كلمة المرور — غير متطابقة
          </p>
        )}
        {signupPasswordConfirm && signupPassword === signupPasswordConfirm && (
          <p className="text-xs text-green-400 flex items-center gap-1">
            <ShieldCheck className="h-3 w-3" />
            كلمتا المرور متطابقتان
          </p>
        )}
        {error && <ErrorAlert msg={error} />}
        {success && <SuccessAlert msg={success} />}
        <button type="submit" disabled={loading} className="btn-gold w-full disabled:opacity-50">
          {loading ? 'جاري الإنشاء...' : 'إنشاء حساب'}
        </button>
        <div className="text-center text-sm text-noir-400">
          لديك حساب؟{' '}
          <button type="button" onClick={() => onSwitchMode('login')} className="text-gold-400 hover:text-gold-300 font-medium">
            تسجيل الدخول
          </button>
        </div>
      </form>
    </AuthShell>
  );
}

function AuthShell({ children, onClose, title, icon }: { children: React.ReactNode; onClose: () => void; title: string; icon: React.ReactNode }) {
  const closeOnEscape = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  }, [onClose]);

  useEffect(() => {
    document.addEventListener('keydown', closeOnEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.body.style.overflow = '';
    };
  }, [closeOnEscape]);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-noir-950/80 backdrop-blur-sm animate-fade-in p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md my-auto animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative rounded-2xl border border-gold-400/20 bg-gradient-to-b from-noir-800 to-noir-900 shadow-[0_0_60px_rgba(212,175,55,0.15)] p-6">
          {/* Glow */}
          <div className="absolute inset-0 rounded-2xl bg-gold-400/5 blur-2xl -z-10" />

          {/* Close */}
          <button onClick={onClose} className="absolute left-4 top-4 rounded-full p-1.5 text-noir-400 transition-colors hover:bg-noir-800 hover:text-gold-300">
            <X className="h-5 w-5" />
          </button>

          {/* Header */}
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-gold-400/30 bg-gold-400/5">
              {icon}
            </div>
            <h2 className="font-display text-2xl font-bold text-gradient-gold">{title}</h2>
            <p className="text-xs text-noir-500 mt-1">متجر العنود — خصوصية وحماية كاملة</p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}

function FormInput({
  icon, type, placeholder, value, onChange, required, trailingIcon, maxLength,
}: {
  icon: React.ReactNode;
  type: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  trailingIcon?: React.ReactNode;
  maxLength?: number;
}) {
  return (
    <div className="relative">
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-noir-500">{icon}</span>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        maxLength={maxLength}
        className="input-luxury !pr-10 text-sm"
      />
      {trailingIcon && <span className="absolute left-3 top-1/2 -translate-y-1/2">{trailingIcon}</span>}
    </div>
  );
}

function ErrorAlert({ msg }: { msg: string }) {
  return (
    <div className="rounded-lg border border-red-400/30 bg-red-400/5 px-4 py-2.5 text-sm text-red-400 animate-scale-in">
      {msg}
    </div>
  );
}

function SuccessAlert({ msg }: { msg: string }) {
  return (
    <div className="rounded-lg border border-green-400/30 bg-green-400/5 px-4 py-2.5 text-sm text-green-400 animate-scale-in">
      {msg}
    </div>
  );
}
