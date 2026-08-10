"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CatDealer } from "@/components/CatDealer";
import { Cup } from "@/components/Cup";
import {
  type CupData,
  type FreshRound,
  type GamePhase,
  type LevelConfig,
  type ShuffleStep,
  type StageIndex,
  COUNTDOWN_SECONDS,
  INITIAL_REVEAL_MS,
  LEVEL_UP_MS,
  LIVE_BOOT_DELAY_MS,
  POST_REVEAL_WAIT_MS,
  PRE_SHUFFLE_PAUSE_MAX_MS,
  PRE_SHUFFLE_PAUSE_MIN_MS,
  createFreshRound,
  createSessionSeed,
  getCatMood,
  getCupSpacing,
  getCupWidth,
  getNextStage,
  getStageConfig,
  getTierColor,
  randomCupIndex,
  slotToX,
  swapSlots,
} from "@/lib/gameConfig";
import { soundEngine } from "@/lib/sounds";
import { rafCountdown, rafDelay } from "@/lib/rafTiming";
import { applyRandomTheme } from "@/lib/themes";

const GAME_STORAGE_PREFIXES = ["cup-game", "shell-game", "shorts-puzzle"];

function clearGameProgressStorage() {
  if (typeof window === "undefined") return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (GAME_STORAGE_PREFIXES.some((p) => key.toLowerCase().includes(p))) {
        keys.push(key);
      }
    }
    keys.forEach((k) => localStorage.removeItem(k));
    sessionStorage.clear();
  } catch {
    /* ignore */
  }
}

interface LevelUpInfo {
  nextStage: StageIndex;
  nextConfig: LevelConfig;
}

/**
 * 24/7 hands-free live stream loop:
 * boot → Easy → Medium → Hard → (wait) → Easy → … forever
 */
export function ShellGame() {
  const [liveReady, setLiveReady] = useState(false);
  const [streamStarted, setStreamStarted] = useState(false);
  const [bootCountdown, setBootCountdown] = useState(3);
  const [stage, setStage] = useState<StageIndex>(1);
  const [cycle, setCycle] = useState(1);
  const [phase, setPhase] = useState<GamePhase>("idle");
  const [cups, setCups] = useState<CupData[]>(() => createFreshRound(1).cups);
  const [ballCupId, setBallCupId] = useState(() => randomCupIndex(3));
  const [liftedCupIds, setLiftedCupIds] = useState<Set<number>>(new Set());
  const [showBallUnder, setShowBallUnder] = useState(false);
  const [countdownLeft, setCountdownLeft] = useState<number | null>(null);
  const [showSuccessBurst, setShowSuccessBurst] = useState(false);
  const [levelUpInfo, setLevelUpInfo] = useState<LevelUpInfo | null>(null);
  const [swapDurationMs, setSwapDurationMs] = useState(280);

  const stageRef = useRef<StageIndex>(1);
  const cycleRef = useRef(1);
  const runningRef = useRef(false);
  const planHashesRef = useRef<Set<string>>(new Set());
  const cancelSignalRef = useRef({ cancelled: false });
  const pendingRoundRef = useRef<FreshRound | null>(null);
  const sessionSeedRef = useRef(createSessionSeed());
  const startedRef = useRef(false);

  const config = getStageConfig(stage, cycle);
  const spacing = getCupSpacing(config.cupCount);
  const cupWidth = getCupWidth(config.cupCount);
  const showCupNumbers = phase === "countdown";
  const catMood = getCatMood(phase);

  const prepareEasyRound = useCallback(() => {
    applyRandomTheme();
    clearGameProgressStorage();
    planHashesRef.current = new Set();
    sessionSeedRef.current = createSessionSeed();
    stageRef.current = 1;

    const round = createFreshRound(1, planHashesRef.current);
    pendingRoundRef.current = round;

    setStage(1);
    setCups(round.cups);
    setBallCupId(round.ballCupId);
    setLiftedCupIds(new Set());
    setShowBallUnder(false);
    setCountdownLeft(null);
    setShowSuccessBurst(false);
    setLevelUpInfo(null);
    setSwapDurationMs(round.shufflePlan[0]?.swapDurationMs ?? 280);
    setPhase("idle");
  }, []);

  const runShuffleStep = async (currentCups: CupData[], step: ShuffleStep): Promise<CupData[]> => {
    setSwapDurationMs(step.swapDurationMs);
    const next = swapSlots(currentCups, step.slotA, step.slotB);
    setCups([...next]);
    soundEngine.play("shuffle");
    await rafDelay(step.swapDurationMs + step.pauseMs, cancelSignalRef.current);
    return next;
  };

  const runAutoRoundRef = useRef<() => Promise<void>>(async () => {});

  runAutoRoundRef.current = async () => {
    if (runningRef.current) return;
    runningRef.current = true;
    cancelSignalRef.current.cancelled = false;
    const signal = cancelSignalRef.current;

    const currentStage = stageRef.current;
    const currentCycle = cycleRef.current;

    let round: FreshRound;
    if (currentStage === 1 && pendingRoundRef.current) {
      round = pendingRoundRef.current;
      pendingRoundRef.current = null;
    } else {
      applyRandomTheme();
      round = createFreshRound(currentStage, planHashesRef.current);
    }

    // Random ball under cup id 0..N-1 — tracked by id through every swap
    const { cups: freshCups, ballCupId: ballId, shufflePlan } = round;

    setStage(currentStage);
    setCycle(currentCycle);
    setCups(freshCups);
    setBallCupId(ballId);
    setLiftedCupIds(new Set());
    setShowBallUnder(false);
    setCountdownLeft(null);
    setShowSuccessBurst(false);
    setLevelUpInfo(null);

    // 1) Show ball
    setPhase("initial-reveal");
    setLiftedCupIds(new Set([ballId]));
    setShowBallUnder(true);
    soundEngine.play("lift");

    await rafDelay(INITIAL_REVEAL_MS, signal);
    if (signal.cancelled) {
      runningRef.current = false;
      return;
    }

    setLiftedCupIds(new Set());
    setShowBallUnder(false);
    await rafDelay(
      PRE_SHUFFLE_PAUSE_MIN_MS +
        Math.floor(Math.random() * (PRE_SHUFFLE_PAUSE_MAX_MS - PRE_SHUFFLE_PAUSE_MIN_MS + 1)),
      signal,
    );
    if (signal.cancelled) {
      runningRef.current = false;
      return;
    }

    // 2) Fully randomized shuffle
    setPhase("shuffling");
    let currentCups = freshCups;
    for (const step of shufflePlan) {
      currentCups = await runShuffleStep(currentCups, step);
      if (signal.cancelled) {
        runningRef.current = false;
        return;
      }
    }

    // 3) Countdown for live chat
    setPhase("countdown");
    soundEngine.resetTickTock();
    let lastTickSecond = COUNTDOWN_SECONDS;
    soundEngine.playTickTock(COUNTDOWN_SECONDS);

    await rafCountdown(
      COUNTDOWN_SECONDS,
      (remaining) => {
        setCountdownLeft(remaining);
        if (remaining > 0 && remaining < lastTickSecond) {
          soundEngine.playTickTock(remaining);
        }
        lastTickSecond = remaining;
      },
      signal,
    );
    if (signal.cancelled) {
      runningRef.current = false;
      return;
    }

    // 4) Reveal correct cup (ballId is cup id, not slot — always accurate)
    setCountdownLeft(null);
    setPhase("result");
    soundEngine.play("lift");
    setLiftedCupIds(new Set([ballId]));
    setShowBallUnder(true);
    soundEngine.play("correct");
    setShowSuccessBurst(true);

    // 5) Hold reveal 5 seconds for chat
    await rafDelay(POST_REVEAL_WAIT_MS, signal);
    if (signal.cancelled) {
      runningRef.current = false;
      return;
    }

    setShowSuccessBurst(false);
    setLiftedCupIds(new Set());
    setShowBallUnder(false);

    const next = getNextStage(currentStage);

    if (next === "complete") {
      // Infinite loop: Hard done → reset to Easy with fresh random round
      cycleRef.current = currentCycle + 1;
      setCycle(cycleRef.current);
      prepareEasyRound();
      runningRef.current = false;
      void runAutoRoundRef.current();
      return;
    }

    // Brief level-up, then next difficulty
    const nextConfig = getStageConfig(next, currentCycle);
    setLevelUpInfo({ nextStage: next, nextConfig });
    setPhase("level-up");
    stageRef.current = next;

    await rafDelay(LEVEL_UP_MS, signal);
    if (signal.cancelled) {
      runningRef.current = false;
      return;
    }

    setLevelUpInfo(null);
    setStage(next);
    runningRef.current = false;
    void runAutoRoundRef.current();
  };

  // Boot: randomize + wait 3s → auto-start infinite loop (no buttons)
  useEffect(() => {
    prepareEasyRound();
    setLiveReady(true);

    let cancelled = false;
    const boot = async () => {
      const signal = cancelSignalRef.current;
      const start = performance.now();
      while (!cancelled) {
        const left = Math.ceil((LIVE_BOOT_DELAY_MS - (performance.now() - start)) / 1000);
        setBootCountdown(Math.max(0, left));
        if (performance.now() - start >= LIVE_BOOT_DELAY_MS) break;
        await rafDelay(100, signal);
        if (signal.cancelled) return;
      }
      if (cancelled || startedRef.current) return;
      startedRef.current = true;
      setStreamStarted(true);
      soundEngine.play("lift");
      void runAutoRoundRef.current();
    };
    void boot();

    return () => {
      cancelled = true;
      cancelSignalRef.current.cancelled = true;
    };
  }, [prepareEasyRound]);

  const getCupNumber = (cup: CupData): number | null => {
    if (!showCupNumbers) return null;
    return cup.slot + 1;
  };

  const showScene = liveReady;

  return (
    <div className="game-shell relative flex h-[100dvh] w-[100vw] max-h-none max-w-none flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0" style={{ background: "var(--bg-gradient)" }} />
        <div className="game-ambience-a absolute left-1/2 top-[30%] h-72 w-72 -translate-x-1/2 rounded-full blur-3xl" />
        <div className="game-ambience-b absolute bottom-[35%] right-0 h-56 w-56 rounded-full blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(color-mix(in srgb, var(--cup-color) 50%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--accent-color) 50%, transparent) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      {/* Boot overlay — auto-dismisses, no buttons */}
      <AnimatePresence>
        {showScene && !streamStarted && phase === "idle" && bootCountdown > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-[60] flex flex-col items-center justify-center bg-black/50"
          >
            <div
              className="text-xs font-bold uppercase tracking-[0.35em]"
              style={{ color: "var(--cup-color)" }}
            >
              Live Stream
            </div>
            <div
              className="mt-3 font-mono text-6xl font-black tabular-nums"
              style={{ color: "var(--accent-color)", textShadow: "var(--glow-shadow)" }}
            >
              {bootCountdown}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {showScene && (
        <>
          <AnimatePresence>
            {phase === "countdown" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="pointer-events-none absolute inset-x-0 top-0 z-[25] h-1/2 w-full border-b bg-slate-950/55 backdrop-blur-md"
                style={{ borderColor: "color-mix(in srgb, var(--cup-color) 25%, transparent)" }}
              />
            )}
          </AnimatePresence>

          <div className="relative flex flex-1 flex-col items-center justify-center px-3 pb-0 pt-8">
            <div className="relative mx-auto w-[92%]">
              <div className="relative z-10 mb-[-28px]">
                <CatDealer mood={catMood} />
              </div>

              <div className="relative z-[30]">
                <div
                  className="relative mx-auto rounded-t-2xl"
                  style={{
                    width: "100%",
                    height: 18,
                    background: "linear-gradient(180deg, #c2740e 0%, #92400e 100%)",
                    boxShadow: "0 -2px 12px rgba(0,0,0,0.3), inset 0 2px 4px rgba(255,255,255,0.15)",
                  }}
                />

                <div
                  className="relative mx-auto rounded-b-3xl"
                  style={{
                    width: "104%",
                    marginLeft: "-2%",
                    height: 140,
                    background: "linear-gradient(180deg, #b45309 0%, #92400e 40%, #78350f 100%)",
                    boxShadow: "0 12px 40px rgba(0,0,0,0.5), inset 0 -6px 12px rgba(0,0,0,0.25)",
                  }}
                >
                  {[24, 52, 80, 108].map((top) => (
                    <div
                      key={top}
                      className="absolute left-5 right-5 h-px bg-amber-950/25"
                      style={{ top: `${top}px` }}
                    />
                  ))}
                </div>

                <div
                  className="pointer-events-none absolute inset-x-0 bottom-4 z-50 mx-auto h-[160px] overflow-visible"
                  style={{ maxWidth: config.cupCount * spacing + cupWidth }}
                >
                  {cups.map((cup) => (
                    <Cup
                      key={cup.id}
                      cupId={cup.id}
                      x={slotToX(cup.slot, config.cupCount, spacing)}
                      width={cupWidth}
                      cupNumber={getCupNumber(cup)}
                      isLifted={liftedCupIds.has(cup.id)}
                      showBall={showBallUnder && cup.id === ballCupId}
                      isWinner={phase === "result" && cup.id === ballCupId}
                      swapDurationMs={swapDurationMs}
                    />
                  ))}
                </div>
              </div>
            </div>

            <motion.div
              key={`level-${stage}-${cycle}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative z-30 mt-5 w-full px-4"
            >
              <div
                className="mx-auto flex max-w-xs items-center justify-center gap-2 rounded-2xl border px-6 py-3"
                style={{
                  borderColor: "color-mix(in srgb, var(--cup-color) 45%, transparent)",
                  background: "rgba(15, 23, 42, 0.65)",
                  boxShadow: "var(--glow-shadow)",
                }}
              >
                <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-slate-400">
                  Level
                </span>
                <span
                  className="ui-accent text-lg font-black uppercase tracking-widest"
                  style={{ color: "var(--accent-color)" }}
                >
                  {config.label}
                </span>
              </div>
            </motion.div>
          </div>

          <AnimatePresence>
            {phase === "countdown" && (
              <motion.div
                initial={{ opacity: 0, y: -24, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.96 }}
                className="pointer-events-none absolute inset-x-0 top-[10%] z-40 px-5"
              >
                <div className="mx-auto max-w-sm rounded-3xl border border-white/20 bg-black/25 px-6 py-5 text-center shadow-[0_8px_32px_rgba(0,0,0,0.35)]">
                  <div
                    className="text-xl font-black uppercase leading-tight tracking-wide text-white sm:text-2xl"
                    style={{
                      textShadow: "0 0 24px rgba(255,45,149,0.85), 0 0 48px rgba(0,245,255,0.4)",
                    }}
                  >
                    WHERE IS THE BALL?
                  </div>
                  <div className="mt-2 text-base font-bold" style={{ color: "var(--cup-color)" }}>
                    Comment below! 👇
                  </div>
                  {countdownLeft !== null && (
                    <div
                      className="mt-3 font-mono text-5xl font-black tabular-nums"
                      style={{
                        color: countdownLeft <= 2 ? "var(--accent-color)" : "var(--cup-color)",
                        textShadow: "var(--glow-shadow)",
                        transform: "translate3d(0,0,0)",
                      }}
                    >
                      {countdownLeft}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showSuccessBurst && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5, y: -20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.1 }}
                className="pointer-events-none absolute inset-x-0 top-[8%] z-40 flex justify-center px-4"
              >
                <motion.div
                  animate={{ scale: [1, 1.06, 1] }}
                  transition={{ duration: 0.5, repeat: 2 }}
                  className="rounded-3xl px-10 py-5 text-center"
                  style={{
                    background: "linear-gradient(135deg, rgba(255,102,0,0.95), rgba(255,45,149,0.85))",
                    boxShadow: "0 0 60px rgba(255,102,0,0.6), 0 0 100px rgba(255,45,149,0.3)",
                  }}
                >
                  <div className="text-3xl font-black uppercase tracking-wider text-white drop-shadow-lg">
                    Here It Is! 🎉
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {phase === "level-up" && levelUpInfo !== null && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
              >
                <motion.div
                  initial={{ scale: 0.5, rotate: -5 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 1.15, opacity: 0 }}
                  className="rounded-3xl px-12 py-8 text-center"
                  style={{
                    background: "linear-gradient(135deg, rgba(176,38,255,0.9), rgba(0,245,255,0.75))",
                    boxShadow: "0 0 80px rgba(176,38,255,0.6), 0 0 120px rgba(0,245,255,0.3)",
                  }}
                >
                  <div className="text-4xl font-black uppercase tracking-wider text-white">Level Up!</div>
                  <div
                    className="mt-2 font-mono text-2xl font-bold"
                    style={{ color: getTierColor(levelUpInfo.nextConfig.tier) }}
                  >
                    → {levelUpInfo.nextConfig.label.toUpperCase()}
                  </div>
                  <div className="mt-3 text-sm font-semibold text-white/70">
                    {levelUpInfo.nextConfig.cupCount} cups · faster shuffle
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
