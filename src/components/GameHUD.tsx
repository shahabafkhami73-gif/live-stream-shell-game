"use client";

import { motion } from "framer-motion";

interface GameHUDProps {
  level: number;
  score: number;
  highScore: number;
  guessTimeLeft: number | null;
  phaseLabel: string;
}

export function GameHUD({ level, score, highScore, guessTimeLeft, phaseLabel }: GameHUDProps) {
  return (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between gap-2">
        <StatBadge label="Level" value={level} accent="pink" />
        <StatBadge label="Score" value={score} accent="cyan" />
        <StatBadge label="Best" value={highScore} accent="purple" />
      </div>

      <div className="glass-panel neon-border flex items-center justify-between rounded-xl px-3 py-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {phaseLabel}
        </span>
        {guessTimeLeft !== null && (
          <motion.span
            key={guessTimeLeft}
            initial={{ scale: 1.4, color: "#ff2d95" }}
            animate={{ scale: 1, color: guessTimeLeft <= 2 ? "#ff2d95" : "#00f5ff" }}
            className="font-mono text-lg font-black tabular-nums"
          >
            {guessTimeLeft}s
          </motion.span>
        )}
      </div>
    </div>
  );
}

function StatBadge({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: "pink" | "cyan" | "purple";
}) {
  const colors = {
    pink: "text-pink-400 border-pink-500/40 shadow-[0_0_12px_rgba(255,45,149,0.2)]",
    cyan: "text-cyan-400 border-cyan-500/40 shadow-[0_0_12px_rgba(0,245,255,0.2)]",
    purple: "text-purple-400 border-purple-500/40 shadow-[0_0_12px_rgba(176,38,255,0.2)]",
  };

  return (
    <div className={`glass-panel flex-1 rounded-xl border px-2 py-2 text-center ${colors[accent]}`}>
      <div className="text-[9px] font-bold uppercase tracking-widest opacity-70">{label}</div>
      <div className="font-mono text-xl font-black tabular-nums">{value}</div>
    </div>
  );
}
