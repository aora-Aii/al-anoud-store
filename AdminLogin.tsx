import { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, ShieldCheck, User, ArrowLeft, Sparkles } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import GoldenLogo from '@/components/GoldenLogo';

interface AdminLoginProps {
  onBackToStore: () => void;
}

export default function AdminLogin({ onBackToStore }: AdminLoginProps) {
  const { signIn, signUp } = useAdmin();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (mode === 'login') {
      const { error } = await signIn(email, password);
      if (error) setError(error);
    } else {
      const { error, success } = await signUp(email, password);
      if (error) setError(error);
      if (success && !error) setSuccess('تم إنشاء حساب المدير بنجاح! جاري الدخول...');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-noir-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-20 left-20 h-72 w-72 rounded-full bg-gold-400/10 blur-3xl" />
        <div className="absolute bottom-20 right-20 h-96 w-96 rounded-full bg-gold-600/10 blur-3xl" />
      </div>
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(212,175,55,1) 1px, transparent 1px), linear-gradient(90deg, rgba(212,175,55,1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      <div className="relative w-full max-w-md">
        {/* Back link */}
        <button
          onClick={onBackToStore}
          className="mb-6 inline-flex items-center gap-2 text-sm text-noir-400 transition-colors hover:text-gold-300"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>العودة للمتجر</span>
        </button>

        <div className="card-luxury p-8">
          {/* Logo */}
          <div className="flex flex-col items-center mb-6">
            <div className="animate-float mb-3">
              <GoldenLogo size={72} />
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/5 px-3 py-1 mb-2">
              <ShieldCheck className="h-3.5 w-3.5 text-gold-400" />
              <span className="text-[10px] font-medium text-gold-300 tracking-wide">لوحة تحكم المدير</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-gradient-gold">إدارة متجر العنود</h1>
            <p className="text-xs text-noir-500 mt-1">منطقة محمية — للمدير المسؤول فقط</p>
          </div>

          {/* Mode tabs */}
          <div className="flex gap-2 mb-6 rounded-xl bg-noir-900 p-1">
            <button
              onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all ${
                mode === 'login' ? 'bg-gold-400/15 text-gold-300' : 'text-noir-400 hover:text-noir-200'
              }`}
            >
              تسجيل الدخول
            </button>
            <button
              onClick={() => { setMode('signup'); setError(''); setSuccess(''); }}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all ${
                mode === 'signup' ? 'bg-gold-400/15 text-gold-300' : 'text-noir-400 hover:text-noir-200'
              }`}
            >
              إنشاء حساب مدير
            </button>
          </div>

          {mode === 'signup' && (
            <div className="mb-4 rounded-lg border border-gold-400/20 bg-gold-400/5 p-3 text-xs text-gold-300/80 flex items-start gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-gold-400 mt-0.5" />
              <span>يمكن إنشاء حساب مدير واحد فقط. بعد إنشائه، سيتم قفل التسجيل تلقائياً.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-noir-500" />
              <input
                type="email"
                placeholder="البريد الإلكتروني للمدير"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-luxury text-sm pr-10"
                required
                dir="ltr"
                style={{ textAlign: 'left' }}
              />
            </div>
            <div className="relative">
              <Lock className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-noir-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="كلمة المرور"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-luxury text-sm pr-10 pl-10"
                required
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-noir-500 hover:text-gold-300"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {error && (
              <div className="rounded-lg border border-red-400/30 bg-red-400/5 px-4 py-2.5 text-sm text-red-400">
                {error}
              </div>
            )}
            {success && (
              <div className="rounded-lg border border-green-400/30 bg-green-400/5 px-4 py-2.5 text-sm text-green-400">
                {success}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-gold w-full disabled:opacity-50">
              <User className="h-4 w-4" />
              {loading ? 'جاري المعالجة...' : mode === 'login' ? 'دخول لوحة التحكم' : 'إنشاء حساب المدير'}
            </button>
          </form>
        </div>

        <p className="text-center text-[10px] text-noir-600 mt-4 flex items-center justify-center gap-1">
          <Lock className="h-3 w-3" />
          جميع البيانات مشفّرة ومحمية — متجر العنود
        </p>
      </div>
    </div>
  );
}
