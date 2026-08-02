import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X, Tag, Loader2, GripVertical } from 'lucide-react';
import { supabase, type Category, type AdminCategoryInput } from '@/lib/supabase';

const ICON_OPTIONS = ['Shirt', 'Baby', 'SprayCan', 'ShoppingBag', 'Palette', 'Sparkles', 'Heart', 'Dress', 'Gem', 'Crown'];

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const emptyForm: AdminCategoryInput = { name: '', name_en: '', slug: '', icon: 'Shirt', sort_order: 0 };
  const [form, setForm] = useState<AdminCategoryInput>(emptyForm);

  useEffect(() => { loadCategories(); }, []);

  const loadCategories = async () => {
    const { data } = await supabase.from('categories').select('*').order('sort_order');
    setCategories(data as Category[] ?? []);
    setLoading(false);
  };

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyForm, sort_order: categories.length + 1 });
    setShowForm(true);
  };

  const openEdit = (c: Category) => {
    setEditing(c);
    setForm({ name: c.name, name_en: c.name_en ?? '', slug: c.slug, icon: c.icon ?? 'Shirt', sort_order: c.sort_order });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.slug.trim()) {
      setError('الاسم والمعرف (slug) مطلوبة');
      return;
    }
    setSaving(true);
    if (editing) {
      const { error } = await supabase.from('categories').update(form).eq('id', editing.id);
      if (error) {
        setError(error.code === '23505' ? 'المعرف مستخدم من قبل قسم آخر' : 'حدث خطأ في التحديث');
        setSaving(false);
        return;
      }
    } else {
      const { error } = await supabase.from('categories').insert(form);
      if (error) {
        setError(error.code === '23505' ? 'المعرف مستخدم من قبل قسم آخر' : 'حدث خطأ في الإضافة');
        setSaving(false);
        return;
      }
    }
    setSaving(false);
    setShowForm(false);
    loadCategories();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا القسم؟ المنتجات المرتبطة به لن تُحذف.')) return;
    await supabase.from('categories').delete().eq('id', id);
    loadCategories();
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold-400/30 border-t-gold-400" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-gradient-gold mb-1">إدارة الأقسام</h1>
          <p className="text-sm text-noir-500">{categories.length} قسم في المتجر</p>
        </div>
        <button onClick={openAdd} className="btn-gold">
          <Plus className="h-4 w-4" />
          <span>إضافة قسم</span>
        </button>
      </div>

      {/* Categories grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <div key={c.id} className="card-luxury p-5 group">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <GripVertical className="h-4 w-4 text-noir-700" />
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-400/10">
                  <Tag className="h-5 w-5 text-gold-400" />
                </div>
                <div>
                  <h3 className="font-medium text-noir-100">{c.name}</h3>
                  <p className="text-xs text-noir-500">{c.name_en}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEdit(c)} className="rounded-lg p-2 text-noir-400 hover:bg-noir-800 hover:text-gold-300 transition-all">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => handleDelete(c.id)} className="rounded-lg p-2 text-noir-400 hover:bg-red-400/10 hover:text-red-400 transition-all">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="rounded-full bg-noir-800 px-2 py-0.5 text-noir-400 font-mono" dir="ltr">{c.slug}</span>
              <span className="text-noir-500">ترتيب: {c.sort_order}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Form modal */}
      {showForm && (
        <>
          <div className="fixed inset-0 z-[80] bg-noir-950/80 backdrop-blur-sm animate-fade-in" onClick={() => setShowForm(false)} />
          <div className="fixed left-1/2 top-1/2 z-[90] w-full max-w-md -translate-x-1/2 -translate-y-1/2 animate-scale-in">
            <div className="rounded-2xl border border-gold-400/20 bg-gradient-to-b from-noir-800 to-noir-900 shadow-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-bold text-gradient-gold">
                  {editing ? 'تعديل قسم' : 'إضافة قسم جديد'}
                </h2>
                <button onClick={() => setShowForm(false)} className="rounded-full p-2 text-noir-400 hover:bg-noir-800 hover:text-gold-300">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="text-xs text-noir-400 mb-1 block">الاسم (عربي)</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-luxury text-sm" required />
                </div>
                <div>
                  <label className="text-xs text-noir-400 mb-1 block">الاسم (إنجليزي)</label>
                  <input value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} className="input-luxury text-sm" dir="ltr" style={{ textAlign: 'left' }} />
                </div>
                <div>
                  <label className="text-xs text-noir-400 mb-1 block">المعرف (slug)</label>
                  <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} className="input-luxury text-sm font-mono" dir="ltr" style={{ textAlign: 'left' }} placeholder="women-clothing" required />
                </div>
                <div>
                  <label className="text-xs text-noir-400 mb-1 block">الأيقونة</label>
                  <div className="flex flex-wrap gap-2">
                    {ICON_OPTIONS.map((icon) => (
                      <button
                        key={icon}
                        type="button"
                        onClick={() => setForm({ ...form, icon })}
                        className={`rounded-lg border px-3 py-1.5 text-xs transition-all ${
                          form.icon === icon ? 'border-gold-400/40 bg-gold-400/15 text-gold-300' : 'border-gold-400/10 bg-noir-800 text-noir-400 hover:text-gold-300'
                        }`}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs text-noir-400 mb-1 block">ترتيب العرض</label>
                  <input type="number" min="0" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} className="input-luxury text-sm" />
                </div>

                {error && <p className="text-sm text-red-400">{error}</p>}

                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={saving} className="btn-gold flex-1 disabled:opacity-50">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <span>{editing ? 'حفظ' : 'إضافة'}</span>}
                  </button>
                  <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">إلغاء</button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
