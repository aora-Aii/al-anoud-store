import { useEffect, useState } from 'react';
import {
  ShoppingBag, User, Menu, X, Shirt, Baby, SprayCan,
  Palette, Sparkles, Search, Heart, Phone,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import FloatingLogo from './FloatingLogo';
import type { Category } from '@/lib/supabase';

const iconMap: Record<string, typeof Shirt> = {
  Shirt, Baby, SprayCan, ShoppingBag, Palette, Sparkles,
};

interface NavbarProps {
  categories: Category[];
  activeCategory: string;
  onCategoryChange: (slug: string) => void;
  onCartClick: () => void;
  onAuthClick: (mode: 'login' | 'signup') => void;
  onNavigate: (section: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export default function Navbar({
  categories, activeCategory, onCategoryChange, onCartClick, onAuthClick, onNavigate, searchQuery, onSearchChange,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems } = useCart();
  const { user, signOut } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (section: string) => {
    onNavigate(section);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Top bar */}
      <div className="relative z-50 bg-noir-950 border-b border-gold-400/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-xs text-noir-400">
          <div className="flex items-center gap-4">
            <a href="tel:+966000000000" className="flex items-center gap-1.5 transition-colors hover:text-gold-300">
              <Phone className="h-3.5 w-3.5 text-gold-400" />
              <span dir="ltr">+966 000 000 000</span>
            </a>
            <a href="mailto:EX@gmail.com" className="hidden sm:flex items-center gap-1.5 transition-colors hover:text-gold-300">
              <span>EX@gmail.com</span>
            </a>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-gold-400/80">توصيل سريع لجميع مناطق المملكة</span>
          </div>
        </div>
      </div>

      {/* Main navbar */}
      <nav
        className={`sticky top-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-noir-900/95 backdrop-blur-xl border-b border-gold-400/20 shadow-[0_4px_30px_rgba(0,0,0,0.5)]'
            : 'bg-gradient-to-b from-noir-900/80 to-transparent border-b border-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          {/* Logo */}
          <button onClick={() => handleNav('hero')} className="flex items-center gap-3 transition-transform hover:scale-[1.02]">
            <FloatingLogo />
            <div className="text-right">
              <h1 className="font-display text-xl font-bold text-gradient-gold leading-none">العنود</h1>
              <p className="text-[10px] tracking-widest text-gold-400/60 uppercase">Luxury Store</p>
            </div>
          </button>

          {/* Search - desktop */}
          <div className="hidden lg:flex flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-noir-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="ابحثي عن منتج..."
                className="input-luxury !py-2 !pl-4 !pr-10 text-sm"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button onClick={() => handleNav('products')} className="btn-ghost hidden md:inline-flex">
              <Heart className="h-4 w-4" />
              <span>المفضلة</span>
            </button>

            {/* Cart */}
            <button
              onClick={onCartClick}
              className="relative rounded-full p-2.5 text-noir-200 transition-all hover:bg-noir-800 hover:text-gold-300"
              aria-label="عربة التسوق"
            >
              <ShoppingBag className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-gold-400 text-[10px] font-bold text-noir-950 animate-scale-in">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Auth */}
            {user ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleNav('complaints')}
                  className="hidden sm:inline-flex btn-ghost"
                >
                  <span>الشكاوي</span>
                </button>
                <button
                  onClick={signOut}
                  className="btn-outline-gold !py-2 !px-4 text-xs"
                >
                  خروج
                </button>
              </div>
            ) : (
              <button
                onClick={() => onAuthClick('login')}
                className="btn-gold !py-2 !px-4 text-xs"
              >
                <User className="h-4 w-4" />
                <span>دخول</span>
              </button>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden rounded-full p-2 text-noir-200 hover:bg-noir-800 hover:text-gold-300"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Category bar - desktop */}
        <div className="hidden lg:block border-t border-gold-400/10 bg-noir-950/50">
          <div className="mx-auto max-w-7xl px-4">
            <div className="flex items-center justify-center gap-1 py-2 overflow-x-auto scrollbar-hide">
              <button
                onClick={() => onCategoryChange('all')}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all whitespace-nowrap ${
                  activeCategory === 'all'
                    ? 'bg-gold-400/15 text-gold-300 border border-gold-400/30'
                    : 'text-noir-400 hover:text-gold-300 hover:bg-noir-800'
                }`}
              >
                <Sparkles className="h-4 w-4" />
                <span>كل الأقسام</span>
              </button>
              {categories.map((cat) => {
                const Icon = iconMap[cat.icon] ?? ShoppingBag;
                return (
                  <button
                    key={cat.id}
                    onClick={() => onCategoryChange(cat.slug)}
                    className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all whitespace-nowrap ${
                      activeCategory === cat.slug
                        ? 'bg-gold-400/15 text-gold-300 border border-gold-400/30'
                        : 'text-noir-400 hover:text-gold-300 hover:bg-noir-800'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden bg-noir-900/98 backdrop-blur-xl border-t border-gold-400/20 animate-fade-in">
            <div className="px-4 py-4 space-y-1">
              <div className="relative mb-3">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-noir-500" />
                <input type="text" value={searchQuery} onChange={(e) => onSearchChange(e.target.value)} placeholder="ابحثي عن منتج..." className="input-luxury !py-2 !pr-10 text-sm" />
              </div>
              <button
                onClick={() => { onCategoryChange('all'); setMobileOpen(false); }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                  activeCategory === 'all' ? 'bg-gold-400/15 text-gold-300' : 'text-noir-300 hover:bg-noir-800'
                }`}
              >
                <Sparkles className="h-4 w-4" />
                <span>كل الأقسام</span>
              </button>
              {categories.map((cat) => {
                const Icon = iconMap[cat.icon] ?? ShoppingBag;
                return (
                  <button
                    key={cat.id}
                    onClick={() => { onCategoryChange(cat.slug); setMobileOpen(false); }}
                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                      activeCategory === cat.slug ? 'bg-gold-400/15 text-gold-300' : 'text-noir-300 hover:bg-noir-800'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{cat.name}</span>
                  </button>
                );
              })}
              <div className="pt-2 border-t border-gold-400/10">
                <button
                  onClick={() => handleNav('complaints')}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-noir-300 hover:bg-noir-800"
                >
                  <span>قسم الشكاوي والحالات الطارئة</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
