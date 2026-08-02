import { useState, useEffect } from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { AdminProvider, useAdmin } from '@/context/AdminContext';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import ProductGrid from '@/components/ProductGrid';
import CartDrawer from '@/components/CartDrawer';
import AuthModal from '@/components/AuthModal';
import ComplaintsSection from '@/components/ComplaintsSection';
import Footer from '@/components/Footer';
import AdminLogin from '@/components/admin/AdminLogin';
import AdminDashboard from '@/components/admin/AdminDashboard';
import { supabase, type Category, type Product } from '@/lib/supabase';

function StoreApp() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [cartOpen, setCartOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup' | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const [loadError, setLoadError] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setLoadError(false);
    const [{ data: cats, error: catErr }, { data: prods, error: prodErr }] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order'),
      supabase.from('products').select('*').order('created_at', { ascending: false }),
    ]);
    if (catErr || prodErr) {
      setLoadError(true);
      setLoading(false);
      return;
    }
    if (cats) setCategories(cats as Category[]);
    if (prods) setProducts(prods as Product[]);
    setLoading(false);
  };

  const handleNavigate = (section: string) => {
    const el = document.getElementById(section);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAuthRequired = () => setAuthMode('login');

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-noir-950">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-2 border-gold-400/30 border-t-gold-400" />
          <p className="mt-4 text-sm text-gold-400/80">جاري تحميل متجر العنود...</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex h-screen items-center justify-center bg-noir-950">
        <div className="text-center">
          <p className="text-sm text-red-400 mb-4">تعذر تحميل المتجر. تحققي من الاتصال.</p>
          <button onClick={() => loadData()} className="btn-gold">إعادة المحاولة</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-noir-950">
      <Navbar
        categories={categories}
        activeCategory={activeCategory}
        onCategoryChange={(slug) => {
          setActiveCategory(slug);
          handleNavigate('products');
        }}
        onCartClick={() => setCartOpen(true)}
        onAuthClick={(mode) => setAuthMode(mode)}
        onNavigate={handleNavigate}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main>
        <Hero onShopNow={() => handleNavigate('products')} />
        <ProductGrid
          products={products}
          categories={categories}
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          onAuthRequired={handleAuthRequired}
        />
        <ComplaintsSection onAuthRequired={handleAuthRequired} />
      </main>

      <Footer onNavigate={handleNavigate} />

      {/* Overlays */}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} onAuthRequired={handleAuthRequired} />
      {authMode && (
        <AuthModal
          mode={authMode}
          onClose={() => setAuthMode(null)}
          onSwitchMode={setAuthMode}
        />
      )}
    </div>
  );
}

function AdminApp() {
  const { session, isAdmin, loading, signOut } = useAdmin();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-noir-950">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-gold-400/30 border-t-gold-400" />
      </div>
    );
  }

  if (!session || !isAdmin) {
    return <AdminLogin onBackToStore={() => { window.location.hash = ''; }} />;
  }

  return (
    <AdminDashboard
      onSignOut={signOut}
      onBackToStore={() => { window.location.hash = ''; }}
      adminEmail={session.user.email ?? ''}
    />
  );
}

function AppRouter() {
  const [isAdminRoute, setIsAdminRoute] = useState(
    typeof window !== 'undefined' && window.location.hash === '#admin'
  );

  useEffect(() => {
    const onHashChange = () => setIsAdminRoute(window.location.hash === '#admin');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  if (isAdminRoute) {
    return (
      <AdminProvider>
        <AdminApp />
      </AdminProvider>
    );
  }

  return <StoreApp />;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppRouter />
      </CartProvider>
    </AuthProvider>
  );
}
