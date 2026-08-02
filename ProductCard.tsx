import { Star, ShoppingBag, Heart } from 'lucide-react';
import type { Product } from '@/lib/supabase';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';

interface ProductCardProps {
  product: Product;
  onAuthRequired: () => void;
}

export default function ProductCard({ product, onAuthRequired }: ProductCardProps) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [adding, setAdding] = useState(false);
  const [liked, setLiked] = useState(false);

  const discount = product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  const handleAdd = async () => {
    if (!user) {
      onAuthRequired();
      return;
    }
    setAdding(true);
    await addToCart(product);
    setAdding(false);
  };

  return (
    <div className="card-luxury group cursor-pointer">
      {/* Image */}
      <div className="relative aspect-[3/4] overflow-hidden">
        <img
          src={product.image_url}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-noir-950 via-noir-950/20 to-transparent opacity-60" />

        {/* Discount badge */}
        {discount > 0 && (
          <div className="absolute top-3 right-3 rounded-full bg-gold-400 px-2.5 py-1 text-[10px] font-bold text-noir-950">
            خصم {discount}%
          </div>
        )}

        {/* Like button */}
        <button
          onClick={(e) => { e.stopPropagation(); setLiked(!liked); }}
          className="absolute top-3 left-3 rounded-full bg-noir-950/60 p-2 backdrop-blur-sm transition-all hover:bg-noir-950/80"
        >
          <Heart className={`h-4 w-4 transition-colors ${liked ? 'fill-gold-400 text-gold-400' : 'text-noir-300'}`} />
        </button>

        {/* Quick actions on hover */}
        <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full transition-transform duration-300 group-hover:translate-y-0">
          <button
            onClick={handleAdd}
            disabled={adding || product.stock <= 0}
            className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-gold-300 to-gold-500 py-2 text-xs font-bold text-noir-950 transition-all hover:shadow-lg disabled:opacity-50"
          >
            <ShoppingBag className="h-4 w-4" />
            {product.stock <= 0 ? 'نفذ المخزون' : adding ? 'جاري الإضافة...' : 'أضيفي للعربة'}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] tracking-wider text-gold-400/70 uppercase">{product.brand}</span>
          <div className="flex items-center gap-1">
            <Star className="h-3 w-3 fill-gold-400 text-gold-400" />
            <span className="text-xs text-noir-400">{product.rating}</span>
          </div>
        </div>
        <h3 className="text-sm font-medium text-noir-100 mb-2 line-clamp-1">{product.name}</h3>
        <p className="text-xs text-noir-500 line-clamp-2 mb-3">{product.description}</p>

        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-gold-300">{product.price} ر.س</span>
            {product.original_price && (
              <span className="text-xs text-noir-500 line-through">{product.original_price}</span>
            )}
          </div>
          {product.stock > 0 ? (
            <span className="text-[10px] text-green-400/70">متوفر</span>
          ) : (
            <span className="text-[10px] text-red-400/70">نفذ</span>
          )}
        </div>
      </div>
    </div>
  );
}
