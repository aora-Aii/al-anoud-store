import { useState, useEffect } from 'react';
import { AlertCircle, Send, CheckCircle2, Clock, MessageSquare, Phone, ShieldAlert } from 'lucide-react';
import { supabase, type Complaint } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

interface ComplaintsSectionProps {
  onAuthRequired: () => void;
}

const CATEGORIES = [
  { value: 'order', label: 'مشكلة في الطلب' },
  { value: 'payment', label: 'مشكلة في الدفع' },
  { value: 'delivery', label: 'مشكلة في التوصيل' },
  { value: 'product', label: 'مشكلة في المنتج' },
  { value: 'account', label: 'مشكلة في الحساب' },
  { value: 'emergency', label: 'حالة طارئة' },
  { value: 'other', label: 'أخرى' },
];

const STATUS_MAP: Record<string, { label: string; color: string; icon: typeof Clock }> = {
  pending: { label: 'قيد المراجعة', color: 'text-gold-400 bg-gold-400/10', icon: Clock },
  resolved: { label: 'تم الحل', color: 'text-green-400 bg-green-400/10', icon: CheckCircle2 },
  closed: { label: 'مغلق', color: 'text-noir-400 bg-noir-700', icon: AlertCircle },
};

export default function ComplaintsSection({ onAuthRequired }: ComplaintsSectionProps) {
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('order');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [complaints, setComplaints] = useState<Complaint[]>([]);

  useEffect(() => {
    if (user) loadComplaints();
  }, [user]);

  const loadComplaints = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (!error && data) setComplaints(data as Complaint[]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onAuthRequired();
      return;
    }
    setError('');
    if (subject.trim().length < 3) {
      setError('العنوان قصير جداً');
      return;
    }
    if (message.trim().length < 10) {
      setError('الرسالة قصيرة جداً، أرجعي توضيحي مشكلتك');
      return;
    }
    setLoading(true);
    const { error } = await supabase.from('complaints').insert({
      user_id: user.id,
      subject,
      category,
      message,
    });
    setLoading(false);
    if (error) {
      setError('حدث خطأ، حاولي مرة أخرى');
      return;
    }
    setSuccess('تم إرسال شكواك بنجاح! فريق الدعم سيتواصل معك قريباً');
    setSubject('');
    setMessage('');
    loadComplaints();
    setTimeout(() => setSuccess(''), 3000);
  };

  return (
    <section id="complaints" className="relative py-16 px-4 bg-gradient-to-b from-noir-950 to-noir-900">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/5 px-4 py-1.5 mb-4">
            <ShieldAlert className="h-4 w-4 text-gold-400" />
            <span className="text-xs font-medium text-gold-300">قسم الشكاوي والحالات الطارئة</span>
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-gradient-gold mb-2">نحن هنا لمساعدتك</h2>
          <p className="text-sm text-noir-400">أرسلي شكواك أو بلّغين عن حالة طارئة وسيتواصل معك فريق الدعم فوراً</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Form */}
          <div className="card-luxury p-6">
            <div className="flex items-center gap-2 mb-4">
              <MessageSquare className="h-5 w-5 text-gold-400" />
              <h3 className="font-display text-lg font-bold text-gold-200">أرسلي شكواك</h3>
            </div>

            {!user ? (
              <div className="text-center py-8">
                <p className="text-sm text-noir-400 mb-4">سجلي الدخول لتتمكني من إرسال شكوى</p>
                <button onClick={onAuthRequired} className="btn-gold">تسجيل الدخول</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs text-noir-400 mb-1 block">الموضوع</label>
                  <input
                    type="text"
                    placeholder="عنوان الشكوى"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="input-luxury text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-noir-400 mb-1 block">التصنيف</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="input-luxury text-sm cursor-pointer"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value} className="bg-noir-900">{c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-noir-400 mb-1 block">التفاصيل</label>
                  <textarea
                    placeholder="اكتبي تفاصيل الشكوى أو الحالة الطارئة..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={5}
                    className="input-luxury text-sm resize-none"
                    required
                  />
                </div>
                {error && <p className="text-xs text-red-400">{error}</p>}
                {success && <p className="text-xs text-green-400">{success}</p>}
                <button type="submit" disabled={loading} className="btn-gold w-full disabled:opacity-50">
                  <Send className="h-4 w-4" />
                  {loading ? 'جاري الإرسال...' : 'إرسال الشكوى'}
                </button>
              </form>
            )}
          </div>

          {/* Contact + history */}
          <div className="space-y-6">
            {/* Emergency contact */}
            <div className="card-luxury p-6">
              <h3 className="font-display text-lg font-bold text-gold-200 mb-4">تواصلي معنا مباشرة</h3>
              <div className="space-y-3">
                <a href="tel:+966000000000" className="flex items-center gap-3 rounded-xl border border-gold-400/15 bg-noir-800/50 p-3 transition-all hover:border-gold-400/30 hover:bg-noir-800">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-400/10">
                    <Phone className="h-5 w-5 text-gold-400" />
                  </div>
                  <div>
                    <p className="text-xs text-noir-500">الدعم الفوري</p>
                    <p className="text-sm font-medium text-noir-100" dir="ltr">+966 000 000 000</p>
                  </div>
                </a>
                <a href="mailto:EX@gmail.com" className="flex items-center gap-3 rounded-xl border border-gold-400/15 bg-noir-800/50 p-3 transition-all hover:border-gold-400/30 hover:bg-noir-800">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-400/10">
                    <MessageSquare className="h-5 w-5 text-gold-400" />
                  </div>
                  <div>
                    <p className="text-xs text-noir-500">البريد الإلكتروني</p>
                    <p className="text-sm font-medium text-noir-100">EX@gmail.com</p>
                  </div>
                </a>
              </div>
            </div>

            {/* History */}
            {user && complaints.length > 0 && (
              <div className="card-luxury p-6">
                <h3 className="font-display text-lg font-bold text-gold-200 mb-4">شكاويك السابقة</h3>
                <div className="space-y-3 max-h-64 overflow-y-auto scrollbar-thin">
                  {complaints.map((c) => {
                    const status = STATUS_MAP[c.status] ?? STATUS_MAP.pending;
                    const StatusIcon = status.icon;
                    return (
                      <div key={c.id} className="rounded-xl border border-gold-400/10 bg-noir-800/50 p-3">
                        <div className="flex items-start justify-between mb-1">
                          <h4 className="text-sm font-medium text-noir-100">{c.subject}</h4>
                          <span className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] ${status.color}`}>
                            <StatusIcon className="h-3 w-3" />
                            {status.label}
                          </span>
                        </div>
                        <p className="text-xs text-noir-500 line-clamp-2">{c.message}</p>
                        <p className="text-[10px] text-noir-600 mt-1">
                          {new Date(c.created_at).toLocaleDateString('ar-SA')}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
