import { useState, useEffect } from 'react';
import { MessageSquare, Clock, CheckCircle2, AlertCircle, X, Loader2 } from 'lucide-react';
import { supabase, type Complaint } from '@/lib/supabase';

const STATUS_INFO: Record<string, { label: string; color: string; bg: string; icon: typeof Clock }> = {
  pending: { label: 'قيد المراجعة', color: 'text-gold-400', bg: 'bg-gold-400/10 border-gold-400/20', icon: Clock },
  resolved: { label: 'تم الحل', color: 'text-green-400', bg: 'bg-green-400/10 border-green-400/20', icon: CheckCircle2 },
  closed: { label: 'مغلق', color: 'text-noir-400', bg: 'bg-noir-700 border-noir-600', icon: AlertCircle },
};

const CATEGORY_LABELS: Record<string, string> = {
  order: 'مشكلة في الطلب', payment: 'مشكلة في الدفع', delivery: 'مشكلة في التوصيل',
  product: 'مشكلة في المنتج', account: 'مشكلة في الحساب', emergency: 'حالة طارئة', other: 'أخرى',
};

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'resolved' | 'closed'>('all');
  const [selected, setSelected] = useState<Complaint | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => { loadComplaints(); }, []);

  const loadComplaints = async () => {
    const { data } = await supabase.from('complaints').select('*').order('created_at', { ascending: false });
    setComplaints(data as Complaint[] ?? []);
    setLoading(false);
  };

  const updateStatus = async (id: string, status: string) => {
    setUpdating(true);
    await supabase.from('complaints').update({ status }).eq('id', id);
    setUpdating(false);
    setSelected(null);
    loadComplaints();
  };

  const filtered = filter === 'all' ? complaints : complaints.filter((c) => c.status === filter);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold-400/30 border-t-gold-400" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8">
      <h1 className="font-display text-2xl font-bold text-gradient-gold mb-1">إدارة الشكاوي</h1>
      <p className="text-sm text-noir-500 mb-6">{complaints.length} شكوى — {complaints.filter((c) => c.status === 'pending').length} قيد المراجعة</p>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 rounded-xl bg-noir-900 p-1 w-fit">
        {([
          { id: 'all', label: 'الكل' },
          { id: 'pending', label: 'قيد المراجعة' },
          { id: 'resolved', label: 'تم الحل' },
          { id: 'closed', label: 'مغلق' },
        ] as const).map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              filter === f.id ? 'bg-gold-400/15 text-gold-300' : 'text-noir-400 hover:text-noir-200'
            }`}
          >
            {f.label}
            {f.id !== 'all' && (
              <span className="mr-1.5 text-xs opacity-60">({complaints.filter((c) => c.status === f.id).length})</span>
            )}
          </button>
        ))}
      </div>

      {/* Complaints list */}
      {filtered.length === 0 ? (
        <div className="card-luxury p-12 text-center">
          <MessageSquare className="h-12 w-12 mx-auto mb-3 text-noir-700" />
          <p className="text-noir-500">لا توجد شكاوي في هذا التصنيف</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => {
            const info = STATUS_INFO[c.status] ?? STATUS_INFO.pending;
            const StatusIcon = info.icon;
            return (
              <div
                key={c.id}
                onClick={() => setSelected(c)}
                className="card-luxury p-4 cursor-pointer hover:border-gold-400/30 transition-all group"
              >
                <div className="flex items-start gap-4">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${info.bg}`}>
                    <StatusIcon className={`h-5 w-5 ${info.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-medium text-noir-100 truncate group-hover:text-gold-300 transition-colors">{c.subject}</h3>
                      <span className={`text-[10px] rounded-full px-2 py-0.5 shrink-0 ${info.bg} ${info.color}`}>{info.label}</span>
                    </div>
                    <p className="text-sm text-noir-400 line-clamp-2">{c.message}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-noir-600">
                      <span className="rounded-full bg-noir-800 px-2 py-0.5">{CATEGORY_LABELS[c.category] ?? c.category}</span>
                      <span>{new Date(c.created_at).toLocaleDateString('ar-SA')}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail modal */}
      {selected && (
        <>
          <div className="fixed inset-0 z-[80] bg-noir-950/80 backdrop-blur-sm animate-fade-in" onClick={() => setSelected(null)} />
          <div className="fixed left-1/2 top-1/2 z-[90] w-full max-w-lg -translate-x-1/2 -translate-y-1/2 animate-scale-in max-h-[90vh] overflow-y-auto scrollbar-thin">
            <div className="rounded-2xl border border-gold-400/20 bg-gradient-to-b from-noir-800 to-noir-900 shadow-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-bold text-gradient-gold">تفاصيل الشكوى</h2>
                <button onClick={() => setSelected(null)} className="rounded-full p-2 text-noir-400 hover:bg-noir-800 hover:text-gold-300">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs text-noir-500 mb-1">الموضوع</p>
                  <p className="text-noir-100 font-medium">{selected.subject}</p>
                </div>
                <div className="flex gap-3">
                  <div>
                    <p className="text-xs text-noir-500 mb-1">التصنيف</p>
                    <span className="rounded-full bg-noir-800 px-3 py-1 text-xs text-noir-300">{CATEGORY_LABELS[selected.category] ?? selected.category}</span>
                  </div>
                  <div>
                    <p className="text-xs text-noir-500 mb-1">التاريخ</p>
                    <span className="text-xs text-noir-300">{new Date(selected.created_at).toLocaleString('ar-SA')}</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-noir-500 mb-1">الرسالة</p>
                  <div className="rounded-xl border border-gold-400/10 bg-noir-900/50 p-4 text-sm text-noir-300 leading-relaxed">
                    {selected.message}
                  </div>
                </div>

                {/* Status change */}
                <div className="pt-2 border-t border-gold-400/10">
                  <p className="text-xs text-noir-500 mb-2">تغيير الحالة</p>
                  <div className="flex gap-2">
                    {(['pending', 'resolved', 'closed'] as const).map((status) => {
                      const info = STATUS_INFO[status];
                      const StatusIcon = info.icon;
                      return (
                        <button
                          key={status}
                          onClick={() => updateStatus(selected.id, status)}
                          disabled={updating || selected.status === status}
                          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all disabled:opacity-50 ${
                            selected.status === status ? `${info.bg} ${info.color}` : 'border-gold-400/10 bg-noir-800 text-noir-400 hover:text-gold-300'
                          }`}
                        >
                          {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : <StatusIcon className="h-4 w-4" />}
                          {info.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
