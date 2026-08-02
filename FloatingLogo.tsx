import GoldenLogo from './GoldenLogo';

export default function FloatingLogo() {
  return (
    <div className="relative inline-block">
      {/* Ambient glow */}
      <div className="absolute inset-0 rounded-full bg-gold-400/20 blur-3xl animate-glow-pulse" />

      {/* Rotating decorative ring */}
      <div className="absolute inset-0 animate-spin-slow">
        <div className="h-full w-full rounded-full border border-gold-400/20 border-dashed" />
      </div>

      {/* Floating logo */}
      <div className="relative animate-float">
        <GoldenLogo size={100} />
      </div>

      {/* Sparkle particles */}
      <div className="pointer-events-none absolute inset-0">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute h-1 w-1 rounded-full bg-gold-300 animate-pulse"
            style={{
              top: `${15 + i * 12}%`,
              left: `${i % 2 === 0 ? -8 : 108}px`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${2 + i * 0.3}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
