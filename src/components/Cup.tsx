"use client";

import { memo } from "react";
import { motion } from "framer-motion";

interface CupProps {
  cupId: number;
  x: number;
  width: number;
  cupNumber: number | null;
  isLifted: boolean;
  showBall: boolean;
  isWinner: boolean;
  swapDurationMs: number;
}

function CupComponent({
  cupId,
  x,
  width,
  cupNumber,
  isLifted,
  showBall,
  isWinner,
  swapDurationMs,
}: CupProps) {
  const height = width * 1.3;
  const ballSize = width * 0.48;
  const duration = Math.max(0.08, swapDurationMs / 1000);

  return (
    <motion.div
      className="cup cup-gpu absolute bottom-0 left-1/2"
      style={{
        width,
        marginLeft: -width / 2,
        zIndex: isLifted ? 60 : 50,
        willChange: "transform",
        transform: "translate3d(0,0,0)",
      }}
      animate={{ x }}
      transition={{
        type: "tween",
        duration,
        // Snappy high-speed ease — smooth at extreme shuffle speeds
        ease: [0.25, 1, 0.5, 1],
      }}
    >
      <div className="relative flex flex-col items-center" style={{ height }}>
        {cupNumber !== null && (
          <div
            className="cup-number-badge absolute -top-9 z-[70] flex h-9 w-9 items-center justify-center rounded-full font-black text-white"
            style={{
              fontSize: width * 0.28,
              transform: "translate3d(0,0,0)",
            }}
          >
            {cupNumber}
          </div>
        )}

        {/* Ball — always neon orange for max contrast vs themed cups */}
        <div
          className="absolute left-1/2 rounded-full"
          style={{
            width: ballSize,
            height: ballSize,
            marginLeft: -ballSize / 2,
            bottom: 2,
            zIndex: showBall && isLifted ? 55 : 40,
            opacity: showBall ? 1 : 0,
            transform: showBall ? "translate3d(0,0,0) scale(1)" : "translate3d(0,0,0) scale(0.4)",
            transition: "opacity 0.2s linear, transform 0.2s linear",
            willChange: "opacity, transform",
            background: "radial-gradient(circle at 35% 30%, #ffd080, #ff7a00 50%, #e04a00 85%)",
            boxShadow: showBall
              ? "0 0 14px rgba(255,122,0,0.9), 0 0 28px rgba(255,165,0,0.45)"
              : "none",
          }}
        />

        <motion.div
          animate={{
            y: isLifted ? -(height * 0.85) : 0,
            scale: isWinner && isLifted ? [0.92, 1.08, 1] : 1,
          }}
          transition={{
            y: { type: "tween", duration: 0.2, ease: [0.22, 0.7, 0.25, 1] },
            scale: { duration: 0.28, ease: "easeOut" },
          }}
          className="cup-gpu cup-neon absolute inset-x-0 bottom-0"
          style={{
            width,
            height,
            zIndex: isLifted ? 65 : 50,
            willChange: "transform",
            transform: "translate3d(0,0,0)",
          }}
        >
          <svg viewBox="0 0 80 100" className="h-full w-full" aria-hidden>
            <defs>
              <linearGradient id={`themeCup-${cupId}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--cup-color)" />
                <stop offset="45%" stopColor="var(--cup-color-mid)" />
                <stop offset="100%" stopColor="var(--cup-color-dark)" />
              </linearGradient>
              <linearGradient id={`themeCupShine-${cupId}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.35)" />
                <stop offset="50%" stopColor="rgba(255,255,255,0)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.14)" />
              </linearGradient>
            </defs>

            <path
              d="M28 8 L52 8 L72 88 Q40 98 8 88 Z"
              fill={`url(#themeCup-${cupId})`}
              stroke="var(--cup-color-dark)"
              strokeWidth="1.5"
            />
            <path
              d="M32 12 L48 12 L62 80 Q40 86 20 80 Z"
              fill={`url(#themeCupShine-${cupId})`}
              opacity="0.55"
            />
            <ellipse
              cx="40"
              cy="90"
              rx="34"
              ry="7"
              fill="var(--cup-color-dark)"
              stroke="var(--cup-rim)"
              strokeWidth="1.5"
              opacity="0.95"
            />
            <ellipse cx="40" cy="88" rx="30" ry="5" fill="#0a0a0a" opacity="0.45" />
          </svg>
        </motion.div>
      </div>
    </motion.div>
  );
}

export const Cup = memo(CupComponent);
