import { useState, useEffect } from 'react';
import { Package, Tag, MessageSquare, ShoppingBag, TrendingUp, DollarSign, Users, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase, type Product, type Category, type Complaint } from '@/lib/supabase';
import AdminProducts from './AdminProducts';
import AdminCategories from './AdminCategories';
import AdminComplaints from './AdminComplaints';

type Tab = 'dashboard' | 'products' | 'categories' | 'complaints';

interface AdminDashboardProps {
  onSignOut: () => void;
  onBackToStore: () => void;
  adminEmail: string;
}

export default function AdminDashboard({ onSignOut, onBackToStore, adminEmail }: AdminDashboardProps) {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [stats, setStats] = useState({ products: 0, categories: 0, complaints: 0, pendingComplaints: 0, featured: 0, totalValue: 0 });
  const [recentComplaints, setRecentComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, [tab]);

  const loadStats = async () => {
    const [prods, cats, comps] = await Promise.all([
      supabase.from('products').select('*'),
      supabase.from('categories').select('*'),
      supabase.from('complaints').select('*').order('created_at', { ascending: false }),
    ]);

    const products = prods.data as Product[] ?? [];
    const complaints = comps.data as Complaint[] ?? [];

    setStats({
      products: products.length,
      categories: (cats.data as Category[] ?? []).length,
      complaints: complaints.length,
      pendingComplaints: complaints.filter((c) => c.status === 'pending').length,
      featured: products.filter((p) => p.is_featured).length,
      totalValue: products.reduce((s, p) => s + Number(p.price), 0),
    });
    setRecentComplaints(complaints.slice(0, 5));
    setLoading(false);
  };

  const navItems: { id: Tab; label: string; icon: typeof Package }[] = [
    { id: 'dashboard', label: 'لوحة المعلومات', icon: TrendingUp },
    { id: 'products', label: 'المنتجات', icon: Package },
    { id: 'categories', label: 'الأقسام', icon: Tag },
    { id: 'complaints', label: 'الشكاوي', icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-noir-950 flex">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 border-l border-gold-400/15 bg-noir-900/50 flex flex-col">
        <div className="p-5 border-b border-gold-400/15">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-400/30 bg-gold-400/5">
              <ShoppingBag className="h-5 w-5 text-gold-400" />
            </div>
            <div>
              <h2 className="font-display text-sm font-bold text-gradient-gold">العنود</h2>
              <p className="text-[10px] text-noir-500">لوحة الإدارة</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                tab === item.id
                  ? 'bg-gold-400/15 text-gold-300 border border-gold-400/30'
                  : 'text-noir-400 hover:bg-noir-800 hover:text-gold-300'
              }`}
            >
              <item.icon className="h-4 w-4" />
              <span>{item.label}</span>
              {item.id === 'complaints' && stats.pendingComplaints > 0 && (
                <span className="mr-auto rounded-full bg-red-400/20 px-2 py-0.5 text-[10px] font-bold text-red-400">
                  {stats.pendingComplaints}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-gold-400/15 space-y-2">
          <div className="rounded-xl bg-noir-800/50 p-3">
            <p className="text-[10px] text-noir-500 mb-0.5">المدير</p>
            <p className="text-xs text-gold-300 truncate">{adminEmail}</p>
          </div>
          <button onClick={onBackToStore} className="flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-sm text-noir-400 hover:bg-noir-800 hover:text-gold-300 transition-all">
            <span>عرض المتجر</span>
          </button>
          <button onClick={onSignOut} className="flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-sm text-red-400/80 hover:bg-red-400/10 transition-all">
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto scrollbar-thin">
        {tab === 'dashboard' && (
          <div className="p-6 md:p-8">
            <h1 className="font-display text-2xl font-bold text-gradient-gold mb-1">لوحة المعلومات</h1>
            <p className="text-sm text-noir-500 mb-8">نظرة عامة على متجر العنود</p>

            {loading ? (
              <div className="flex justify-center py-20">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold-400/30 border-t-gold-400" />
              </div>
            ) : (
              <>
                {/* Stat cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-8">
                  <StatCard icon={Package} label="المنتجات" value={stats.products} color="text-gold-300" />
                  <StatCard icon={Tag} label="الأقسام" value={stats.categories} color="text-blue-300" />
                  <StatCard icon={MessageSquare} label="الشكاوي" value={stats.complaints} color="text-orange-300" />
                  <StatCard icon={TrendingUp} label="منتجات مميزة" value={stats.featured} color="text-green-300" />
                  <StatCard icon={DollarSign} label="قيمة المخزون" value={`${stats.totalValue} ر.س`} color="text-gold-300" />
                  <StatCard icon={AlertCircle} label="شكاوي معلقة" value={stats.pendingComplaints} color="text-red-300" />
                </div>

                {/* Recent complaints */}
                <div className="card-luxury p-5">
                  <h3 className="font-display text-lg font-bold text-gold-200 mb-4">أحدث الشكاوي</h3>
                  {recentComplaints.length === 0 ? (
                    <p className="text-sm text-noir-500 text-center py-8">لا توجد شكاوى حالياً</p>
                  ) : (
                    <div className="space-y-3">
                      {recentComplaints.map((c) => (
                        <div key={c.id} className="flex items-center gap-3 rounded-xl border border-gold-400/10 bg-noir-800/50 p-3">
                          <div className={`flex h-8 w-8 items-center justify-center rounded-full ${
                            c.status === 'pending' ? 'bg-gold-400/10' : c.status === 'resolved' ? 'bg-green-400/10' : 'bg-noir-700'
                          }`}>
                            {c.status === 'pending' ? <Clock className="h-4 w-4 text-gold-400" /> :
                             c.status === 'resolved' ? <CheckCircle2 className="h-4 w-4 text-green-400" /> :
                             <AlertCircle className="h-4 w-4 text-noir-400" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-noir-100 truncate">{c.subject}</p>
                            <p className="text-xs text-noir-500 truncate">{c.message}</p>
                          </div>
                          <span className={`text-[10px] rounded-full px-2 py-0.5 ${
                            c.status === 'pending' ? 'bg-gold-400/10 text-gold-400' :
                            c.status === 'resolved' ? 'bg-green-400/10 text-green-400' :
                            'bg-noir-700 text-noir-400'
                          }`}>
                            {c.status === 'pending' ? 'قيد المراجعة' : c.status === 'resolved' ? 'تم الحل' : 'مغلق'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  {recentComplaints.length > 0 && (
                    <button onClick={() => setTab('complaints')} className="mt-4 w-full text-center text-sm text-gold-400 hover:text-gold-300 transition-colors">
                      عرض جميع الشكاوي
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {tab === 'products' && <AdminProducts />}
        {tab === 'categories' && <AdminCategories />}
        {tab === 'complaints' && <AdminComplaints />}
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: { icon: typeof Package; label: string; value: string | number; color: string }) {
  return (
    <div className="card-luxury p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-noir-800">
          <Icon className={`h-5 w-5 ${color}`} />
        </div>
      </div>
      <div className="text-2xl font-bold text-noir-100">{value}</div>
      <p className="text-xs text-noir-500 mt-1">{label}</p>
    </div>
  );
}
