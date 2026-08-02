import { useMemo } from 'react';
import ProductCard from './ProductCard';
import type { Category, Product } from '@/lib/supabase';
import { PackageOpen } from 'lucide-react';

interface ProductGridProps {
  products: Product[];
  categories: Category[];
  activeCategory: string;
  searchQuery: string;
  onAuthRequired: () => void;
}

export default function ProductGrid({ products, categories, activeCategory, searchQuery, onAuthRequired }: ProductGridProps) {
  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const cat = categories.find((c) => c.id === p.category_id);
      const matchesCat = activeCategory === 'all' || cat?.slug === activeCategory;
      const matchesSearch = !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, categories, activeCategory, searchQuery]);

  const activeCat = categories.find((c) => c.slug === activeCategory);
  const title = activeCategory === 'all' ? 'كل المنتجات' : activeCat?.name ?? 'المنتجات';

  return (
    <section id="products" className="relative py-16 px-4">
      <div className="mx-auto max-w-7xl">
        {/* Section header */}
        <div className="text-center mb-10">
          <div className="inline-block">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-gradient-gold mb-2">{title}</h2>
            <div className="h-0.5 w-24 mx-auto bg-gradient-to-r from-transparent via-gold-400 to-transparent" />
          </div>
          <p className="text-sm text-noir-400 mt-3">
            {filtered.length} منتج متوفر
          </p>
        </div>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {filtered.map((product, i) => (
              <div
                key={product.id}
                className="animate-fade-in-up"
                style={{ animationDelay: `${Math.min(i * 0.05, 0.5)}s` }}
              >
                <ProductCard product={product} onAuthRequired={onAuthRequired} />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <PackageOpen className="h-16 w-16 text-noir-700 mb-4" />
            <p className="text-noir-400">لا توجد منتجات في هذا القسم حالياً</p>
          </div>
        )}
      </div>
    </section>
  );
}
