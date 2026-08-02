import { ArrowLeft, ShieldCheck, Truck, CreditCard, Sparkles } from 'lucide-react';
import FloatingLogo from './FloatingLogo';

interface HeroProps {
  onShopNow: () => void;
}

export default function Hero({ onShopNow }: HeroProps) {
  return (
    <section id="hero" className="relative overflow-hidden">
      {/* Background gradient and effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-noir-900 via-noir-950 to-noir-950" />
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-20 right-10 h-72 w-72 rounded-full bg-gold-400/10 blur-3xl" />
        <div className="absolute bottom-10 left-10 h-96 w-96 rounded-full bg-gold-600/10 blur-3xl" />
      </div>

      {/* Grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(212,175,55,1) 1px, transparent 1px), linear-gradient(90deg, rgba(212,175,55,1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 py-16 md:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Text content */}
          <div className="text-center lg:text-right animate-fade-in-up">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/5 px-4 py-1.5 mb-6">
              <Sparkles className="h-4 w-4 text-gold-400" />
              <span className="text-xs font-medium text-gold-300">الوجهة الأولى للفخامة</span>
            </div>

            <h1 className="font-display text-4xl md:text-6xl font-bold leading-tight mb-6">
              <span className="text-gradient-gold">متجر العنود</span>
              <br />
              <span className="text-noir-100 text-2xl md:text-3xl">للمنتجات والبرندات العالمية</span>
            </h1>

            <p className="text-base md:text-lg text-noir-400 leading-relaxed max-w-xl mx-auto lg:mx-0 lg:mr-0 mb-8">
              أقدم لكم متجر العنود للمنتجات والبرندات العالمية في أفضل الأسعار
              وأمن طرق الدفع الإلكتروني وسرعة توصيل. نحرص على خصوصية عملائنا
              ونوفر حماية قوية لبياناتهم.
            </p>

            {/* Feature pills */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-3 mb-8">
              <div className="flex items-center gap-2 rounded-full border border-gold-400/15 bg-noir-800/50 px-4 py-2">
                <ShieldCheck className="h-4 w-4 text-gold-400" />
                <span className="text-xs text-noir-300">دفع آمن 100%</span>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-gold-400/15 bg-noir-800/50 px-4 py-2">
                <Truck className="h-4 w-4 text-gold-400" />
                <span className="text-xs text-noir-300">توصيل سريع</span>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-gold-400/15 bg-noir-800/50 px-4 py-2">
                <CreditCard className="h-4 w-4 text-gold-400" />
                <span className="text-xs text-noir-300">برندات أصلية</span>
              </div>
            </div>

            {/* CTA */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-4">
              <button onClick={onShopNow} className="btn-gold">
                <span>تسوقي الآن</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
              <a href="tel:+966000000000" className="btn-outline-gold">
                <span>تواصلي معنا</span>
              </a>
            </div>
          </div>

          {/* Logo visual */}
          <div className="flex justify-center items-center">
            <div className="relative">
              {/* Outer decorative rings */}
              <div className="absolute inset-0 -m-12 animate-spin-slow">
                <div className="h-full w-full rounded-full border border-gold-400/10 border-dashed" />
              </div>
              <div className="absolute inset-0 -m-20 animate-spin-slow" style={{ animationDirection: 'reverse' }}>
                <div className="h-full w-full rounded-full border border-gold-400/5" />
              </div>

              {/* Glow */}
              <div className="absolute inset-0 -m-8 rounded-full bg-gold-400/10 blur-3xl animate-glow-pulse" />

              {/* Floating logo */}
              <div className="relative animate-float-slow">
                <FloatingLogo />
              </div>

              {/* Floating sparkles */}
              <div className="pointer-events-none absolute inset-0 -m-16">
                {[...Array(12)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute h-1 w-1 rounded-full bg-gold-300/60 animate-pulse"
                    style={{
                      top: `${Math.random() * 100}%`,
                      left: `${Math.random() * 100}%`,
                      animationDelay: `${i * 0.3}s`,
                      animationDuration: `${2 + Math.random() * 2}s`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Stats strip */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'منتج فاخر', value: '+500' },
            { label: 'برند عالمي', value: '+30' },
            { label: 'عميل سعيد', value: '+10K' },
            { label: 'تقييم', value: '4.9' },
          ].map((stat, i) => (
            <div
              key={i}
              className="card-luxury p-4 text-center animate-fade-in-up"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className="text-2xl font-bold text-gradient-gold">{stat.value}</div>
              <div className="text-xs text-noir-400 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
