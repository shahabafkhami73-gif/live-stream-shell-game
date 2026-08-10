"use client";

import { motion } from "framer-motion";

interface ThumbnailCoverProps {
  onDismiss: () => void;
}

/**
 * Full-screen YouTube Shorts thumbnail / end-card.
 * Tap anywhere to dismiss and reset for the next recording.
 */
export function ThumbnailCover({ onDismiss }: ThumbnailCoverProps) {
  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label="Cover page — tap anywhere to play again"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      onClick={onDismiss}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onDismiss();
      }}
      className="fixed inset-0 z-[9999] flex h-[100dvh] w-screen cursor-pointer flex-col items-center overflow-hidden"
      style={{
        background: "linear-gradient(165deg, #0a1628 0%, #1a0a3a 42%, #0f172a 72%, #020617 100%)",
      }}
    >
      {/* Atmosphere glows */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[18%] h-[50vmin] w-[50vmin] -translate-x-1/2 rounded-full bg-fuchsia-600/25 blur-[80px]" />
        <div className="absolute bottom-[12%] left-[10%] h-[40vmin] w-[40vmin] rounded-full bg-cyan-500/20 blur-[70px]" />
        <div className="absolute bottom-[20%] right-[5%] h-[35vmin] w-[35vmin] rounded-full bg-amber-400/15 blur-[60px]" />
      </div>

      {/* Curiosity headline — padded below status bar */}
      <div className="relative z-10 w-full px-5 pt-24 text-center sm:pt-28">
        <h1
          className="text-[clamp(1.75rem,7.5vw,3.25rem)] font-black uppercase leading-[1.05] tracking-wide text-[#f5ff7a]"
          style={{
            textShadow: `
              0 0 8px rgba(245,255,122,0.95),
              0 0 24px rgba(0,245,255,0.85),
              0 0 48px rgba(255,45,149,0.55),
              0 4px 0 #0a0a0a,
              0 6px 0 #000,
              3px 3px 0 #000,
              -2px 2px 0 #000
            `,
          }}
        >
          WHERE IS THE BALL? 🤔🔥
        </h1>
        <p
          className="mt-4 text-[clamp(1rem,4.2vw,1.65rem)] font-extrabold uppercase tracking-wide text-cyan-300"
          style={{
            textShadow: `
              0 0 12px rgba(0,245,255,0.9),
              0 0 28px rgba(0,245,255,0.5),
              0 3px 0 #000,
              2px 2px 0 #000
            `,
          }}
        >
          Only 1% can trace it!
        </p>
      </div>

      {/* Giant cat + glowing cup — ~55–60% of viewport height */}
      <div className="relative z-10 mt-2 flex flex-1 items-center justify-center px-2 pb-10">
        <motion.div
          className="relative"
          style={{ height: "58dvh", width: "min(92vw, 420px)" }}
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <CoverCatIllustration />
        </motion.div>
      </div>
    </motion.div>
  );
}

function CoverCatIllustration() {
  return (
    <svg viewBox="0 0 360 420" className="h-full w-full drop-shadow-2xl" aria-hidden>
      <defs>
        <linearGradient id="coverCupGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="45%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <linearGradient id="coverCupShine" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.2)" />
        </linearGradient>
        <radialGradient id="coverBallGrad" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#ffd080" />
          <stop offset="50%" stopColor="#ff7a00" />
          <stop offset="100%" stopColor="#e04a00" />
        </radialGradient>
        <filter id="coverGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Soft ground glow */}
      <ellipse cx="180" cy="400" rx="120" ry="16" fill="#00f5ff" opacity="0.18" />

      {/* Glowing inverted red cup (right of cat) */}
      <g transform="translate(210, 210)" filter="url(#coverGlow)">
        <path
          d="M28 8 L52 8 L72 88 Q40 98 8 88 Z"
          fill="url(#coverCupGrad)"
          stroke="#00f5ff"
          strokeWidth="3"
        />
        <path d="M32 12 L48 12 L62 80 Q40 86 20 80 Z" fill="url(#coverCupShine)" opacity="0.6" />
        <ellipse cx="40" cy="90" rx="34" ry="7" fill="#b91c1c" stroke="#fca5a5" strokeWidth="1.5" />
        <ellipse cx="40" cy="88" rx="30" ry="5" fill="#450a0a" opacity="0.5" />
        {/* Neon rim ring */}
        <ellipse cx="40" cy="90" rx="36" ry="8" fill="none" stroke="#00f5ff" strokeWidth="2.5" opacity="0.85" />
      </g>

      {/* Neon orange ball peeking under cup */}
      <circle
        cx="250"
        cy="318"
        r="18"
        fill="url(#coverBallGrad)"
        filter="url(#coverGlow)"
        opacity="0.95"
      />

      {/* Cat body — cute happy dealer matching in-game avatar */}
      <g transform="translate(20, 40)">
        {/* Torso */}
        <ellipse cx="130" cy="290" rx="70" ry="48" fill="#d97706" />
        <ellipse cx="130" cy="280" rx="48" ry="32" fill="#fbbf24" opacity="0.45" />

        {/* Vest */}
        <path
          d="M78 240 Q130 220 182 240 L168 310 Q130 295 92 310 Z"
          fill="#1e293b"
          stroke="#334155"
          strokeWidth="2"
        />
        <path d="M118 240 L130 285 L142 240" fill="#ff2d95" />
        <circle cx="130" cy="258" r="7" fill="#00f5ff" />

        {/* Head */}
        <ellipse cx="130" cy="145" rx="78" ry="68" fill="#fbbf24" stroke="#d97706" strokeWidth="3" />

        {/* Ears */}
        <polygon points="70,95 48,28 100,82" fill="#f59e0b" stroke="#d97706" strokeWidth="2.5" />
        <polygon points="190,95 212,28 160,82" fill="#f59e0b" stroke="#d97706" strokeWidth="2.5" />
        <polygon points="74,90 56,48 92,80" fill="#fcd34d" />
        <polygon points="186,90 204,48 168,80" fill="#fcd34d" />

        {/* Cheeks */}
        <ellipse cx="72" cy="160" rx="16" ry="11" fill="#fda4af" opacity="0.55" />
        <ellipse cx="188" cy="160" rx="16" ry="11" fill="#fda4af" opacity="0.55" />

        {/* Happy eyes */}
        <path d="M92 140 Q110 162 128 140" stroke="#1e293b" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M132 140 Q150 162 168 140" stroke="#1e293b" strokeWidth="5" fill="none" strokeLinecap="round" />

        {/* Nose & smile */}
        <polygon points="130,168 120,182 140,182" fill="#fb7185" />
        <path d="M105 192 Q130 218 155 192" stroke="#1e293b" strokeWidth="4" fill="none" strokeLinecap="round" />

        {/* Whiskers */}
        <line x1="20" y1="155" x2="70" y2="162" stroke="#78350f" strokeWidth="2" opacity="0.55" />
        <line x1="18" y1="172" x2="70" y2="172" stroke="#78350f" strokeWidth="2" opacity="0.55" />
        <line x1="190" y1="162" x2="240" y2="155" stroke="#78350f" strokeWidth="2" opacity="0.55" />
        <line x1="190" y1="172" x2="242" y2="172" stroke="#78350f" strokeWidth="2" opacity="0.55" />

        {/* Dealer hat */}
        <ellipse cx="130" cy="82" rx="58" ry="10" fill="#1e293b" />
        <rect x="100" y="42" width="60" height="40" rx="6" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
        <rect x="110" y="52" width="40" height="6" rx="2" fill="#ff2d95" opacity="0.9" />

        {/* Paws holding toward cup */}
        <ellipse cx="175" cy="310" rx="28" ry="16" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
        <ellipse cx="85" cy="318" rx="26" ry="14" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
        <circle cx="162" cy="300" r="8" fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" />
        <circle cx="178" cy="296" r="8" fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" />
        <circle cx="194" cy="302" r="8" fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" />
      </g>
    </svg>
  );
}
