import { Phone, Mail, MapPin, ShieldCheck, Truck, CreditCard, Lock, Instagram, Twitter, Facebook } from 'lucide-react';
import FloatingLogo from './FloatingLogo';

interface FooterProps {
  onNavigate: (section: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="relative border-t border-gold-400/20 bg-noir-950">
      {/* Trust bar */}
      <div className="border-b border-gold-400/10">
        <div className="mx-auto max-w-7xl grid grid-cols-2 md:grid-cols-4 gap-4 px-4 py-8">
          {[
            { icon: ShieldCheck, title: 'حماية كاملة', desc: 'بياناتك مشفّرة ومحمية' },
            { icon: Truck, title: 'توصيل سريع', desc: 'لجميع مناطق المملكة' },
            { icon: CreditCard, title: 'دفع آمن', desc: 'وسائل دفع إلكترونية موثوقة' },
            { icon: Lock, title: 'خصوصية تامة', desc: 'كل عميل له مساحة خاصة' },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-400/20 bg-gold-400/5">
                <item.icon className="h-5 w-5 text-gold-400" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-noir-100">{item.title}</h4>
                <p className="text-xs text-noir-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main footer */}
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <FloatingLogo />
              <div>
                <h3 className="font-display text-xl font-bold text-gradient-gold">العنود</h3>
                <p className="text-[10px] tracking-widest text-gold-400/60 uppercase">Luxury Store</p>
              </div>
            </div>
            <p className="text-sm text-noir-400 leading-relaxed">
              أقدم لكم متجر العنود للمنتجات والبرندات العالمية في أفضل الأسعار
              وأمن طرق الدفع الإلكتروني وسرعة توصيل.
            </p>
            <div className="flex gap-2 mt-4">
              {[Instagram, Twitter, Facebook].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-gold-400/15 bg-noir-800 text-noir-400 transition-all hover:border-gold-400/40 hover:text-gold-300"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-display text-sm font-bold text-gold-200 mb-4">روابط سريعة</h4>
            <ul className="space-y-2">
              {[
                { label: 'الرئيسية', section: 'hero' },
                { label: 'المنتجات', section: 'products' },
                { label: 'الشكاوي والحالات الطارئة', section: 'complaints' },
              ].map((link, i) => (
                <li key={i}>
                  <button
                    onClick={() => onNavigate(link.section)}
                    className="text-sm text-noir-400 transition-colors hover:text-gold-300"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-display text-sm font-bold text-gold-200 mb-4">الأقسام</h4>
            <ul className="space-y-2">
              {['ملابس نسائية', 'ملابس أطفال', 'برندات العطور', 'حقائب اليد', 'المكياج', 'العطور الفاخرة'].map((cat, i) => (
                <li key={i}>
                  <button
                    onClick={() => onNavigate('products')}
                    className="text-sm text-noir-400 transition-colors hover:text-gold-300"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-sm font-bold text-gold-200 mb-4">تواصلي معنا</h4>
            <ul className="space-y-3">
              <li>
                <a href="tel:+966000000000" className="flex items-center gap-2 text-sm text-noir-400 transition-colors hover:text-gold-300">
                  <Phone className="h-4 w-4 text-gold-400" />
                  <span dir="ltr">+966 000 000 000</span>
                </a>
              </li>
              <li>
                <a href="mailto:EX@gmail.com" className="flex items-center gap-2 text-sm text-noir-400 transition-colors hover:text-gold-300">
                  <Mail className="h-4 w-4 text-gold-400" />
                  <span>EX@gmail.com</span>
                </a>
              </li>
              <li className="flex items-center gap-2 text-sm text-noir-400">
                <MapPin className="h-4 w-4 text-gold-400" />
                <span>المملكة العربية السعودية</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-10 border-t border-gold-400/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-noir-500">© 2025 متجر العنود. جميع الحقوق محفوظة.</p>
          <div className="flex items-center gap-4">
            <a href="#admin" className="text-xs text-noir-600 transition-colors hover:text-gold-400/60 flex items-center gap-1">
              <Lock className="h-3 w-3" />
              <span>إدارة المتجر</span>
            </a>
            <div className="flex items-center gap-2 text-xs text-noir-500">
              <ShieldCheck className="h-3.5 w-3.5 text-gold-400/60" />
              <span>موقع آمن — حماية وخصوصية كاملة للعملاء</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
