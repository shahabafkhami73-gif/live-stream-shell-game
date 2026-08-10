"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import type { CatMood } from "@/lib/gameConfig";

interface CatDealerProps {
  mood: CatMood;
}

function CatDealerComponent({ mood }: CatDealerProps) {
  const isHappy = mood === "winning";
  const isFocused = mood === "focused" || mood === "shuffling";
  const isShuffling = mood === "shuffling";

  // Only animate during active moods — idle uses cheap CSS breathe
  const shouldMotion = isHappy || isShuffling;

  return (
    <div className="cat pointer-events-none relative mx-auto w-[260px] contain-layout">
      <motion.div
        className={`cat-gpu cat-accent relative ${!shouldMotion ? "cat-breathe" : ""}`}
        style={{ willChange: shouldMotion ? "transform" : "auto", transform: "translate3d(0,0,0)" }}
        animate={
          isHappy
            ? { y: [0, -4, 0] }
            : isShuffling
              ? { x: [-2, 2, -2] }
              : { x: 0, y: 0 }
        }
        transition={
          isHappy
            ? { duration: 0.5, repeat: Infinity, ease: "easeInOut" }
            : isShuffling
              ? { duration: 0.35, repeat: Infinity, ease: "linear" }
              : { duration: 0.2 }
        }
      >
        <svg viewBox="0 0 280 200" className="h-[168px] w-full" aria-hidden>
          <ellipse cx="140" cy="178" rx="52" ry="28" fill="#d97706" />
          <ellipse cx="140" cy="172" rx="34" ry="18" fill="#fbbf24" opacity="0.45" />

          <path
            d="M98 148 Q140 138 182 148 L172 195 Q140 185 108 195 Z"
            fill="#1e293b"
            stroke="#334155"
            strokeWidth="1.5"
          />
          <path d="M130 148 L140 178 L150 148" fill="var(--accent-color)" opacity="0.95" />
          <circle cx="140" cy="160" r="5" fill="var(--cup-color)" />

          <ellipse cx="140" cy="88" rx="56" ry="48" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />

          <polygon points="95,50 78,14 112,44" fill="#f59e0b" stroke="#d97706" strokeWidth="2" />
          <polygon points="185,50 202,14 168,44" fill="#f59e0b" stroke="#d97706" strokeWidth="2" />
          <polygon points="97,48 84,26 108,42" fill="#fcd34d" />
          <polygon points="183,48 196,26 172,42" fill="#fcd34d" />

          <ellipse cx="100" cy="100" rx="12" ry="8" fill="#fda4af" opacity="0.5" />
          <ellipse cx="180" cy="100" rx="12" ry="8" fill="#fda4af" opacity="0.5" />

          {isHappy ? (
            <>
              <path d="M112 85 Q122 97 132 85" stroke="#1e293b" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              <path d="M148 85 Q158 97 168 85" stroke="#1e293b" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            </>
          ) : isFocused ? (
            <>
              <ellipse cx="122" cy="88" rx="9" ry="11" fill="#1e293b" />
              <ellipse cx="158" cy="88" rx="9" ry="11" fill="#1e293b" />
              <circle cx="124" cy="85" r="3" fill="white" />
              <circle cx="160" cy="85" r="3" fill="white" />
              <line x1="110" y1="75" x2="130" y2="79" stroke="#92400e" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="170" y1="75" x2="150" y2="79" stroke="#92400e" strokeWidth="2.5" strokeLinecap="round" />
            </>
          ) : (
            <>
              <ellipse cx="122" cy="88" rx="10" ry="12" fill="#1e293b" />
              <ellipse cx="158" cy="88" rx="10" ry="12" fill="#1e293b" />
              <circle cx="125" cy="84" r="3.5" fill="white" />
              <circle cx="161" cy="84" r="3.5" fill="white" />
            </>
          )}

          <polygon points="140,100 134,108 146,108" fill="#fb7185" />
          {isHappy ? (
            <path d="M125 114 Q140 130 155 114" stroke="#1e293b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          ) : (
            <>
              <path d="M140 108 L140 116" stroke="#1e293b" strokeWidth="2" />
              <path d="M128 120 Q140 126 152 120" stroke="#1e293b" strokeWidth="2" fill="none" strokeLinecap="round" />
            </>
          )}

          <line x1="70" y1="94" x2="100" y2="98" stroke="#78350f" strokeWidth="1.5" opacity="0.55" />
          <line x1="68" y1="104" x2="100" y2="104" stroke="#78350f" strokeWidth="1.5" opacity="0.55" />
          <line x1="180" y1="98" x2="210" y2="94" stroke="#78350f" strokeWidth="1.5" opacity="0.55" />
          <line x1="180" y1="104" x2="212" y2="104" stroke="#78350f" strokeWidth="1.5" opacity="0.55" />

          <ellipse cx="140" cy="46" rx="40" ry="7" fill="#1e293b" />
          <rect x="120" y="22" width="40" height="24" rx="4" fill="#1e293b" stroke="#334155" strokeWidth="1" />
          <rect x="126" y="28" width="28" height="4" rx="2" fill="var(--accent-secondary)" opacity="0.9" />
        </svg>

        {/* Static paws — no per-frame Framer Motion on idle */}
        <div
          className="absolute -bottom-1 left-0 right-0 z-20 flex justify-between px-8"
          style={{ transform: "translate3d(0,0,0)" }}
        >
          <Paw flipped={false} bouncing={isHappy || isShuffling} />
          <Paw flipped={true} bouncing={isHappy || isShuffling} />
        </div>
      </motion.div>
    </div>
  );
}

function Paw({ flipped, bouncing }: { flipped: boolean; bouncing: boolean }) {
  return (
    <svg
      viewBox="0 0 50 36"
      className={`h-8 w-11 ${bouncing ? "paw-bounce" : ""}`}
      style={{ transform: flipped ? "scaleX(-1) translate3d(0,0,0)" : "translate3d(0,0,0)" }}
      aria-hidden
    >
      <ellipse cx="25" cy="28" rx="20" ry="10" fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" />
      <circle cx="12" cy="14" r="6" fill="#fbbf24" stroke="#d97706" strokeWidth="1" />
      <circle cx="25" cy="10" r="6.5" fill="#fbbf24" stroke="#d97706" strokeWidth="1" />
      <circle cx="38" cy="14" r="6" fill="#fbbf24" stroke="#d97706" strokeWidth="1" />
      <ellipse cx="25" cy="30" rx="14" ry="5" fill="#fcd34d" opacity="0.4" />
    </svg>
  );
}

export const CatDealer = memo(CatDealerComponent);
