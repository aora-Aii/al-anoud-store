export default function GoldenLogo({ size = 80 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="animate-float drop-shadow-[0_0_25px_rgba(212,175,55,0.4)]"
    >
      <defs>
        <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E7C66D" />
          <stop offset="40%" stopColor="#D4AF37" />
          <stop offset="70%" stopColor="#A6851F" />
          <stop offset="100%" stopColor="#876A18" />
        </linearGradient>
        <linearGradient id="goldGrad2" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#876A18" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#E7C66D" />
        </linearGradient>
        <radialGradient id="glowGrad" cx="50%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Glow circle */}
      <circle cx="60" cy="60" r="58" fill="url(#glowGrad)" />

      {/* Decorative ring */}
      <circle cx="60" cy="60" r="52" stroke="url(#goldGrad)" strokeWidth="1" strokeDasharray="2 4" opacity="0.5" />

      {/* Girl silhouette - head */}
      <path
        d="M60 28c-6 0-11 4-11 10 0 3 1 5 3 7-4 2-7 6-7 11 0 4 2 7 5 9-1 1-2 3-2 5 0 3 2 6 5 7v3c0 2 2 4 4 4h6c2 0 4-2 4-4v-3c3-1 5-4 5-7 0-2-1-4-2-5 3-2 5-5 5-9 0-5-3-9-7-11 2-2 3-4 3-7 0-6-5-10-11-10z"
        fill="url(#goldGrad)"
      />

      {/* Hair flowing - shadow silhouette */}
      <path
        d="M45 35c-3 5-5 12-5 18 0 2 0 4 1 6-2 3-3 7-3 11 0 3 1 6 2 8-4 2-6 6-6 10 0 4 2 8 5 10l2-2c-2-2-3-5-3-8 0-3 1-5 3-7 1 1 2 1 3 1v-4c-2-1-3-4-3-7 0-3 1-5 3-7-2-2-3-5-3-8 0-5 2-10 5-14 0 0-1-3-1-5 0-4 1-7 3-10 1 3 3 5 6 6 2-1 4-2 6-2s4 1 6 2c3-1 5-3 6-6 2 3 3 6 3 10 0 2-1 5-1 5 3 4 5 9 5 14 0 3-1 6-3 8 2 2 3 4 3 7 0 3-1 6-3 7v4c1 0 2 0 3-1 2 2 3 4 3 7 0 3-1 6-3 8l2 2c3-2 5-6 5-10 0-4-2-8-6-10 1-2 2-5 2-8 0-4-1-8-3-11 1-2 1-4 1-6 0-6-2-13-5-18-3-4-7-7-12-7s-9 3-12 7z"
        fill="url(#goldGrad2)"
        opacity="0.6"
      />

      {/* Sparkle accents */}
      <g fill="#D4AF37" opacity="0.8">
        <circle cx="30" cy="40" r="1.5" />
        <circle cx="90" cy="50" r="1" />
        <circle cx="85" cy="75" r="1.5" />
        <circle cx="35" cy="80" r="1" />
        <circle cx="95" cy="35" r="0.8" />
      </g>

      {/* Brand text */}
      <text
        x="60"
        y="108"
        textAnchor="middle"
        fontFamily="Playfair Display, serif"
        fontSize="11"
        fontWeight="700"
        fill="url(#goldGrad)"
        letterSpacing="1"
      >
        ANOUD
      </text>
    </svg>
  );
}
