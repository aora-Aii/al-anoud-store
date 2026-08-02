import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X, Search, Package, Star, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react';
import { supabase, type Product, type Category, type AdminProductInput } from '@/lib/supabase';

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const emptyForm: AdminProductInput = {
    name: '', brand: '', description: '', price: 0, original_price: null,
    image_url: '', stock: 0, rating: 5, is_featured: false, category_id: '',
  };
  const [form, setForm] = useState<AdminProductInput>(emptyForm);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const [{ data: prods }, { data: cats }] = await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('sort_order'),
    ]);
    setProducts(prods as Product[] ?? []);
    setCategories(cats as Category[] ?? []);
    setLoading(false);
  };

  const filtered = products.filter((p) =>
    p.name.includes(search) || p.brand.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyForm, category_id: categories[0]?.id ?? '' });
    setShowForm(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name, brand: p.brand, description: p.description, price: Number(p.price),
      original_price: p.original_price ? Number(p.original_price) : null,
      image_url: p.image_url, stock: p.stock, rating: Number(p.rating),
      is_featured: p.is_featured, category_id: p.category_id,
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.category_id || form.price <= 0) {
      setError('الاسم والقسم والسعر مطلوبة');
      return;
    }
    setSaving(true);
    if (editing) {
      const { error } = await supabase.from('products').update(form).eq('id', editing.id);
      if (error) { setError('حدث خطأ في التحديث'); setSaving(false); return; }
    } else {
      const { error } = await supabase.from('products').insert(form);
      if (error) { setError('حدث خطأ في الإضافة'); setSaving(false); return; }
    }
    setSaving(false);
    setShowForm(false);
    loadData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;
    await supabase.from('products').delete().eq('id', id);
    loadData();
  };

  const toggleFeatured = async (p: Product) => {
    await supabase.from('products').update({ is_featured: !p.is_featured }).eq('id', p.id);
    loadData();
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
          <h1 className="font-display text-2xl font-bold text-gradient-gold mb-1">إدارة المنتجات</h1>
          <p className="text-sm text-noir-500">{products.length} منتج في المتجر</p>
        </div>
        <button onClick={openAdd} className="btn-gold">
          <Plus className="h-4 w-4" />
          <span>إضافة منتج</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-md">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-noir-500" />
        <input
          type="text"
          placeholder="ابحث عن منتج..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-luxury text-sm pr-10"
        />
      </div>

      {/* Products table */}
      <div className="card-luxury overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gold-400/15 text-noir-500">
                <th className="text-right p-4 font-medium">المنتج</th>
                <th className="text-right p-4 font-medium hidden md:table-cell">القسم</th>
                <th className="text-right p-4 font-medium">السعر</th>
                <th className="text-right p-4 font-medium hidden sm:table-cell">المخزون</th>
                <th className="text-right p-4 font-medium">مميز</th>
                <th className="text-right p-4 font-medium">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-noir-500">
                    <Package className="h-12 w-12 mx-auto mb-3 text-noir-700" />
                    لا توجد منتجات
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const cat = categories.find((c) => c.id === p.category_id);
                  return (
                    <tr key={p.id} className="border-b border-gold-400/5 hover:bg-noir-800/30 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={p.image_url} alt={p.name} className="h-12 w-12 rounded-lg object-cover shrink-0" />
                          <div className="min-w-0">
                            <p className="text-noir-100 font-medium truncate">{p.name}</p>
                            <p className="text-xs text-gold-400/70">{p.brand}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-noir-400 hidden md:table-cell">{cat?.name ?? '—'}</td>
                      <td className="p-4">
                        <span className="font-medium text-gold-300">{p.price} ر.س</span>
                        {p.original_price && (
                          <span className="block text-xs text-noir-600 line-through">{p.original_price}</span>
                        )}
                      </td>
                      <td className="p-4 hidden sm:table-cell">
                        <span className={p.stock > 0 ? 'text-green-400' : 'text-red-400'}>{p.stock}</span>
                      </td>
                      <td className="p-4">
                        <button onClick={() => toggleFeatured(p)} className="text-noir-400 hover:text-gold-300 transition-colors">
                          {p.is_featured ? <ToggleRight className="h-6 w-6 text-gold-400" /> : <ToggleLeft className="h-6 w-6" />}
                        </button>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEdit(p)} className="rounded-lg p-2 text-noir-400 hover:bg-noir-800 hover:text-gold-300 transition-all">
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleDelete(p.id)} className="rounded-lg p-2 text-noir-400 hover:bg-red-400/10 hover:text-red-400 transition-all">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form modal */}
      {showForm && (
        <>
          <div className="fixed inset-0 z-[80] bg-noir-950/80 backdrop-blur-sm animate-fade-in" onClick={() => setShowForm(false)} />
          <div className="fixed left-1/2 top-1/2 z-[90] w-full max-w-lg -translate-x-1/2 -translate-y-1/2 animate-scale-in max-h-[90vh] overflow-y-auto scrollbar-thin">
            <div className="rounded-2xl border border-gold-400/20 bg-gradient-to-b from-noir-800 to-noir-900 shadow-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-bold text-gradient-gold">
                  {editing ? 'تعديل منتج' : 'إضافة منتج جديد'}
                </h2>
                <button onClick={() => setShowForm(false)} className="rounded-full p-2 text-noir-400 hover:bg-noir-800 hover:text-gold-300">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs text-noir-400 mb-1 block">اسم المنتج</label>
                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-luxury text-sm" required />
                  </div>
                  <div>
                    <label className="text-xs text-noir-400 mb-1 block">العلامة التجارية</label>
                    <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="input-luxury text-sm" />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-noir-400 mb-1 block">الوصف</label>
                  <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="input-luxury text-sm resize-none" />
                </div>

                <div>
                  <label className="text-xs text-noir-400 mb-1 block">رابط الصورة</label>
                  <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="input-luxury text-sm" dir="ltr" style={{ textAlign: 'left' }} placeholder="https://..." />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="text-xs text-noir-400 mb-1 block">السعر (ر.س)</label>
                    <input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="input-luxury text-sm" required />
                  </div>
                  <div>
                    <label className="text-xs text-noir-400 mb-1 block">السعر الأصلي</label>
                    <input type="number" min="0" step="0.01" value={form.original_price ?? ''} onChange={(e) => setForm({ ...form, original_price: e.target.value ? Number(e.target.value) : null })} className="input-luxury text-sm" />
                  </div>
                  <div>
                    <label className="text-xs text-noir-400 mb-1 block">المخزون</label>
                    <input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} className="input-luxury text-sm" />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs text-noir-400 mb-1 block">القسم</label>
                    <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="input-luxury text-sm cursor-pointer">
                      {categories.map((c) => (
                        <option key={c.id} value={c.id} className="bg-noir-900">{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-noir-400 mb-1 block">التقييم</label>
                    <div className="flex items-center gap-2">
                      <input type="number" min="0" max="5" step="0.1" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} className="input-luxury text-sm" />
                      <Star className="h-4 w-4 text-gold-400 fill-gold-400" />
                    </div>
                  </div>
                </div>

                <label className="flex items-center gap-3 cursor-pointer">
                  <button type="button" onClick={() => setForm({ ...form, is_featured: !form.is_featured })} className="text-noir-400">
                    {form.is_featured ? <ToggleRight className="h-7 w-7 text-gold-400" /> : <ToggleLeft className="h-7 w-7" />}
                  </button>
                  <span className="text-sm text-noir-300">منتج مميز (يظهر في الواجهة)</span>
                </label>

                {error && <p className="text-sm text-red-400">{error}</p>}

                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={saving} className="btn-gold flex-1 disabled:opacity-50">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <span>{editing ? 'حفظ التعديلات' : 'إضافة المنتج'}</span>}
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
