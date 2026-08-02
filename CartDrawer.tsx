import { X, Trash2, Plus, Minus, ShoppingBag, ShieldCheck } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  onAuthRequired: () => void;
}

export default function CartDrawer({ open, onClose, onAuthRequired }: CartDrawerProps) {
  const { items, loading, removeFromCart, updateQuantity, totalPrice, totalItems, clearCart } = useCart();
  const { user } = useAuth();

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[60] bg-noir-950/70 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed left-0 top-0 z-[70] h-full w-full max-w-md animate-slide-in-right">
        <div className="flex h-full flex-col bg-gradient-to-b from-noir-900 to-noir-950 border-r border-gold-400/20 shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gold-400/15 p-4">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-gold-400" />
              <h2 className="font-display text-lg font-bold text-gold-200">عربة التسوق</h2>
              {totalItems > 0 && (
                <span className="rounded-full bg-gold-400/20 px-2 py-0.5 text-xs text-gold-300">{totalItems}</span>
              )}
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-2 text-noir-400 transition-colors hover:bg-noir-800 hover:text-gold-300"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content */}
          {!user ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <ShoppingBag className="h-16 w-16 text-noir-700 mb-4" />
              <p className="text-noir-300 mb-2">عربة التسوق خاصة بك</p>
              <p className="text-sm text-noir-500 mb-6">سجلي الدخول لعرض عربة التسوق الخاصة بك</p>
              <button onClick={onAuthRequired} className="btn-gold">
                <span>تسجيل الدخول</span>
              </button>
            </div>
          ) : loading ? (
            <div className="flex flex-1 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold-400/30 border-t-gold-400" />
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <ShoppingBag className="h-16 w-16 text-noir-700 mb-4" />
              <p className="text-noir-300 mb-2">عربتك فارغة</p>
              <p className="text-sm text-noir-500 mb-6">ابدئي التسوق وأضيفي منتجاتك المفضلة</p>
              <button onClick={onClose} className="btn-outline-gold">
                <span>تصفحي المنتجات</span>
              </button>
            </div>
          ) : (
            <>
              {/* Items */}
              <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 rounded-xl border border-gold-400/10 bg-noir-800/50 p-3 animate-scale-in"
                  >
                    <img
                      src={item.product.image_url}
                      alt={item.product.name}
                      className="h-20 w-20 rounded-lg object-cover"
                    />
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-sm font-medium text-noir-100 line-clamp-1">{item.product.name}</h4>
                          <p className="text-[10px] text-gold-400/70">{item.product.brand}</p>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-noir-500 transition-colors hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center gap-2 rounded-lg border border-gold-400/20 bg-noir-900">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-1.5 text-noir-400 hover:text-gold-300"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="text-sm font-medium text-noir-100 w-6 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-1.5 text-noir-400 hover:text-gold-300"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-gold-300">
                          {(item.quantity * Number(item.product.price)).toFixed(0)} ر.س
                        </span>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Clear cart */}
                <button
                  onClick={clearCart}
                  className="w-full text-center text-xs text-noir-500 hover:text-red-400 transition-colors pt-2"
                >
                  إفراغ العربة
                </button>
              </div>

              {/* Footer */}
              <div className="border-t border-gold-400/15 p-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-noir-400">المجموع الفرعي</span>
                  <span className="text-noir-200">{totalPrice.toFixed(0)} ر.س</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-noir-400">الشحن</span>
                  <span className="text-green-400">مجاني</span>
                </div>
                <div className="flex items-center justify-between border-t border-gold-400/10 pt-3">
                  <span className="font-bold text-noir-100">الإجمالي</span>
                  <span className="text-xl font-bold text-gradient-gold">{totalPrice.toFixed(0)} ر.س</span>
                </div>
                <button className="btn-gold w-full">
                  <ShieldCheck className="h-4 w-4" />
                  <span>إتمام الشراء بأمان</span>
                </button>
                <p className="text-center text-[10px] text-noir-500 flex items-center justify-center gap-1">
                  <ShieldCheck className="h-3 w-3 text-gold-400/50" />
                  دفع آمن ومشفّر بالكامل
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
